"""Compare two local static builds on the same runner, without sending analytics."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, os, shutil, statistics, subprocess, tempfile, threading

root = Path(__file__).resolve().parents[1]
out = (root if os.getenv('CI') else root.parent) / 'lab-reports'
out.mkdir(exist_ok=True)
base = os.environ.get('BASELINE_REF', 'main')
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def run(host, version, n):
    dest = out / f'{version}-{n}.json'
    subprocess.run([str(root/'node_modules/.bin/lighthouse'), host+'/'+version+'/',
        '--output=json', '--output-path='+str(dest), '--quiet',
        '--only-categories=performance,accessibility,best-practices,seo',
        '--blocked-url-patterns=*gc.zgo.at*,*goatcounter.com*',
        '--chrome-flags=--headless --disable-dev-shm-usage'],check=True)
    result = json.loads(dest.read_text())
    assert not result.get('runtimeError'), result.get('runtimeError')
    audits = result['audits']
    scores = {key:round(result['categories'][key]['score']*100)
              for key in ['performance','accessibility','best-practices','seo']}
    scores.update(lcp_ms=round(audits['largest-contentful-paint']['numericValue']),
                  cls=round(audits['cumulative-layout-shift']['numericValue'],4),
                  bytes=audits['total-byte-weight']['numericValue'],
                  requests=len(audits['network-requests']['details']['items']))
    print(version,n,scores,flush=True)
    if n==1:
        print('LCP',str(audits.get('largest-contentful-paint-element',{}).get('details'))[:540])
        for key, audit in audits.items():
            if audit.get('score')==0 and audit['scoreDisplayMode']=='binary':
                print(key, [item.get('node',{}).get('selector','') for item in audit.get('details',{}).get('items',[])][:10])
    return scores

with tempfile.TemporaryDirectory() as tmp:
    for version in ['before','after']:
        folder=Path(tmp)/version
        folder.mkdir()
        if version=='before':
            archive = subprocess.check_output(['git','archive',base,'index.html','assets','robots.txt','sitemap.xml'],cwd=root)
            subprocess.run(['tar','-xf','-','-C',str(folder)],input=archive,check=True)
        else:
            shutil.copytree(root/'assets',folder/'assets')
            for file in ['index.html','robots.txt','sitemap.xml']:
                shutil.copy(root/file,folder/file)
        index=folder/'index.html'
        index.write_text(index.read_text().replace('src="https://gc.zgo.at/count.js"','src="analytics-stub.js"'))
        (folder/'analytics-stub.js').write_text('/* Analytics disabled in lab */')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    host='http://127.0.0.1:'+str(server.server_port)
    rows={'before':[],'after':[]}
    for n in range(1,4):
        for version in rows:
            rows[version].append(run(host,version,n))
    server.shutdown()
    keys=list(rows['before'][0])
    lines=['### Mobile Lighthouse · medians of three runs','',
           '| Build | '+' | '.join(keys)+' |','|---|'+'---:|'*len(keys)]
    for version,samples in rows.items():
        lines.append('| '+version+' | '+' | '.join(str(statistics.median(r[k] for r in samples)) for k in keys)+' |')
    summary='\n'.join(lines)+'\n'
    print(summary)
    (out/'summary.md').write_text(summary)
    if 'GITHUB_STEP_SUMMARY' in os.environ:
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as report:
            report.write(summary)
