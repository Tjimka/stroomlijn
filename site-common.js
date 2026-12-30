(()=>{
const menu=document.querySelector('.menu'),nav=document.querySelector('.navlinks');
if(menu&&nav){
 const header=document.querySelector('header');
 const bar=document.querySelector('header .nav');
 const headerCta=bar&&bar.querySelector(':scope > a.btn');
 const desktop=matchMedia('(min-width:1151px)');
 let lockedY=0,lockPad='',backdrop=null;
 function ensureBackdrop(){
  if(backdrop)return backdrop;
  backdrop=document.createElement('button');
  backdrop.type='button';
  backdrop.className='menu-backdrop';
  backdrop.setAttribute('aria-label','Menu sluiten');
  backdrop.setAttribute('tabindex','-1');
  backdrop.hidden=true;
  backdrop.addEventListener('click',()=>closeMenu(true));
  document.body.appendChild(backdrop);
  return backdrop;
 }
 if(!menu.getAttribute('type'))menu.setAttribute('type','button');
 if(!menu.getAttribute('aria-controls')&&nav.id)menu.setAttribute('aria-controls',nav.id);
 function compact(){return getComputedStyle(menu).display!=='none'}
 function setMenuName(open){menu.setAttribute('aria-label',open?'Menu sluiten':'Menu openen')}
 function syncInert(){
  const hide=compact()&&menu.getAttribute('aria-expanded')!=='true';
  if(hide)nav.setAttribute('inert','');else nav.removeAttribute('inert');
 }
 function lockScroll(on){
  const root=document.documentElement,body=document.body;
  if(on){
   lockedY=window.scrollY||root.scrollTop||0;
   lockPad=body.style.paddingRight;
   const gap=window.innerWidth-root.clientWidth;
   root.classList.add('menu-open');body.classList.add('menu-open');
   body.style.position='fixed';body.style.top='-'+lockedY+'px';body.style.left='0';body.style.right='0';body.style.width='100%';
   if(gap>0)body.style.paddingRight=gap+'px';
  }else if(body.classList.contains('menu-open')){
   root.classList.remove('menu-open');body.classList.remove('menu-open');
   body.style.position='';body.style.top='';body.style.left='';body.style.right='';body.style.width='';body.style.paddingRight=lockPad;
   window.scrollTo(0,lockedY);
  }
 }
 function setHeaderHeight(){
  if(!header)return;
  document.documentElement.style.setProperty('--header-h',Math.ceil(header.getBoundingClientRect().height)+'px');
 }
 function ensureMenuCta(){
  if(!headerCta)return null;
  let clone=nav.querySelector('.menu-cta');
  if(!clone){clone=headerCta.cloneNode(true);clone.classList.add('menu-cta');nav.appendChild(clone)}
  return clone;
 }
 function ctaFits(){
  if(!headerCta||!bar||!compact())return true;
  const ctaWasHidden=headerCta.classList.contains('is-away');
  headerCta.classList.remove('is-away');
  header&&header.classList.remove('cta-in-menu');
  const prev=headerCta.style.display;
  headerCta.style.display='inline-flex';
  const prevWhite=headerCta.style.whiteSpace,prevMax=headerCta.style.maxWidth,prevShrink=headerCta.style.flexShrink;
  headerCta.style.whiteSpace='nowrap';headerCta.style.maxWidth='none';headerCta.style.flexShrink='0';
  const cs=getComputedStyle(bar);
  const gap=parseFloat(cs.columnGap||cs.gap)||0;
  const brand=bar.querySelector('.brand');
  const brandW=brand?brand.getBoundingClientRect().width:0;
  const need=brandW+headerCta.getBoundingClientRect().width+menu.getBoundingClientRect().width+gap*2;
  const fits=need<=bar.clientWidth+0.5;
  headerCta.style.whiteSpace=prevWhite;headerCta.style.maxWidth=prevMax;headerCta.style.flexShrink=prevShrink;
  headerCta.style.display=prev;
  if(ctaWasHidden)headerCta.classList.add('is-away');
  return fits;
 }
 function placeCta(){
  ensureMenuCta();
  const inMenu=compact()&&headerCta&&!ctaFits();
  if(header)header.classList.toggle('cta-in-menu',!!inMenu);
  if(headerCta){
   headerCta.classList.toggle('is-away',!!inMenu);
   if(inMenu)headerCta.setAttribute('tabindex','-1');else headerCta.removeAttribute('tabindex');
  }
  const clone=nav.querySelector('.menu-cta');
  if(clone){
   if(inMenu)clone.removeAttribute('tabindex');
   else clone.setAttribute('tabindex','-1');
  }
  setHeaderHeight();
 }
 function setOpen(open){
  const next=!!open&&compact();
  menu.setAttribute('aria-expanded',String(next));
  nav.classList.toggle('open',next);
  setMenuName(next);
  syncInert();
  lockScroll(next);
  ensureBackdrop().hidden=!next;
  placeCta();
 }
 function closeMenu(restoreFocus){
  if(menu.getAttribute('aria-expanded')==='true')setOpen(false);
  else{syncInert();lockScroll(false)}
  if(backdrop)backdrop.hidden=true;
  if(restoreFocus)menu.focus();
 }
 setMenuName(false);
 menu.setAttribute('aria-expanded','false');
 nav.classList.remove('open');
 ensureMenuCta();
 placeCta();
 syncInert();
 menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'));
 nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){e.preventDefault();closeMenu(true)}});
 document.addEventListener('pointerdown',e=>{
  if(menu.getAttribute('aria-expanded')!=='true')return;
  if(header&&header.contains(e.target))return;
  closeMenu(false);
 });
 function onViewportChange(){
  if(!compact())closeMenu(false);
  else if(menu.getAttribute('aria-expanded')==='true'){placeCta();setHeaderHeight()}
  else{placeCta();syncInert()}
 }
 window.addEventListener('resize',onViewportChange);
 window.addEventListener('orientationchange',()=>{closeMenu(false);placeCta()});
 if(desktop.addEventListener)desktop.addEventListener('change',onViewportChange);else desktop.addListener(onViewportChange);
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(menu.getAttribute('aria-expanded')==='true')setHeaderHeight()});
}
const path=location.pathname;document.querySelectorAll('.navlinks a').forEach(a=>{if(a.getAttribute('href')===path)a.setAttribute('aria-current','page')});
document.querySelectorAll('.logo-section').forEach(section=>{
 const track=section.querySelector('.logo-track'),pause=section.querySelector('[data-pause]');let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches,hover=false,focus=false,last=0,accum=0;
 function update(){pause.textContent=stopped?'Afspelen':'Pauzeren';pause.setAttribute('aria-pressed',String(stopped));}
 function move(dir){stopped=true;update();const step=track.querySelector('.logo-slide')?.getBoundingClientRect().width||180;track.scrollBy({left:dir*(step+25),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 pause.addEventListener('click',()=>{stopped=!stopped;update()});section.querySelector('[data-prev]').addEventListener('click',()=>move(-1));section.querySelector('[data-next]').addEventListener('click',()=>move(1));
 track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});
 section.addEventListener('mouseenter',()=>hover=true);section.addEventListener('mouseleave',()=>hover=false);section.addEventListener('focusin',()=>focus=true);section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget))focus=false});track.addEventListener('pointerdown',()=>{stopped=true;update()});
 function tick(now){const dt=Math.min(50,now-(last||now));last=now;if(!stopped&&!hover&&!focus&&!document.hidden){accum+=dt*.025;if(accum>=1){if(track.scrollLeft>=track.scrollWidth-track.clientWidth-1)track.scrollLeft=0;else track.scrollLeft+=Math.floor(accum);accum%=1;}}requestAnimationFrame(tick)}update();requestAnimationFrame(tick);
});
const jump=document.querySelector('.timeline-jump');if(jump)jump.addEventListener('change',()=>{const el=document.getElementById(jump.value);if(el)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
})();

// Native browser animation: content stays available if motion is disabled.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||!('IntersectionObserver' in window)||!Element.prototype.animate)return;
 const active=new Set();
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  observer.unobserve(entry.target);
  if(reduced.matches)return;
  const delay=Number(entry.target.dataset.motionDelay||0);
  const animation=entry.target.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  active.add(animation);animation.finished.then(()=>active.delete(animation)).catch(()=>active.delete(animation));
 }),{threshold:.08});
 document.querySelectorAll('.practice-heading,.practice-feature,.practice-workshop,.practice-compact,.section-intro,.head-row,.content-cards article,.step,.route,.case,.about-img,.about-copy,.detail-split,.journey>div,.next-step>.wrap,.hero-copy,.hero-photo,.hero-visual').forEach(el=>{
  if(el.closest('.content-cards,.steps,.routes,.journey'))el.dataset.motionDelay=String(Math.min(Array.from(el.parentElement.children).indexOf(el)*75,225));
  observer.observe(el);
 });
 reduced.addEventListener('change',()=>{if(reduced.matches){observer.disconnect();active.forEach(a=>a.cancel());active.clear()}});
})();
