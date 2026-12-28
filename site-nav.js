// Shared navigation; static HTML remains available if JavaScript is disabled.
(()=>{const items=[["index.html", "Home", "Beranda"], ["profile.html", "Profile", "Profil"], ["works.html", "Works", "Karya"], ["research-tools.html", "ATLAS", "ATLAS"], ["activities.html", "Activities", "Kegiatan"], ["career.html", "Career", "Karier"], ["service.html", "Service", "Layanan"], ["gallery.html", "Gallery", "Galeri"]];const nav=document.querySelector('header nav');if(!nav)return;const page=location.pathname.split('/').pop()||'index.html';const btn=nav.querySelector('#language');if(!btn)return;nav.querySelectorAll('a.page-link').forEach(a=>a.remove());for(const [href,en,id] of items){const a=document.createElement('a');a.href=href;a.className='page-link';if(page===href){a.classList.add('active');a.setAttribute('aria-current','page')}for(const [lang,label] of [['en',en],['id',id]]){const s=document.createElement('span');s.lang=lang;s.textContent=label;a.append(s)}nav.insertBefore(a,btn)}})();

// ATLAS only: bilingual, accessible hover/focus tooltip.
(()=>{
  const link=document.querySelector('header nav a.page-link[href="research-tools.html"]');
  if(!link||document.getElementById('atlas-nav-tooltip'))return;

  const style=document.createElement('style');
  style.textContent=`
    #atlas-nav-tooltip{
      position:fixed;z-index:2147483646;box-sizing:border-box;
      width:min(320px,calc(100vw - 24px));padding:14px 16px;
      background:#fffdf8;color:#142c40;border:1px solid #d8c8a5;
      border-top:3px solid #a17b39;border-radius:9px;
      box-shadow:0 8px 24px #142c4024;
      font:400 13px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      text-align:left;white-space:normal;overflow-wrap:break-word;
    }
    #atlas-nav-tooltip[hidden]{display:none!important}
    #atlas-nav-tooltip .atlas-tip-title{
      display:block;color:#142c40;font-size:14px;font-weight:700;
      padding-bottom:6px;margin-bottom:7px;border-bottom:1px solid #e4d9c4;
    }
    #atlas-nav-tooltip .atlas-tip-text{display:block;color:#526373}
  `;
  document.head.append(style);

  const tip=document.createElement('div');
  tip.id='atlas-nav-tooltip';
  tip.setAttribute('role','tooltip');
  tip.hidden=true;
  const heading=document.createElement('strong');
  heading.className='atlas-tip-title';
  heading.textContent='Research Analytics Suite';
  const text=document.createElement('span');
  text.className='atlas-tip-text';
  tip.append(heading,text);
  document.body.append(tip);
  link.setAttribute('aria-describedby',tip.id);

  const copy={
    en:'An integrated suite of academic tools designed to support research, data analysis, and knowledge discovery.',
    id:'Kumpulan perangkat akademik terintegrasi untuk mendukung penelitian, analisis data, dan penemuan pengetahuan.'
  };
  function syncLanguage(){
    const lang=document.body.classList.contains('id')||
      /^id(?:-|$)/i.test(document.documentElement.lang)?'id':'en';
    if(tip.lang!==lang)tip.lang=lang;
    if(text.textContent!==copy[lang])text.textContent=copy[lang];
  }
  function position(){
    if(tip.hidden)return;
    const r=link.getBoundingClientRect();
    const vw=document.documentElement.clientWidth;
    const vh=document.documentElement.clientHeight;
    const w=tip.offsetWidth,h=tip.offsetHeight;
    const left=Math.max(12,Math.min(r.left+(r.width-w)/2,vw-w-12));
    const below=r.bottom+7;
    const top=below+h<=vh-12?below:Math.max(12,r.top-h-7);
    tip.style.left=left+'px';
    tip.style.top=top+'px';
  }
  let overLink=false,overTip=false,focused=false,dismissed=false,timer;
  function hide(){
    clearTimeout(timer);
    tip.hidden=true;
  }
  function show(){
    clearTimeout(timer);
    if(dismissed)return;
    syncLanguage();
    tip.hidden=false;
    position();
  }
  function leave(){
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(!overLink&&!overTip&&!focused){hide();dismissed=false;}
    },200);
  }
  link.addEventListener('pointerenter',event=>{
    if(event.pointerType==='touch')return;
    overLink=true;dismissed=false;show();
  });
  link.addEventListener('pointerleave',()=>{
    overLink=false;leave();
  });
  tip.addEventListener('pointerenter',event=>{
    if(event.pointerType==='touch')return;
    overTip=true;clearTimeout(timer);
  });
  tip.addEventListener('pointerleave',()=>{
    overTip=false;leave();
  });
  link.addEventListener('focus',()=>{
    focused=true;dismissed=false;show();
  });
  link.addEventListener('blur',()=>{
    focused=false;leave();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!tip.hidden){
      dismissed=true;overTip=false;hide();
    }
  });
  // Never intercept the link's click: normal navigation remains intact.
  function languageChanged(){syncLanguage();position();}
  document.addEventListener('siteLanguage',languageChanged);
  const observer=new MutationObserver(languageChanged);
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,{passive:true,capture:true});
  syncLanguage();
})();
