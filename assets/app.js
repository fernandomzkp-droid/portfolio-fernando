/* Portfólio Fernando Mizukami · navegação v2
   - Modo app (padrão): cada seção é um painel; o menu troca o painel visível, sem rolar a página.
   - Modo página: rolagem contínua com scroll suave + scroll-spy.
   - Projetos e demos em abas acessíveis (setas, Home/End), com hash na URL (#projetos, #demos…). */
(function(){
  'use strict';
  const d=document, root=d.documentElement, body=d.body;
  root.classList.remove('no-js'); root.classList.add('js');
  const $=(s,c=d)=>c.querySelector(s), $$=(s,c=d)=>[...c.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panels=$$('main > .panel'), ids=panels.map(p=>p.id);
  const navLinks=$$('[data-nav]'), menu=$('#nav-menu'), menuBtn=$('.menu-btn');
  const live=$('#live'), prog=$('#nav-progress');
  const pgPrev=$('#pg-prev'), pgNext=$('#pg-next'), pgTitle=$('#pg-title'), pgDots=$('#pg-dots');
  let current=ids[0], appMode=true;
  try{appMode=(localStorage.getItem('fm-mode')||'app')==='app'}catch(e){}

  /* ---------- pager dots ---------- */
  panels.forEach((p,i)=>{const b=d.createElement('button');b.type='button';b.setAttribute('aria-label','Ir para '+p.dataset.title);b.addEventListener('click',()=>go(p.id,{focus:true}));pgDots.appendChild(b)});
  const dots=$$('button',pgDots);

  function markNav(id){
    current=id; const i=ids.indexOf(id);
    navLinks.forEach(a=>a.dataset.nav===id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    dots.forEach((b,j)=>j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
    pgTitle.textContent=panels[i].dataset.title; pgPrev.disabled=i===0; pgNext.disabled=i===ids.length-1;
    if(appMode) prog.style.width=((i+1)/ids.length*100)+'%';
    if(id==='demos') ensureDemo();
  }

  /* ---------- navegação principal ---------- */
  function go(id,{push=true,focus=false,smooth=true}={}){
    if(!ids.includes(id)) id=ids[0];
    const target=d.getElementById(id), from=ids.indexOf(current), to=ids.indexOf(id);
    if(appMode){
      body.classList.toggle('dir-back',to<from);
      panels.forEach(p=>p.classList.toggle('active',p===target));
      target.scrollTop=0;
      fitPanel(target);
    }else{
      target.scrollIntoView({behavior:(smooth&&!reduce)?'smooth':'auto',block:'start'});
    }
    markNav(id);
    const url='#'+id;
    if(location.hash!==url){push?history.pushState({id},'',url):history.replaceState({id},'',url)}
    live.textContent='Seção: '+target.dataset.title;
    if(focus){const h=$('h1,h2',target); if(h) h.focus({preventScroll:!appMode?true:false})}
    closeMenu();
  }
  // painel mais alto que a tela: alinhar ao topo em vez de centralizar
  function fitPanel(p){p.classList.remove('tall');requestAnimationFrame(()=>{if(p.scrollHeight>p.clientHeight+2)p.classList.add('tall')})}
  addEventListener('resize',()=>{if(appMode){const p=d.getElementById(current);p&&fitPanel(p)}},{passive:true});

  d.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]'); if(!a) return;
    const id=a.getAttribute('href').slice(1);
    if(a.dataset.demo){e.preventDefault();go('demos',{focus:false});selectDemo(tabs.find(t=>t.dataset.demoId===a.dataset.demo),true);return}
    if(ids.includes(id)){e.preventDefault();go(id,{focus:true})}
    else if(id==='conteudo'){e.preventDefault();const p=d.getElementById(current);const h=$('h1,h2',p);h&&h.focus()}
  });
  addEventListener('popstate',()=>go((location.hash||'#'+ids[0]).slice(1),{push:false}));
  pgPrev.addEventListener('click',()=>step(-1)); pgNext.addEventListener('click',()=>step(1));
  function step(n){const i=ids.indexOf(current)+n; if(i>=0&&i<ids.length) go(ids[i],{focus:true})}

  // teclado: ← → / PageUp PageDown trocam de seção no modo app
  d.addEventListener('keydown',e=>{
    if(!appMode||modal.classList.contains('open')||e.altKey||e.ctrlKey||e.metaKey) return;
    const t=e.target; if(t.closest('input,textarea,select,[role=tab],[contenteditable],iframe')) return;
    if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();step(1)}
    else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();step(-1)}
  });
  // gesto de swipe horizontal no mobile (modo app)
  let sx=0,sy=0,st=0,sOk=false;
  d.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now();sOk=appMode&&!!e.target.closest&&!e.target.closest('.tabs,.proj-list,.browser,.modal,.nav')},{passive:true});
  d.addEventListener('touchend',e=>{if(!sOk)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Date.now()-st<600&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6)step(dx<0?1:-1)},{passive:true});

  /* ---------- menu mobile ---------- */
  function closeMenu(){menu.classList.remove('open');menuBtn.setAttribute('aria-expanded','false')}
  menuBtn.addEventListener('click',()=>{const o=menu.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(o));if(o)$('a',menu).focus()});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){closeMenu();menuBtn.focus()}});
  d.addEventListener('click',e=>{if(menu.classList.contains('open')&&!e.target.closest('.nav'))closeMenu()});

  /* ---------- modo app x página ---------- */
  const modeBtn=$('#mode-btn'), modeLabel=$('#mode-label');
  function setMode(app,{keep=true}={}){
    appMode=app; body.classList.toggle('app',app); root.classList.toggle('app-lock',app); if(app) scrollTo(0,0);
    modeBtn.setAttribute('aria-pressed',String(app)); modeLabel.textContent=app?'Modo app':'Página';
    modeBtn.title=app?'Modo app: uma seção por tela. Clique para ver como página contínua.':'Página contínua. Clique para voltar ao modo app (uma tela).';
    try{localStorage.setItem('fm-mode',app?'app':'scroll')}catch(e){}
    panels.forEach(p=>p.classList.remove('active','tall'));
    if(keep) go(current,{push:false,smooth:false});
    if(!app) updateScrollProgress();
  }
  modeBtn.addEventListener('click',()=>setMode(!appMode));

  // scroll-spy (modo página)
  const spy=new IntersectionObserver(es=>{if(appMode)return;es.forEach(e=>{if(e.isIntersecting){markNav(e.target.id);history.replaceState(null,'','#'+e.target.id)}})},{rootMargin:'-45% 0px -50% 0px'});
  panels.forEach(p=>spy.observe(p));
  function updateScrollProgress(){if(appMode)return;const h=root.scrollHeight-innerHeight;prog.style.width=(h>0?scrollY/h*100:0)+'%'}
  addEventListener('scroll',()=>{d.querySelector('.nav').classList.toggle('scrolled',scrollY>8||appMode);updateScrollProgress()},{passive:true});

  /* ---------- abas acessíveis genéricas ---------- */
  function tablist(list,onSelect){
    const ts=$$('[role=tab]',list);
    ts.forEach((t,i)=>{
      t.addEventListener('click',()=>onSelect(t,false));
      t.addEventListener('keydown',e=>{
        const k=e.key; let n=null;
        if(k==='ArrowDown'||k==='ArrowRight') n=ts[(i+1)%ts.length];
        else if(k==='ArrowUp'||k==='ArrowLeft') n=ts[(i-1+ts.length)%ts.length];
        else if(k==='Home') n=ts[0]; else if(k==='End') n=ts[ts.length-1];
        if(n){e.preventDefault();e.stopPropagation();onSelect(n,true)}
      });
    });
    return ts;
  }
  function selectTab(ts,t,focus){
    ts.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1});
    if(focus) t.focus({preventScroll:true});
    // mantém a aba visível dentro da própria lista (sem rolar a página)
    const l=t.parentElement; if(l.scrollWidth>l.clientWidth){const x=t.offsetLeft-l.offsetLeft;if(x<l.scrollLeft||x+t.offsetWidth>l.scrollLeft+l.clientWidth)l.scrollTo({left:x-12,behavior:reduce?'auto':'smooth'})}
  }

  // Projetos (master-detail)
  const projTabs=tablist($('.proj-list'),(t,f)=>{selectTab(projTabs,t,f);$$('.proj-stage .proj').forEach(a=>a.classList.toggle('on',a.id===t.getAttribute('aria-controls')));const p=d.getElementById('projetos');if(appMode)fitPanel(p)});
  $('#proj-nexus').classList.add('on');

  /* ---------- Demos (HTML dentro de HTML) ---------- */
  const frame=$('#demo-frame'), url=$('#demo-url'), open=$('#demo-open'), gate=$('#frame-gate'), loading=$('#frame-loading'), dpanel=$('#demo-panel');
  let liveLoaded=false, demoReady=false, activeDemo=null;
  const tpl=src=>{const el=d.getElementById('tpl-'+src.split('/').pop().replace('.html',''));return el?el.innerHTML:null};
  function loadInto(f,src){const html=tpl(src);if(html!==null){f.removeAttribute('src');f.srcdoc=html}else{f.removeAttribute('srcdoc');f.src=src}}
  frame.addEventListener('load',()=>loading.classList.remove('on'));
  const tabs=tablist($('#demos .tabs'),(t,f)=>selectDemo(t,f));
  function selectDemo(t,focus){
    if(!t) return; selectTab(tabs,t,focus); activeDemo=t; demoReady=true;
    dpanel.setAttribute('aria-labelledby',t.id); url.textContent=t.dataset.url;
    const name=t.querySelector('span').firstChild.textContent.trim(); frame.title='Demo interativa: '+name;
    if(t.dataset.live){
      open.href=t.dataset.live; open.hidden=false;
      if(liveLoaded){gate.hidden=true}else{gate.hidden=false;frame.removeAttribute('srcdoc');frame.src='about:blank'}
    }else{
      gate.hidden=true; liveLoaded=false; loading.classList.add('on'); loadInto(frame,t.dataset.src);
      const hasTpl=tpl(t.dataset.src)!==null; open.hidden=hasTpl; if(!hasTpl) open.href=t.dataset.src;
    }
  }
  $('#gate-load').addEventListener('click',()=>{liveLoaded=true;gate.hidden=true;loading.classList.add('on');frame.removeAttribute('srcdoc');frame.src=activeDemo.dataset.live;frame.focus()});
  function ensureDemo(){if(!demoReady) selectDemo(tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs[0],false)}
  new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){ensureDemo();o.disconnect()}},{rootMargin:'200px'}).observe(d.getElementById('demos'));

  /* ---------- modal de preview ---------- */
  const modal=$('#modal'), mf=$('#modal-frame'), mt=$('#modal-title'), mclose=$('#modal-close'); let lastFocus=null;
  $$('[data-preview]').forEach(b=>b.addEventListener('click',()=>{lastFocus=b;loadInto(mf,b.dataset.preview);mt.textContent=b.dataset.title;modal.classList.add('open');body.style.overflow='hidden';mclose.focus()}));
  function closeModal(){if(!modal.classList.contains('open'))return;modal.classList.remove('open');mf.removeAttribute('srcdoc');mf.src='about:blank';body.style.overflow='';lastFocus&&lastFocus.focus({preventScroll:true})}
  modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
  mclose.addEventListener('click',closeModal);
  d.addEventListener('keydown',e=>{if(!modal.classList.contains('open'))return;if(e.key==='Escape')closeModal();if(e.key==='Tab'){e.preventDefault();(d.activeElement===mclose?mf:mclose).focus()}});

  /* ---------- reveal (modo página) ---------- */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  $$('.reveal').forEach(el=>io.observe(el));
  $('#year').textContent=new Date().getFullYear();

  /* ---------- início ---------- */
  current=(location.hash||'').slice(1); if(!ids.includes(current)) current=ids[0];
  d.querySelector('.nav').classList.add('scrolled');
  setMode(appMode);
  if(!appMode&&location.hash) requestAnimationFrame(()=>go(current,{push:false,smooth:false}));
})();
