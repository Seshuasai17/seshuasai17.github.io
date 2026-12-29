
/* ===== nav scroll state + mobile toggle ===== */
const navbar=document.getElementById('navbar');
const navLinks=document.getElementById('navLinks');
const navToggle=document.getElementById('navToggle');
function setNavOpen(open){navLinks.classList.toggle('open',open);navToggle.setAttribute('aria-expanded',String(open));}
navToggle.addEventListener('click',()=>setNavOpen(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setNavOpen(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navLinks.classList.contains('open')){setNavOpen(false);navToggle.focus();}});
const themeToggle=document.getElementById('themeToggle');
function updateThemeButton(){const dark=document.documentElement.dataset.theme==='dark';themeToggle.textContent=dark?'☀':'☾';themeToggle.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');}
updateThemeButton();
themeToggle.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('portfolio-theme',next);}catch(e){}updateThemeButton();});
if('IntersectionObserver' in window){
 const sectionObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){navLinks.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+entry.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}});},{rootMargin:'-15% 0px -65% 0px'});
 document.querySelectorAll('main > section[id]').forEach(section=>sectionObserver.observe(section));
}

/* ===== scroll progress + navbar bg ===== */
window.addEventListener('scroll',()=>{
  const h=document.documentElement;
  const scrolled=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100;
  document.getElementById('scroll-progress').style.width=scrolled+'%';
  navbar.classList.toggle('scrolled',h.scrollTop>40);
},{passive:true});

/* ===== cursor glow (desktop only) ===== */
const glow=document.getElementById('cursor-glow');
if(window.matchMedia('(hover:hover) and (prefers-reduced-motion: no-preference)').matches){
  window.addEventListener('mousemove',e=>{
    glow.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;
  });
}

/* ===== contact form: Formspree submission ===== */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const status = contactForm.querySelector('.form-status');
  const button = contactForm.querySelector('button[type="submit"]');
  let sending = false;
  const showStatus = (message, type) => {
    status.textContent = message;
    status.dataset.status = type;
  };
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    const fields = new FormData(contactForm);
    for (const key of ['name','email','message']) fields.set(key, String(fields.get(key) || '').trim());
    if (fields.get('name').length < 2 || fields.get('message').length < 10) {
      showStatus('Please enter your name and a message of at least 10 characters.', 'error');
      return;
    }
    if (fields.get('_gotcha')) {
      showStatus('The form could not be submitted. Please reload or use the contact email.', 'error');
      return;
    }
    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    contactForm.setAttribute('aria-busy','true');
    showStatus('Sending your message…','info');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fields,
        signal: controller.signal
      });
      if (response.ok) {
        window.portfolioEvent?.('contact-success','Contact submitted');
        contactForm.reset();
        showStatus('Thank you! Your message has been submitted successfully.', 'success');
      } else {
        showStatus(response.status === 429 ? 'The contact service is busy. Please try again later.' : 'Your message was not accepted. Please try again or use the contact email.', 'error');
      }
    } catch (error) {
      showStatus('Delivery could not be confirmed. Please check your connection before retrying, or use the contact email.', 'error');
    } finally {
      clearTimeout(timer);
      sending = false;
      button.disabled = false;
      button.textContent = 'Send message';
      contactForm.removeAttribute('aria-busy');
    }
  });
}


/* ===== reveal on scroll ===== */
const revealEls=document.querySelectorAll('.reveal');
const io='IntersectionObserver' in window?new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
},{threshold:0.15}):null;
revealEls.forEach(el=>io?io.observe(el):el.classList.add('in'));

/* ===== typing effect ===== */
const roles=['AI Researcher','Embedded Systems Engineer','IoT Developer','Computer Vision Enthusiast','Robotics Explorer'];
let ri=0,ci=0,deleting=false;
const typingEl=document.getElementById('typingText');
function typeLoop(){
  const word=roles[ri];
  if(!deleting){
    ci++; typingEl.textContent=word.slice(0,ci);
    if(ci===word.length){ deleting=true; setTimeout(typeLoop,1400); return; }
  } else {
    ci--; typingEl.textContent=word.slice(0,ci);
    if(ci===0){ deleting=false; ri=(ri+1)%roles.length; }
  }
  setTimeout(typeLoop, deleting?40:80);
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){typingEl.textContent=roles[0];}else{typeLoop();}

