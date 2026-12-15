import {mountText} from './text.js';
import {mountGallery} from './gallery.js';
import {mountCalendar} from './events.js';

// Preserve bookmarks from the original single-page site.
const oldTargets={'#poojas':'poojas/','#announcements':'calendar/','#visit':'visit/','#contact':'contact/','#sponsors':'poojas/#sponsors'};
if((location.pathname==='/' || location.pathname==='/en/') && oldTargets[location.hash]){
  location.replace(location.pathname+oldTargets[location.hash]);
}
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
mountText();
if(document.getElementById('feedback-form'))import('./feedback.js').then(m=>m.mountFeedback());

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
    timer=setTimeout(()=>label.textContent=copy.dataset.label||original,3500);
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
      timer=setTimeout(()=>{current=(current+1)%slides.length;renderSlide()},Number(scene.dataset.seconds||4)*1000);
    }
  }
  selectors.forEach((button,index)=>button.onclick=()=>{
    running=false;
    current=index;
    renderSlide();
  });
  motion.onclick=()=>{running=!running;renderSlide()};
  scene.addEventListener('timing',renderSlide);
  reduced.addEventListener('change',()=>{running=false;renderSlide()});
  document.addEventListener('visibilitychange',renderSlide);
  renderSlide();
  controls.hidden=false;
}

const gallery=document.querySelector('#gallery');
if(gallery)mountGallery(gallery);

if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) if(isIntersecting) {
      target.classList.add('arrive');
      observer.unobserve(target);
    }
  },{threshold:0.08});
  document.querySelectorAll('.reveal, .story-part, .timeline li').forEach(el=>observer.observe(el));
}
