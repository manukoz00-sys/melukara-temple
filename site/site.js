const menu = document.querySelector('#menu');
const nav = document.querySelector('#navigation');
function showMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',()=>showMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{
  if (!menu.contains(e.target)) showMenu(false);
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
const openSponsors = ()=>{ if(location.hash==='#sponsors') sponsors.open=true; };
window.addEventListener('hashchange',openSponsors);
document.querySelector('a[href="#sponsors"]').addEventListener('click',()=>sponsors.open=true);
openSponsors();

// All calendar comparisons use local dates in Kerala, even for visitors overseas.
const more=document.querySelector('#all-dates');
let expanded=false;
function updateDates(){
  const today=new Date(Date.now()+330*60*1000).toISOString().slice(0,10);
  for(const list of document.querySelectorAll('.events')){
    const compact=list.id==='next-two';
    let count=0;
    for(const row of list.children){
      const past=row.dataset.day<today;
      row.hidden=past || count>=(compact?2:expanded?Infinity:4);
      if(!past) count++;
    }
    list.hidden=count===0;
    list.nextElementSibling.hidden=count!==0;
    if(!compact) more.hidden=count<=4;
  }
  more.setAttribute('aria-expanded',String(expanded));
  more.querySelector('span').textContent=expanded?more.dataset.less:more.dataset.more;
}
more.addEventListener('click',()=>{
  expanded=!expanded;
  updateDates();
  if(!expanded) more.scrollIntoView({block:'nearest'});
});
updateDates();
window.addEventListener('pageshow',updateDates);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDates()});
setInterval(updateDates,60000);

const copy=document.querySelector('#copy');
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

const dialog=document.querySelector('dialog');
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
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) if(isIntersecting) {
      target.classList.add('arrive');
      observer.unobserve(target);
    }
  },{threshold:0.08});
  document.querySelectorAll('.reveal, .chapter, .timeline li').forEach(el=>observer.observe(el));
}