/* Counts are rendered as accessible static content. */
/* ===== publication abstract modals ===== */
const pubData={
  pub1:{title:'Design of a VLSI Enabled Quantum-Resistant Blockchain Architecture with AI (Artificial Intelligence)–Driven Intrusion Detection System and Computer Vision for Secure Embedded, Internet of Things Edge Systems',status:'Published — IEEE ICASST 2026',tags:['VLSI','Post-Quantum Cryptography','Blockchain','Intrusion Detection','Computer Vision'],abstract:'Proposes a security architecture for IoT-edge and autonomous-vehicle networks that pairs a VLSI-optimized, lattice-based post-quantum crypto engine with a permissioned blockchain for device authentication and ledger integrity. An edge-deployed intrusion detection layer uses hybrid CNN-LSTM, graph neural network, and transformer models (quantized for on-device inference), while a YOLOv8-based vision module adds real-time situational threat detection. ASIC/FPGA synthesis across multiple nanometer nodes and standard IoT/surveillance benchmarks demonstrate strong detection accuracy alongside low-latency, low-power hardware performance.'},
  pub2:{title:'Quantum Photonic Cognitive VLSI Platform for Agentic AI Autonomous Analytics and Deep Learning Acceleration in Next Generation Electric Vehicle and Aerospace Communication Networks',status:'Published — IEEE ICASST 2026',tags:['Photonic Computing','Agentic AI','VLSI','EV Systems'],abstract:'Explore how photonic computing and agentic AI can address the processing demands of future electric vehicle and aerospace communication systems, where timely decisions and energy efficiency are important. The study brings together optical computation for deep learning, a cognitive AI control layer and energy-aware hardware coordination within a proposed VLSI platform. It also considers emerging optical–RF communication for connected mobility systems. The work investigates the potential of hardware–software co-design to improve computational throughput, inference latency and resource efficiency. The publication discusses prototype and test scenarios; detailed architecture and results are available through IEEE Xplore.'},
  pub3:{title:'Smart Grid Framework Leveraging Advanced Semiconductor Nodes and RISC Nodes with Agentic AI, Machine Learning, Blockchain, Quantum Computing, and Next-Generation 6G/7G Communication Architectures for Sustainable and Autonomous Energy Systems',status:'Published — IEEE ICASST 2026',tags:['Smart Grid','RISC-V','Blockchain','Quantum Computing','6G/7G'],abstract:'Explore a more sustainable and responsive electricity grid capable of coordinating renewable generation, energy storage and changing consumer demand. The framework combines RISC-V-based sensing and edge processing with agentic AI and machine learning for grid decisions. Secure transaction records, quantum-assisted optimisation and emerging communication technologies are considered as complementary elements. The study uses simulation to examine energy utilisation and communication responsiveness. It explores how intelligent control could support autonomous energy distribution and renewable integration; the results describe a simulated framework rather than an operational utility deployment.'},
  pub4:{title:'Coil Pad Design and Misalignment Robustness in Dynamic Wireless Power Transfer for Electric Vehicles: A State-of-the-Art Review',status:'Under Review — Russian Microelectronics',tags:['Wireless Power Transfer','Coil Pad Design','EV Charging','Review Article'],abstract:'A state-of-the-art review of coil pad design strategies for dynamic wireless power transfer in electric vehicles, surveying how different pad geometries and configurations affect tolerance to lateral and angular misalignment between transmitter and receiver. The review consolidates design trends and open challenges for maintaining stable power transfer efficiency as vehicles move relative to the charging coil in real-world conditions.'}
};
const overlay=document.getElementById('modalOverlay');
const modalBody=document.getElementById('modalBody');
let publicationTrigger=null;
document.querySelectorAll('[data-modal-open]').forEach(btn=>{
 btn.addEventListener('click',()=>{
  const d=pubData[btn.dataset.modalOpen];if(!d)return;
  publicationTrigger=btn;
  modalBody.replaceChildren();
  const heading=document.createElement('h3');heading.textContent=d.title;heading.className='publication-title';
  const status=document.createElement('p');status.className='pub-meta';status.textContent=d.status;
  const abstract=document.createElement('p');abstract.textContent=d.abstract;abstract.className='publication-abstract';
  const tags=document.createElement('div');tags.className='pub-tags';
  d.tags.forEach(t=>{const span=document.createElement('span');span.textContent=t;tags.append(span);});
  modalBody.append(heading,status,abstract,tags);overlay.showModal();
 });
});
document.getElementById('modalClose')?.addEventListener('click',()=>overlay.close());
overlay.addEventListener('close',()=>publicationTrigger?.focus());
overlay.addEventListener('click',e=>{if(e.target===overlay){const r=overlay.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)overlay.close();}});

