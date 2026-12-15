import {createInbox} from './inbox.js';
import {endpoint,element,mediaUrl} from '../media.js';
import {createEditor} from './content.js';
import {createSpecial} from './special.js';
import {trashButtons,changeTrash} from './trash.js';
const $=id=>document.getElementById(id);
const inbox=createInbox(api),website=createEditor(api),special=createSpecial(api);
let token='',setup=false,items=[],editing=null,previewUrl='',expiry;
let urls=[],generation=0,mediaBusy=false;
function page(id){
  const calendar=id==='calendar';
  $('showCalendar').setAttribute('aria-pressed',String(calendar));
  if(calendar)id='special';
  for(const name of ['gate','library','editor','content','special','inbox'])$(name).hidden=name!==id;
  $('areas').hidden=id!=='library'&&id!=='content'&&id!=='special'&&id!=='inbox';
  $('showInbox').setAttribute('aria-pressed',String(id==='inbox'));
  $('showSpecial').setAttribute('aria-pressed',String(!calendar&&id==='special'));
  $('showStotras').setAttribute('aria-pressed','false');
  $('showContent').setAttribute('aria-pressed',String(id==='content'));
  $('showGallery').setAttribute('aria-pressed',String(id==='library'));
  $('logout').hidden=id==='gate';
  window.scrollTo(0,0);
}
function resetPreview(){
  if(previewUrl)URL.revokeObjectURL(previewUrl);
  previewUrl='';
  $('preview').replaceChildren(element('span','Select a file or enter a YouTube link'));
}
function clearCards(){
  generation++;
  $('cards').replaceChildren();
  for(const url of urls)URL.revokeObjectURL(url);
  urls=[];
}
function lock(reason=''){
  inbox.clear();website.clear();special.clear();
  clearTimeout(expiry);token='';items=[];editing=null;
  $('visibility').value=$('search').value='';
  clearCards();resetPreview();$('edit').reset();$('login').reset();$('names').replaceChildren();
  $('loginStatus').textContent=reason;page('gate');
}
async function api(path,body,asBlob=false){
  const current=token;
  const res=await fetch(endpoint+path,{
    method:body?'POST':'GET',body,credentials:'omit',
    headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(90000)
  });
  if(current!==token)throw Error('Session changed.');
  if(res.status===401)lock('Your session ended. Sign in again.');
  if(res.ok && asBlob)return res.blob();
  const result=await res.json().catch(()=>null);
  if(!res.ok||!result)throw Error(result?.error||'Unable to complete the request. Please retry.');
  return result;
}
function mode(isSetup){
  setup=isSetup;
  $('setup').setAttribute('aria-pressed',String(setup));
  $('signin').setAttribute('aria-pressed',String(!setup));
  $('activation').hidden=$('confirmRow').hidden=$('code').disabled=$('confirm').disabled=!setup;
  $('password').autocomplete=setup?'new-password':'current-password';
  $('passwordLabel').textContent=setup?'New password · at least 14 characters':'Password';
  $('enter').textContent=setup?'Create password and sign in':'Sign in';
  $('loginStatus').textContent='';$('login').reset();
  $('hint').textContent=setup?'Save your password in your password manager. Do not share the setup code.':'First visit? Choose Set up access to create your password.';
}
$('setup').onclick=()=>mode(true);
$('signin').onclick=()=>mode(false);
$('login').onsubmit=async e=>{
  e.preventDefault();
  const password=$('password').value,code=$('code').value.trim();
  if(setup && password!==$('confirm').value){$('loginStatus').textContent='Passwords do not match.';return}
  $('enter').disabled=$('setup').disabled=$('signin').disabled=true;
  $('loginStatus').textContent='Signing in…';
  try{
    const result=await api(setup?'setup':'login',JSON.stringify(setup?{password,code}:{password}));
    token=result.token;
    expiry=setTimeout(()=>lock('Session expired. Please sign in.'),7200000);
    mode(false);
    if(location.hash==='#feedback'){page('inbox');await inbox.load()}
    else if(location.hash==='#stotras'){page('content');await website.load('stotras')}
    else if(location.hash==='#calendar'){page('calendar');await special.load('',true)}
    else if(location.hash==='#special'){page('special');await special.load('',false)}
    else{page('content');await website.load()}
  }catch(err){$('loginStatus').textContent=err.message}
  finally{$('enter').disabled=$('setup').disabled=$('signin').disabled=false}
};
function switchArea(id,load){
  const active=id==='calendar'||id==='special'?
    $(id==='calendar'?'showCalendar':'showSpecial').getAttribute('aria-pressed')==='true':!$(id).hidden;
  if(active&&id==='content'&&$('showStotras').getAttribute('aria-pressed')==='true')return website.choose('offerings');
  if(active||mediaBusy||!website.mayLeave()||!special.mayLeave())return;
  clearCards();inbox.clear();website.clear();special.clear();page(id);load();
}
$('showStotras').onclick=()=>{
  if(!$('content').hidden)return website.choose('stotras');
  switchArea('content',()=>website.load('stotras'));
};
$('showContent').onclick=()=>switchArea('content',website.load);
$('showSpecial').onclick=()=>switchArea('special',()=>special.load('',false));
$('showCalendar').onclick=()=>switchArea('calendar',()=>special.load('',true));
$('showInbox').onclick=()=>switchArea('inbox',inbox.load);
$('showGallery').onclick=()=>switchArea('library',refresh);
$('logout').onclick=async()=>{
  if(!website.mayLeave()||!special.mayLeave())return;
  $('logout').disabled=true;
  try{await api('admin/logout','{}');lock('Signed out.')}
  catch{lock('Signed out on this device. The server session may last until it expires.')}
  finally{$('logout').disabled=false}
};
window.addEventListener('pagehide',()=>lock());
async function thumbnail(item,image,revision){
  if(item.original||item.youtube||item.published){image.src=mediaUrl(item,true);return}
  try{
    const url=mediaUrl(item,true,true);
    const data=await api(url.slice(endpoint.length),null,true);
    if(revision!==generation)return;
    image.src=URL.createObjectURL(data);urls.push(image.src);
  }catch{image.alt='Preview unavailable'}
}
async function removeMedia(item,action){
  if(mediaBusy||!item)return;
  mediaBusy=true;
  const target=editing?$('editStatus'):$('message');
  const current=token;
  for(const id of ['library','editor','areas','logout'])$(id).inert=true;
  try{
    const message=await changeTrash(api,'admin/items',item,action,item.ml||item.en);
    if(!message||current!==token)return;
    if(editing)back();
    if(action==='restore')$('visibility').value='hidden';
    items=[];clearCards();
    await refresh(message);
    if(current===token)$('message').scrollIntoView({block:'nearest'});
  }catch(err){
    if(current===token){target.textContent=err.message;target.scrollIntoView({block:'nearest'})}
  }finally{
    mediaBusy=false;
    for(const id of ['library','editor','areas','logout'])$(id).inert=false;
  }
}
function render(){
  clearCards();
  const query=$('search').value.toLowerCase().trim(),filter=$('visibility').value;
  for(const item of items){
    if(!!item.trashed!==(filter==='trash'))continue;
    if(filter&&filter!=='trash'&&item.published!==(filter==='live'))continue;
    if(![item.ml,item.en,item.album].join(' ').toLowerCase().includes(query))continue;
    const card=element('div'),button=element(item.trashed?'div':'button'),state=element('div'),img=element('img');
    card.className='card';button.className='cardBody';
    if(!item.trashed)button.onclick=()=>edit(item);
    img.alt='';img.loading='lazy';
    thumbnail(item,img,generation);
    const badge=element('span',item.trashed?'In Trash':item.published?'Published':'Hidden');
    if(!item.published)badge.className='hidden';
    state.className='state';state.append(badge);
    if(!item.trashed)state.append(element('b','Edit →'));
    const caption=element('strong',item.ml||item.en);caption.lang=item.ml?'ml':'en';
    button.append(img,state,caption,element('small',[item.album,item.kind==='youtube'?'YouTube':item.kind.toUpperCase(),item.duration].filter(Boolean).join(' · ')));
    card.append(button,trashButtons(item.trashed,item.ml||item.en,action=>removeMedia(item,action)));
    $('cards').append(card);
  }
  if(!$('cards').childElementCount)$('cards').append(element('p',filter==='trash'&&!query?'Trash is empty.':items.length?'No matches. Try a different filter.':'Add your first gallery item.'));
}
async function refresh(message=''){
  $('message').textContent='Loading gallery…';
  try{
    const result=await api('admin/items');
    items=[...result.items,...(result.trash||[])];
    const used=items.reduce((sum,item)=>sum+item.bytes,0);
    $('summary').textContent=result.items.length+' items · '+items.filter(i=>i.published).length+' published · '+(result.trash?.length||0)+' in Trash · '+(used/1048576).toFixed(1)+' of '+result.capacity/1048576+' MB used including Trash';
    $('names').replaceChildren(...[...new Set(result.items.map(i=>i.album).filter(Boolean))].map(name=>new Option(name,name)));
    render();$('message').textContent=message;
  }catch(err){$('message').textContent=message+' '+err.message+' Use Refresh to try again.'}
}
$('search').oninput=render;$('visibility').onchange=()=>{$('search').value=$('message').textContent='';render()};
$('deleteMedia').onclick=()=>removeMedia(editing,'delete');
$('reload').onclick=()=>refresh();
$('add').onclick=()=>edit(null);
function ytID(){
  try{
    const url=new URL($('youtube').value);
    if(!['https:','http:'].includes(url.protocol))return '';
    let id;
    if(url.hostname==='youtu.be')id=url.pathname.slice(1);
    if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)){
      const [,type,key]=url.pathname.split('/');
      id=type==='watch'?url.searchParams.get('v'):['shorts','live','embed'].includes(type)?key:'';
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id)?id:'';
  }catch{return ''}
}
function preview(){
  resetPreview();
  const source=$('source').value;
  $('upload').hidden=$('file').disabled=source!=='file';
  $('link').hidden=$('youtube').disabled=source!=='video';
  $('editStatus').textContent='';
  const file=$('file').files[0];
  const media=element(source==='file'&&file?.type==='video/mp4'?'video':'img');
  if(source==='keep'){
    if(!editing)return;
    thumbnail(editing,media,generation);
  }else if(source==='video'){
    const youtube=ytID();if(!youtube)return;
    media.src=mediaUrl({youtube},true);
  }else{
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp','image/gif','video/mp4'].includes(file.type)){
      $('editStatus').textContent='Choose a JPG, PNG, WebP, GIF or MP4.';return;
    }
    const max=['video/mp4','image/gif'].includes(file.type)?8:30;
    if(file.size>max*1048576){$('editStatus').textContent='This file exceeds '+max+' MB.';return}
    if(media.tagName==='VIDEO'){media.muted=true;media.playsInline=true;media.controls=true;media.preload='auto'}
    previewUrl=URL.createObjectURL(file);media.src=previewUrl;
  }
  media.onerror=()=>{$('editStatus').textContent='Preview unavailable. Check the selected media.'};
  $('preview').replaceChildren(media);
}
function edit(item){
  editing=item;
  $('edit').reset();
  $('editTitle').textContent=item?'Edit media':'Add media';
  $('deleteMedia').hidden=!item;
  $('source').options[0].disabled=!item;
  $('source').value=item?'keep':'file';
  for(const key of ['ml','en','album'])$(key).value=item?.[key]||'';
  $('publish').checked=item?.published||false;
  page('editor');preview();$('editTitle').focus({preventScroll:true});
}
$('source').onchange=$('file').onchange=$('youtube').oninput=preview;
function back(){
  resetPreview();$('edit').reset();editing=null;page('library');
}
$('cancel').onclick=$('back').onclick=back;
function resize(media,width,quality){
  const w=media.naturalWidth||media.videoWidth,h=media.naturalHeight||media.videoHeight;
  if(!w||!h)throw Error('Wait for the preview to load or choose a different file.');
  const scale=Math.min(1,width/Math.max(w,h)),canvas=element('canvas');
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  canvas.getContext('2d').drawImage(media,0,0,canvas.width,canvas.height);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
    if(blob?.type==='image/webp')resolve(blob);
    else canvas.toBlob(jpeg=>jpeg?resolve(jpeg):reject(Error('Could not prepare this image. Try a smaller file.')),'image/jpeg',quality);
  },'image/webp',quality));
}
async function prepare(data){
  const file=$('file').files[0],media=$('preview').querySelector('img,video');
  if(!media||!file)throw Error('Choose a supported file within the size limit.');
  const video=file.type==='video/mp4';
  if(video){
    if(media.readyState<2||!Number.isFinite(media.duration))throw Error('Play the clip briefly to load a preview, then save.');
    const seconds=Math.round(media.duration);
    data.set('duration',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'));
  }else await media.decode();
  const preview=await resize(media,480,.78);
  const content=video||file.type==='image/gif'?file:await resize(media,1920,.86);
  data.set('file',content,'upload');data.set('preview',preview,'preview');
}
$('edit').onsubmit=async e=>{
  e.preventDefault();
  const id=editing?.id;
  const data=new FormData();
  for(const key of ['ml','en','album'])data.set(key,$(key).value.trim());
  if(!data.get('ml')&&!data.get('en')){$('editStatus').textContent='Enter at least one caption.';$('ml').focus();return}
  if(id)data.set('version',editing.version);
  data.set('published',String($('publish').checked));
  const controls=[...$('edit').elements,$('back'),$('logout')].filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled=true);
  $('editStatus').textContent='Saving…';
  try{
    const source=$('source').value;
    if(source==='file')await prepare(data);
    if(source==='video'){
      if(!ytID())throw Error('Enter a valid YouTube video link.');
      data.set('youtube',ytID());
    }
    await api('admin/items'+(id?'/'+id:''),data);
    back();$('search').value='';$('visibility').value='';
    await refresh(data.get('published')==='true'?'Published. Open the public gallery to see the update.':'Saved as hidden. Only the gallery admin sees this item here.');
  }catch(err){$('editStatus').textContent=err.message}
  finally{controls.forEach(el=>el.disabled=false)}
};
