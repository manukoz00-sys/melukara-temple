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

const dialog=document.querySelector('dialog');
if(dialog){
  const images=[...document.querySelectorAll('.gallery img')];
  let current=0;
  function showImage(i){
    current=(i+images.length)%images.length;
    const {src,alt}=images[current];
    Object.assign(dialog.querySelector('img'),{src,alt});
    dialog.querySelector('.caption span').textContent=alt+' · '+(current+1)+' / '+images.length;
  }
  images.forEach((img,i)=>img.parentElement.addEventListener('click',e=>{
    if (!dialog.showModal || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    showImage(i);
    dialog.showModal();
  }));
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.querySelectorAll('.caption button').forEach((button,i)=>button.onclick=()=>showImage(current+(i?1:-1)));
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')showImage(current-1);
    if(e.key==='ArrowRight')showImage(current+1);
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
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