/* ===== gallery masonry + filter ===== */
const galleryItems=[
  {cat:'internships',label:'Tech Power Solutions — Certificate of Completion',img:'assets/images/tech-power-certificate.webp',width:760,height:570},
  {cat:'internships',label:'Embedded Systems Training Session',img:'assets/images/embedded-training.webp',width:570,height:760},
  {cat:'taiwan',label:'TEEP Certificate with Prof. Ching-Hwa Cheng',img:'assets/images/teep-certificate.webp',width:570,height:760},
  {cat:'taiwan',label:'TEEP Cohort Group Photo',img:'assets/images/teep-cohort.webp',width:760,height:570},
  {cat:'taiwan',label:'Feng Chia University Landmark',img:'assets/images/feng-chia-campus.webp',width:570,height:760},
  {cat:'research',label:'AerialSAR Final Presentation',img:'assets/images/aerialsar-presentation.webp',width:760,height:570},
  {cat:'hackathons',label:'Electrothon 2024',img:'assets/images/electrothon.webp',width:760,height:342},
  {cat:'hackathons',label:'FinTech-A-Thon Certificate',img:'assets/images/fintech-certificate.webp',width:760,height:539},
  {cat:'hackathons',label:'NIT Trichy Campus',img:'assets/images/nit-trichy-campus.webp',width:430,height:760},
  {cat:'hackathons',label:'Team Aquix',img:'assets/images/team-aquix.webp',width:759,height:575},
];
const masonryGrid=document.getElementById('masonryGrid');
const galleryPhotos=galleryItems;
const galleryDialog=document.getElementById('galleryDialog');
const galleryFullImage=document.getElementById('galleryFullImage');
const galleryCaption=document.getElementById('galleryCaption');
const galleryCount=document.getElementById('galleryCount');
let visiblePhotos=galleryPhotos,activePhoto=0,galleryTrigger=null;
function displayGalleryPhoto(index){
 if(!visiblePhotos.length)return;
 activePhoto=(index+visiblePhotos.length)%visiblePhotos.length;
 const item=visiblePhotos[activePhoto];
 galleryFullImage.width=item.width;galleryFullImage.height=item.height;galleryFullImage.src=item.img;galleryFullImage.alt=item.label;
 galleryCaption.textContent=item.label+' — '+(activePhoto+1)+' of '+visiblePhotos.length;
}
function closeGallery(){galleryDialog.close();}
function renderGallery(filter){
 visiblePhotos=galleryPhotos.filter(item=>filter==='all'||item.cat===filter);
 masonryGrid.replaceChildren();
 galleryCount.textContent=visiblePhotos.length+' photo'+(visiblePhotos.length===1?'':'s');
 visiblePhotos.forEach((item,i)=>{
  const button=document.createElement('button');button.type='button';button.className='masonry-item';button.setAttribute('aria-label','View '+item.label);
  const img=document.createElement('img');img.width=item.width;img.height=item.height;img.src=item.img;img.alt='';img.loading='lazy';img.decoding='async';
  const label=document.createElement('span');label.className='gallery-tile-caption';label.textContent=item.label;
  button.append(img,label);button.addEventListener('click',()=>{galleryTrigger=button;displayGalleryPhoto(i);galleryDialog.showModal();});
  masonryGrid.append(button);
 });
}
const galleryFilters=[...document.querySelectorAll('#gallery .filter-btn')];
galleryFilters.forEach(btn=>{
 const available=btn.dataset.filter==='all'||galleryPhotos.some(p=>p.cat===btn.dataset.filter);
 btn.hidden=!available;
 btn.setAttribute('aria-pressed',String(btn.dataset.filter==='all'));
 btn.addEventListener('click',()=>{
  galleryFilters.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});
  renderGallery(btn.dataset.filter);
 });
});
document.getElementById('galleryPrev')?.addEventListener('click',()=>displayGalleryPhoto(activePhoto-1));
document.getElementById('galleryNext')?.addEventListener('click',()=>displayGalleryPhoto(activePhoto+1));
document.getElementById('galleryClose')?.addEventListener('click',closeGallery);
galleryDialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();displayGalleryPhoto(activePhoto-1);}if(e.key==='ArrowRight'){e.preventDefault();displayGalleryPhoto(activePhoto+1);}});
galleryDialog.addEventListener('close',()=>{galleryFullImage.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';galleryFullImage.alt='';galleryTrigger?.focus();});
renderGallery('all');

/* ===== floating particles canvas ===== */
const canvas=document.getElementById('particles');
const ctx=canvas.getContext('2d');
let W,H,particles=[];
function resize(){ W=canvas.width=window.innerWidth; H=canvas.height=window.innerHeight; }
resize(); window.addEventListener('resize',resize);
const colors=['59,130,246','6,182,212','34,197,94'];
for(let i=0;i<55;i++){
  particles.push({
    x:Math.random()*W, y:Math.random()*H,
    r:Math.random()*1.6+0.4,
    vx:(Math.random()-0.5)*0.15, vy:(Math.random()-0.5)*0.15,
    c:colors[Math.floor(Math.random()*colors.length)],
    a:Math.random()*0.3+0.08
  });
}
function animateParticles(){
  ctx.clearRect(0,0,W,H);
  particles.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy;
    if(p.x<0)p.x=W; if(p.x>W)p.x=0; if(p.y<0)p.y=H; if(p.y>H)p.y=0;
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle=`rgba(${p.c},${p.a})`;
    ctx.fill();
  });
  if(!document.hidden)particleFrame=requestAnimationFrame(animateParticles);
}
let particleFrame=0;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
function syncParticles(){if(!ctx)return;cancelAnimationFrame(particleFrame);if(!document.hidden&&!motionPreference.matches&&matchMedia('(min-width: 769px)').matches)particleFrame=requestAnimationFrame(animateParticles);else ctx.clearRect(0,0,W,H);}
document.addEventListener('visibilitychange',syncParticles);
window.addEventListener('resize',syncParticles);
motionPreference.addEventListener?.('change',syncParticles);
syncParticles();

