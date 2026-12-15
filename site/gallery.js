import {endpoint,element,mediaUrl} from './media.js';

export function mountGallery(root){
  const ml=document.documentElement.lang==='ml';
  const t=(en,mal)=>ml?mal:en;
  const caption=item=>(ml?item.ml:item.en)||item.ml||item.en;
  const grid=root.querySelector('.gallery'),albums=root.querySelector('.albums');
  const status=root.querySelector('[role=status]'),retry=root.querySelector('.retry');
  const dialog=root.querySelector('dialog'),photo=dialog.querySelector('img');
  const video=dialog.querySelector('video'),frame=dialog.querySelector('iframe');
  let current=0,items=[],selected=[],album='',loading=false;

  function stop(){
    if(video.hasAttribute('src')){video.pause();video.removeAttribute('src');video.load()}
    frame.removeAttribute('src');
    photo.removeAttribute('src');
  }
  function show(i){
    current=(i+selected.length)%selected.length;
    const item=selected[current],alt=caption(item);
    stop();
    video.hidden=item.kind!=='video';
    frame.hidden=!item.youtube;
    photo.hidden=!video.hidden||!frame.hidden;
    if(item.youtube){
      frame.title=alt;
      frame.src='https://www.youtube-nocookie.com/embed/'+item.youtube;
    }else if(!video.hidden){
      video.setAttribute('aria-label',alt);
      video.poster=mediaUrl(item,true);
      video.src=mediaUrl(item);
      video.play().catch(()=>{});
    }else Object.assign(photo,{src:mediaUrl(item),alt});
    dialog.querySelector('.caption span').textContent=alt+' · '+(current+1)+' / '+selected.length;
  }
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.querySelectorAll('.caption button').forEach((button,i)=>button.onclick=()=>show(current+(i?1:-1)));
  dialog.addEventListener('keydown',e=>{
    if(e.target===video)return;
    if(e.key==='ArrowLeft')show(current-1);
    if(e.key==='ArrowRight')show(current+1);
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',stop);

  function render(){
    selected=items.filter(item=>!album||item.album===album);
    grid.replaceChildren(...selected.map((item,i)=>{
      const link=element('a'),image=element('img'),alt=caption(item);
      link.href=mediaUrl(item);
      link.setAttribute('aria-haspopup','dialog');
      image.loading='lazy';image.decoding='async';image.alt=alt;image.src=mediaUrl(item,true);
      link.append(image);
      if(item.duration||item.youtube||item.kind==='gif'){
        const badge=element('span',item.youtube?'▶ YouTube':item.duration?'▶ '+item.duration:'GIF');
        badge.className='duration';link.append(badge);
      }
      link.addEventListener('click',e=>{
        if(!dialog.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();dialog.showModal();show(i);
      });
      return link;
    }));
    for(const btn of albums.children)btn.setAttribute('aria-pressed',String(btn.value===album));
  }
  function wording(){
    const first=albums.querySelector('button');
    if(first)first.textContent=root.dataset.all||t('All','എല്ലാം');
    const state=status.dataset.state;
    if(state&&root.dataset[state])status.textContent=root.dataset[state];
  }
  root.addEventListener('wording',wording);
  async function load(){
    if(loading||dialog.open)return;
    loading=true;retry.hidden=true;
    if(!items.length){status.dataset.state='loading';status.textContent=root.dataset.loading||t('Loading gallery…','ചിത്രങ്ങൾ ശേഖരിക്കുന്നു…')}
    try{
      const res=await fetch(endpoint,{credentials:'omit',signal:AbortSignal.timeout(18000)});
      if(!res.ok)throw Error();
      const data=await res.json();
      if(JSON.stringify(items)!==JSON.stringify(data.items)){
        items=data.items;
        const choices=[...new Set(items.map(item=>item.album).filter(Boolean))];
        if(!choices.includes(album))album='';
        albums.hidden=!choices.length;
        albums.replaceChildren(...['',...choices].map(name=>{
          const button=element('button',name||t('All','എല്ലാം'));
          button.value=name;button.onclick=()=>{album=name;render()};return button;
        }));
        render();
      }
      status.hidden=!!items.length;
      status.dataset.state='empty';status.textContent=t('No gallery items yet.','ചിത്രങ്ങൾ പിന്നീട് ചേർക്കുന്നതാണ്.');
    }catch{
      status.hidden=false;
      status.dataset.state='error';status.textContent=t('Unable to refresh the gallery.','ഗാലറി പുതുക്കാൻ കഴിഞ്ഞില്ല.');
      retry.hidden=false;
    }finally{loading=false;wording()}
  }
  retry.onclick=load;
  load();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
}
