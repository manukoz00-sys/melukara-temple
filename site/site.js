import {mountCalendar} from './events.js';

// Preserve bookmarks from the original single-page site.
const oldTargets={'#poojas':'poojas/','#announcements':'calendar/','#visit':'visit/','#contact':'contact/','#sponsors':'poojas/#sponsors'};
if((location.pathname==='/' || location.pathname==='/en/') && oldTargets[location.hash]){
  location.replace(location.pathname+oldTargets[location.hash]);
}
const menu = document.querySelector('#menu');
const nav = document.querySelector('#navigation');
function showMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  if(open)nav.querySelector('a').focus({preventScroll:true});
}
menu.addEventListener('click',()=>showMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{
  if (!menu.contains(e.target)) showMenu(false);
});
document.addEventListener('focusin',e=>{
  if(!nav.contains(e.target) && !menu.contains(e.target))showMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.querySelector('.language').addEventListener('click',e=>{
  e.currentTarget.hash=location.hash;
});
const sponsors = document.querySelector('#sponsors');
const openSponsors = ()=>{ if(sponsors && location.hash==='#sponsors') sponsors.open=true; };
window.addEventListener('hashchange',openSponsors);
document.querySelector('a[href="#sponsors"]')?.addEventListener('click',()=>sponsors.open=true);
openSponsors();

const list=document.querySelector('.events');
if(list)mountCalendar(list);

const copy=document.querySelector('#copy');
if(copy){
  const label=copy.querySelector('span'), original=label.textContent;
  let timer;
  copy.addEventListener('click',async()=>{
    const id=document.querySelector('#upi');
    clearTimeout(timer);
    try{
      await navigator.clipboard.writeText(id.textContent);
      label.textContent=copy.dataset.success;
    }catch{
      const range=document.createRange();
      range.selectNodeContents(id);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      label.textContent=copy.dataset.select;
    }
    timer=setTimeout(()=>label.textContent=original,3500);
  });
}

const scene=document.querySelector('.sanctum');
if(scene){
  const controls=scene.querySelector('.slides');
  const selectors=controls.querySelectorAll('button[aria-pressed]');
  const motion=controls.querySelector('.motion');
  const slides=scene.querySelectorAll('img');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let running=!reduced.matches, current=0, timer;
  function renderSlide(){
    clearTimeout(timer);
    slides.forEach((slide,index)=>{
      slide.setAttribute('aria-hidden',String(index!==current));
      selectors[index].setAttribute('aria-pressed',String(index===current));
    });
    motion.setAttribute('aria-label',running?motion.dataset.stop:motion.dataset.start);
    motion.classList.toggle('playing',running);
    if(running && !document.hidden){
      timer=setTimeout(()=>{current=(current+1)%slides.length;renderSlide()},4000);
    }
  }
  selectors.forEach((button,index)=>button.onclick=()=>{
    running=false;
    current=index;
    renderSlide();
  });
  motion.onclick=()=>{running=!running;renderSlide()};
  reduced.addEventListener('change',()=>{running=false;renderSlide()});
  document.addEventListener('visibilitychange',renderSlide);
  renderSlide();
  controls.hidden=false;
}

const dialog=document.querySelector('dialog');
if(dialog){
  const items=[...document.querySelectorAll('.gallery a')];
  const photo=dialog.querySelector('img'),video=dialog.querySelector('video');
  let current=0;
  function stop(){
    if(!video.hasAttribute('src'))return;
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  function show(i){
    current=(i+items.length)%items.length;
    const item=items[current];
    const {alt,src}=item.querySelector('img');
    const clip=item.pathname.endsWith('.mp4');
    stop();
    photo.hidden=clip;
    video.hidden=!clip;
    if(clip){
      video.setAttribute('aria-label',alt);
      video.poster=src;
      video.src=item.href;
      video.play().catch(()=>{}); // Native controls remain available if autoplay is denied.
    }else Object.assign(photo,{src,alt});
    dialog.querySelector('.caption span').textContent=alt+' · '+(current+1)+' / '+items.length;
  }
  items.forEach((item,i)=>item.addEventListener('click',e=>{
    if(!dialog.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    e.preventDefault();
    dialog.showModal();
    show(i);
  }));
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.querySelectorAll('.caption button').forEach((button,i)=>button.onclick=()=>show(current+(i?1:-1)));
  dialog.addEventListener('keydown',e=>{
    if(e.target===video)return;
    if(e.key==='ArrowLeft')show(current-1);
    if(e.key==='ArrowRight')show(current+1);
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',stop);
}

if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) if(isIntersecting) {
      target.classList.add('arrive');
      observer.unobserve(target);
    }
  },{threshold:0.08});
  document.querySelectorAll('.reveal, .story-part, .timeline li').forEach(el=>observer.observe(el));
}