/* Project explorer: read details from existing cards, without invented claims */
(()=>{
const cards=[...document.querySelectorAll('#projects .project-card')];
const filters=[...document.querySelectorAll('[data-project-filter]')];
const count=document.getElementById('projectCount');
const dialog=document.getElementById('projectDialog');
if(!dialog||!count||!['projectDialogTitle','projectDialogDesc','projectDialogTech','projectDialogFeatures'].every(id=>document.getElementById(id)))return;
let trigger=null;
let activeFilter='all';
function filterProjects(){let visible=0;cards.forEach(card=>{const show=(activeFilter==='all'||card.dataset.projectCategory.split(' ').includes(activeFilter));card.hidden=!show;if(show){visible++;card.classList.add('in');}});count.textContent=visible+' project'+(visible===1?'':'s');}
filters.forEach(btn=>btn.addEventListener('click',()=>{activeFilter=btn.dataset.projectFilter;filters.forEach(b=>{const selected=b===btn;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));});filterProjects();}));
cards.forEach(card=>card.querySelector('.project-details')?.addEventListener('click',e=>{
 trigger=e.currentTarget;
 const title=card.querySelector('.project-title').textContent;
 document.getElementById('projectDialogTitle').textContent=title;
 for(const id of ["wirelessEVProjectMedia", "aerialsarProjectMedia", "cleenProjectMedia", "antiDroneMedia", "objectTrackingMedia", "smartBillingMedia", "canProjectMedia"]){const media=document.getElementById(id);if(media)media.hidden=id!==card.dataset.media;}
 document.getElementById('projectDialogDesc').textContent=card.querySelector('.project-desc').textContent;
 document.getElementById('projectDialogTech').replaceChildren(...[...card.querySelectorAll('.project-tech span')].map(el=>el.cloneNode(true)));
 document.getElementById('projectDialogFeatures').replaceChildren(...[...card.querySelectorAll('.project-features li')].map(el=>el.cloneNode(true)));
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
}));
function closeProject(){if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');trigger?.focus();}}
dialog.querySelector('.project-close')?.addEventListener('click',closeProject);
document.getElementById('aerialsarResearchLink')?.addEventListener('click',()=>closeProject());
document.getElementById('cleenPatentLink')?.addEventListener('click',()=>closeProject());
document.getElementById('wirelessEVResearchLink')?.addEventListener('click',()=>closeProject());
dialog.addEventListener('close',()=>{document.getElementById('antiDroneVideo')?.pause();document.getElementById('objectTrackingVideo')?.pause();trigger?.focus();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeProject();}});
document.getElementById('projectDialogContact')?.addEventListener('click',()=>{const title=document.getElementById('projectDialogTitle').textContent;closeProject();const message=document.querySelector('#contactForm [name="message"]');if(message&&!message.value)message.value='I would like to learn more about '+title+'.';});
})();

