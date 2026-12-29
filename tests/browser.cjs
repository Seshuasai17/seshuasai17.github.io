// Run with Node 20+ and Playwright. No external requests or form submissions.
const { chromium, webkit } = require('playwright');
const { createServer } = require('node:http');
const { readFileSync, existsSync, mkdirSync, writeFileSync } = require('node:fs');
const { resolve, join, extname } = require('node:path');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const root = resolve(__dirname, '..');
const out = resolve(root, process.env.CI ? 'portfolio-qa' : '../portfolio-qa');
mkdirSync(out, {recursive:true});
const mime = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp',
  '.avif':'image/avif','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.pdf':'application/pdf','.mp4':'video/mp4','.webm':'video/webm'};
const baseline = process.env.BASELINE_REF || 'main';
const server = createServer((req,res) => {
  const [,version,...parts] = new URL(req.url,'http://localhost').pathname.split('/');
  const path = parts.join('/') || 'index.html';
  if (!['before','after'].includes(version) || !/^(index\.html|assets\/[a-zA-Z0-9_./-]+)$/.test(path) || path.includes('..')) {
    res.writeHead(404).end(); return;
  }
  try {
    let data = version === 'before' ? execFileSync('git',['show',baseline+':'+path],{cwd:root,maxBuffer:10e6}) : readFileSync(join(root,path));
    if (path === 'index.html') {
      // Isolate the fixture without intercepting WebKit's native media-control URLs.
      data = Buffer.from(data.toString().replace(/<script data-goatcounter=[^>]+><\/script>/,''));
      res.setHeader('Content-Security-Policy', "default-src 'self' data: blob: 'unsafe-inline'; form-action 'none'");
    }
    const range = /^bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    const from = range ? Number(range[1]) : 0;
    const to = Math.min(data.length-1, Number(range?.[2] || data.length-1));
    if (range) res.setHeader('Content-Range','bytes '+from+'-'+to+'/'+data.length);
    res.writeHead(range?206:200,{'Content-Type':mime[extname(path)]||'application/octet-stream',
      'Accept-Ranges':'bytes','Content-Length':to-from+1,'Cache-Control':'no-store'});
    res.end(data.subarray(from,to+1));
  } catch { res.writeHead(404).end(); }
});
const rows=[], failures=[];
async function interact(page,width) {
  const el = selector=>page.locator(selector);
  if(width<=1100) {
    await el('#navToggle').press('Enter');
    assert(await el('#navLinks').isVisible());
    await page.keyboard.press('Escape');
    assert(await el('#navToggle').evaluate(n=>n===document.activeElement));
  }
  await page.keyboard.press('Control+k');
  await el('#commandQuery').fill('Europass');
  assert.equal(await el('#commandLinks a').first().getAttribute('href'),'#resume');
  await page.keyboard.press('Escape');
  await el('#commandPalette').waitFor({state:'hidden'});
  await el('[data-project-filter="power"]').click();
  assert.equal(await el('.project-card:visible').count(),1);
  await el('[data-project-filter="all"]').click();
  assert.equal(await el('.project-card:visible').count(),9);
  await el('#credentialToggle').click();
  await el('[data-credential-filter="internships"]').click();
  assert.equal(await el('.cert-card:visible').count(),3);
  await el('#credentialToggle').click();
  await el('[data-modal-open="pub1"]').click();
  await el('#modalOverlay').waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement.matches('[data-modal-open="pub1"]'));
  const cite=el('.citation-preview').first();
  await cite.locator('summary').click();
  await cite.locator('.copy-citation').click();
  await page.waitForFunction(()=>document.querySelector('.citation-status').textContent.trim().length>0);
  console.log('Citation feedback:',await cite.locator('.citation-status').innerText());
  await el('#gallery [data-filter="taiwan"]').click();
  await el('.masonry-item').first().click();
  const title=await el('#galleryCaption').innerText();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await el('#galleryCaption').innerText(),title);
  await page.keyboard.press('Escape');
  for (const id of ['antiDrone','objectTracking']) {
    await el('[data-media="'+id+'Media"] .project-details').click();
    const player=el('#'+id+'Video');
    await player.evaluate(video=>Promise.race([video.play(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Video playback did not start')),7000))]));
    await page.waitForFunction(id=>document.getElementById(id).currentTime>0.1,id+'Video');
    const source = await player.evaluate(video=>video.currentSrc);
    assert(source.endsWith(await el('[data-media="'+id+'Media"] a[href*="demo."]').getAttribute('href')));
    console.log('Playback confirmed',id,source.split('/').pop());
    await page.keyboard.press('Escape');
    await page.waitForFunction(id=>document.getElementById(id).paused,id+'Video');
  }
  for (const link of await el('#resume a[download]').all()) {
    const [d] = await Promise.all([page.waitForEvent('download'),link.click()]);
    assert.deepEqual(readFileSync(await d.path()),readFileSync(join(root,await link.getAttribute('href'))));
  }
  await page.emulateMedia({media:'print'});
  assert(await el('#resume').isVisible() && !await el('#contactForm').isVisible());
  if(page.context().browser().browserType().name()==='chromium')
    await page.pdf({path:join(out,'print-'+width+'.pdf'),format:'A4'});
}
async function check(engine,origin) {
  const name = engine.name();
  const opts = {headless:true};
  if(name==='chromium' && !existsSync(engine.executablePath())) opts.channel='chrome';
  if(!process.env.CI && name==='webkit' && !existsSync(engine.executablePath())) {console.log('SKIP WebKit binary unavailable');return;}
  const browser = await engine.launch(opts);
  try {
    for (const version of ['before','after']) for(const width of [320,375,768,1024,1440]) for(const theme of ['light','dark']) {
      const ctx = await browser.newContext({viewport:{width,height:width<400?812:900},colorScheme:theme,reducedMotion:'reduce'});
      const page = await ctx.newPage();
      if (name==='chromium') await ctx.grantPermissions(['clipboard-read','clipboard-write']);
      page.setDefaultTimeout(8000);
      const errors=[];
      page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
      await page.addInitScript(()=>{
        window.vitals={cls:0,lcp:null,element:null};
        for(const type of ['layout-shift','largest-contentful-paint']) {
          if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
          new PerformanceObserver(list=>list.getEntries().forEach(e=>{
            if(type==='layout-shift'){if(!e.hadRecentInput)window.vitals.cls+=e.value;}
            else {window.vitals.lcp=e.startTime;window.vitals.element=e.element?.outerHTML.slice(0,140);}
          })).observe({type,buffered:true});
        }
        if(!PerformanceObserver.supportedEntryTypes.includes('layout-shift'))window.vitals.cls=null;
      });
      await page.goto(origin+'/'+version+'/');
      await page.waitForLoadState('networkidle');
      const label=[name,version,width,theme].join('-');
      const result=await page.evaluate(()=>{
        const entries=performance.getEntries().filter(e=>['navigation','resource'].includes(e.entryType)&&e.name.startsWith(location.origin));
        return {...window.vitals,requests:entries.length,bytes:entries.reduce((n,e)=>n+e.transferSize,0),
          overflow:document.documentElement.scrollWidth>innerWidth,theme:document.documentElement.dataset.theme,
          videos:entries.filter(e=>/\.(mp4|webm)$/.test(e.name)).length};
      });
      rows.push({label,...result,errors});
      await page.screenshot({path:join(out,label+'.png')});
      console.log(label,result);
      try {
      if(version==='after'){
        assert.equal(result.theme,theme);assert(!result.overflow);assert.equal(result.videos,0);
        await page.locator('#themeToggle').click();
        assert.notEqual(await page.locator('html').getAttribute('data-theme'),theme);
        await page.locator('#themeToggle').click();
        if ([375,1440].includes(width) && theme==='light') {
          for (const id of ['projects','resume']) {
            await page.locator('#'+id).evaluate(section=>section.scrollIntoView());
            await page.evaluate(()=>Promise.all([...document.images].filter(img=>img.getBoundingClientRect().top<innerHeight && img.getBoundingClientRect().bottom>0 && img.offsetWidth).map(img=>img.decode())));
            await page.screenshot({path:join(out,label+'-'+id+'.png')});
          }
          await interact(page,width);
        }
        assert.deepEqual(errors,[]);
      }
      console.log('Checked',label);
      } catch(err){failures.push(label);console.error(label,err.message);}
      await ctx.close();
    }
  } finally {await browser.close();}
}
server.on('error',error=>{console.error(error.message);process.exitCode=1});
server.listen(0,'127.0.0.1',async()=>{
  try {
    for(const engine of [chromium,webkit])await check(engine,'http://127.0.0.1:'+server.address().port);
    assert.deepEqual(failures,[]);
  } catch(error){console.error(error);process.exitCode=1}
  finally {writeFileSync(join(out,'metrics.json'),JSON.stringify(rows,null,2));server.close()}
});