/* Credential explorer */
(()=>{const cards=[...document.querySelectorAll('[data-credential-category]')], filters=[...document.querySelectorAll('[data-credential-filter]')], count=document.getElementById('credentialCount'), toggle=document.getElementById('credentialToggle'), toolbar=document.querySelector('.credential-filters');let expanded=false,filter='all';function render(){let visible=0;cards.forEach(c=>{const show=expanded?(filter==='all'||c.dataset.credentialCategory===filter):c.dataset.featured==='true';c.hidden=!show;if(show)visible++;});count.textContent=expanded?visible+' credentials and recognitions':'5 featured credentials of '+cards.length;toolbar.hidden=!expanded;toggle.textContent=expanded?'Show fewer credentials':'View all credentials ('+cards.length+')';toggle.setAttribute('aria-expanded',String(expanded));filters.forEach(b=>{const active=b.dataset.credentialFilter===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});}toggle.addEventListener('click',()=>{expanded=!expanded;filter='all';render();});filters.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.credentialFilter;render();}));render();})();

/* Accessible navigation */
const backTop=document.getElementById('backTop');window.addEventListener('scroll',()=>{backTop.hidden=window.scrollY<800;},{passive:true});backTop.addEventListener('click',()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});

/* Recommendation requests use the contact form without overwriting existing drafts. */
document.getElementById('requestRecommendation')?.addEventListener('click', () => {
  const message = document.getElementById('contactMessage');
  const name = document.getElementById('contactName');
  if (message && !message.value.trim()) message.value = 'Hello, I would like to request a copy of your academic recommendation letters. Please let me know the process. Thank you.';
  requestAnimationFrame(() => {
    document.getElementById('contact')?.scrollIntoView({block:'start'});
    (name && !name.value.trim() ? name : message)?.focus({preventScroll:true});
  });
});

/* Engineering interaction layer */
(()=>{
document.querySelectorAll('[data-system-diagram]').forEach(diagram=>{diagram.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{diagram.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));diagram.querySelector('p').textContent=btn.dataset.description;}));});
const normal=s=>s.trim().toLowerCase();
const entries=[...document.querySelectorAll('#projects .project-card,#publications .pub-card')].map((card,i)=>{if(!card.id)card.id='skill-work-'+i;return {card,title:card.querySelector('.project-title,.pub-title')?.textContent?.trim(),tags:[...card.querySelectorAll('.project-tech span,.pub-tags span')].map(t=>normal(t.textContent))};});
const buttons=[...document.querySelectorAll('.skill-filter')], results=document.getElementById('skillResults'), list=document.getElementById('skillResultList'), status=document.getElementById('skillResultStatus');
function clear(){buttons.forEach(b=>b.setAttribute('aria-pressed','false'));results.hidden=true;list.replaceChildren();}
buttons.forEach(btn=>btn.addEventListener('click',()=>{const was=btn.getAttribute('aria-pressed')==='true';clear();if(was)return;btn.setAttribute('aria-pressed','true');const key=normal(btn.textContent);const matches=entries.filter(e=>e.title&&e.tags.includes(key));results.hidden=false;status.textContent=matches.length?btn.textContent+' — '+matches.length+' tagged work item(s)':'No explicitly tagged project or paper for '+btn.textContent+'; see technical training and experience.';matches.forEach(e=>{const li=document.createElement('li'),a=document.createElement('a');a.href='#'+e.card.id;a.textContent=e.title;a.addEventListener('click',()=>{document.querySelector('[data-project-filter="all"]')?.click();});li.append(a);list.append(li);});results.scrollIntoView({block:'nearest'});}));
document.getElementById('clearSkill')?.addEventListener('click',clear);
document.querySelectorAll('.copy-citation').forEach(btn=>btn.addEventListener('click',async()=>{const parent=btn.closest('details'), status=parent.querySelector('.citation-status');try{await navigator.clipboard.writeText(parent.querySelector('pre').textContent);status.textContent=' Citation copied.';}catch{status.textContent=' Copy unavailable; select the BibTeX text manually.';}}));
const palette=document.getElementById('commandPalette'), query=document.getElementById('commandQuery'), links=document.getElementById('commandLinks');let previous=null;
if(palette&&query&&links){const items=[...document.querySelectorAll('#navLinks a')].map(a=>({name:a.textContent.trim(),href:a.getAttribute('href')}));function render(){links.replaceChildren();items.filter(i=>normal(i.name).includes(normal(query.value))).forEach(i=>{const a=document.createElement('a');a.href=i.href;a.textContent=i.name;a.addEventListener('click',()=>palette.close());links.append(a);});}function open(){if(palette.open)return;previous=document.activeElement;query.value='';render();palette.showModal();query.focus();}document.getElementById('commandOpen')?.addEventListener('click',open);document.getElementById('commandClose')?.addEventListener('click',()=>palette.close());query.addEventListener('input',render);query.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();links.querySelector('a')?.click();}});palette.addEventListener('close',()=>previous?.focus({preventScroll:true}));document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}});}
})();

/* Optional, on-demand muted preview for existing demonstration clips. */
(()=>{
if(!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches||navigator.connection?.saveData)return;
const videos={objectTrackingMedia:'assets/images/object-tracking/demo.mp4',antiDroneMedia:'assets/images/anti-drone/demo.mp4'};
document.querySelectorAll('.project-card[data-media]').forEach(card=>{
 const src=videos[card.dataset.media],cover=card.querySelector('.project-visual');if(!src||!cover)return;
 let video,timer;
 function stop(){clearTimeout(timer);if(video){video.pause();video.removeAttribute('src');video.load();video.remove();video=null;}}
 cover.addEventListener('pointerenter',()=>{timer=setTimeout(()=>{if(video)return;video=document.createElement('video');video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.className='hover-demo';video.setAttribute('aria-hidden','true');video.src=src;cover.append(video);video.play().catch(stop);},350);});
 cover.addEventListener('pointerleave',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
});
document.querySelectorAll('.related-project-link').forEach(a=>a.addEventListener('click',()=>document.querySelector('[data-project-filter="all"]')?.click()));
})();

/* Aggregate portfolio interactions; never read or transmit contact field values. */
(()=>{
  const emit=(path,title)=>{try{window.goatcounter?.count?.({path,title,event:true,referrer:''});}catch(_){}};
  window.portfolioEvent=emit;
  const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);
  document.addEventListener('click',e=>{
    const target=e.target.closest?.('a,button');if(!target)return;
    if(target.id==='bookingLink'){emit('booking-click','Booking link clicked');return;}
    if(target.classList.contains('project-details')){
      const title=target.closest('.project-card')?.querySelector('.project-title')?.textContent?.trim();
      if(title)emit('project-'+slug(title),title);return;
    }
    if(target.classList.contains('copy-citation')){emit('citation-copy','Copy citation clicked');return;}
    if(target.tagName!=='A')return;
    const href=target.getAttribute('href')||'';
    if(/^(https:\/\/doi\.org\/|https:\/\/ieeexplore\.ieee\.org\/document\/)/.test(href)){
      const id=href.match(/(\d{8})(?:\/)?$/)?.[1];if(id)emit('paper-'+id,'Research paper '+id);return;
    }
    if(href.startsWith('assets/citations/')){emit('citation-download','Citation download clicked');return;}
    if(href==='assets/Seshua_Sai_Murali_Krishnan_CV.pdf'||href==='assets/Seshua_Sai_Murali_Krishnan_Europass_CV.pdf'){emit('resume-download','Resume download clicked');return;}
    if(href==='assets/images/anti-drone/demo.mp4')emit('demo-anti-drone-link','Anti-Drone demo link clicked');
    if(href==='assets/images/object-tracking/demo.mp4')emit('demo-object-tracking-link','Object Tracking demo link clicked');
  });
  ['antiDroneVideo','objectTrackingVideo'].forEach(id=>{
    const video=document.getElementById(id);if(!video)return;
    let counted=false;video.addEventListener('play',()=>{if(!counted){counted=true;emit('play-'+slug(id),id==='antiDroneVideo'?'Anti-Drone video played':'Object Tracking video played');}});
  });
})();

document.querySelectorAll('#resume [data-cv]').forEach(link => {
  link.addEventListener('click', event => {
    const frame = document.querySelector('#resume .cv-preview');
    if (!frame || !frame.offsetWidth || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    frame.title = link.dataset.cv + ' CV';
    frame.src = link.href + '#view=FitH';
    const caption = document.getElementById('cv-caption');
    caption.textContent = frame.title + ' · PDF · 2 pages';
    caption.scrollIntoView({block:'center'});
  });
});
