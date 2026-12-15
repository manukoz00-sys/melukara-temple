import {element} from '../media.js';
const $=id=>document.getElementById(id);
const keys=['date','time','ml','en','noteMl','note','sponsor'];
const field=key=>$('special'+key[0].toUpperCase()+key.slice(1));
const today=()=>new Date(Date.now()+330*60000).toISOString().slice(0,10);
function when(item,lang='en'){
  const locale=lang==='ml'?'ml-IN':'en-IN';
  const d=new Date(item.date+'T'+(item.time||'12:00')+':00+05:30');
  const options={timeZone:'Asia/Kolkata',dateStyle:'full'};
  if(item.time)options.timeStyle='short';
  return new Intl.DateTimeFormat(locale,options).format(d)+(item.time?' IST':'');
}

export function createSpecial(api){
  const form=$('specialForm'),list=$('specialList'),editor=$('specialEditor');
  const status=$('specialStatus'),error=$('specialError'),items=$('specialItems');
  let version=0,record=null,saving=false,initial='',preview=null;
  const read=()=>Object.fromEntries(keys.map(k=>[k,field(k).value.trim()]));
  const dirty=()=>!editor.hidden&&JSON.stringify(read())!==initial;
  const mayLeave=()=>!saving&&(!dirty()||window.confirm('Discard unsaved changes to this special pooja?'));
  window.addEventListener('beforeunload',event=>{
    if(dirty()){event.preventDefault();event.returnValue=true}
  });
  function reset(){
    form.reset();field('ml').setCustomValidity('');
    error.textContent='';record=null;preview=null;initial='';
    $('specialPreview').replaceChildren();
    list.hidden=false;editor.hidden=true;
  }
  function clear(){
    version++;reset();items.replaceChildren();status.textContent='';
  }
  function showPreview(on){
    form.hidden=on;$('specialReview').hidden=!on;
    error.textContent='';
    $('specialTitle').textContent=on?'Preview special pooja':record?'Edit special pooja':'Add special pooja';
    $('specialTitle').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function edit(item){
    record=item;
    field('date').min=today();
    for(const key of keys)field(key).value=item?.[key]||'';
    initial=JSON.stringify(read());
    $('draftSpecial').textContent=item?.published?'Unpublish':'Save draft';
    $('publishSpecial').textContent=item?.published?'Publish changes':'Publish special pooja';
    list.hidden=true;editor.hidden=false;showPreview(false);
  }
  function render(item){
    const card=element('div'),top=element('div'),info=element('div');
    card.className='textCard';top.className='titlebar';
    const heading=element('h2',item.ml);heading.lang='ml';
    const state=element('div'),badge=element('span',item.published?'Published':'Draft');
    state.className='state';
    if(!item.published)badge.className='hidden';
    state.append(badge);info.append(state,heading);
    if(item.en)info.append(element('p',item.en));
    info.append(element('strong',when(item)));
    if(item.sponsor)info.append(element('p','Sponsored by '+item.sponsor));
    const button=element('button','Edit');button.className='btn reload';
    button.setAttribute('aria-label','Edit '+item.ml);
    button.onclick=()=>edit(item);
    top.append(info,button);card.append(top);return card;
  }
  async function load(message=''){
    clear();
    const current=version;
    $('reloadSpecial').disabled=true;
    status.textContent=message||'Loading special poojas…';
    try{
      const rows=await api('admin/special');
      if(current!==version)return;
      items.replaceChildren(...rows.map(render));
      status.textContent=message||(rows.length?'':'No upcoming special poojas. Choose “Add special pooja” to announce one.');
    }catch(err){
      if(current===version)status.textContent=message+' '+err.message+' Use Refresh list to try again.';
    }finally{if(current===version)$('reloadSpecial').disabled=false}
  }
  function valid(){
    field('date').min=today();
    field('ml').setCustomValidity(field('ml').value.trim()?'':'Enter a Malayalam name.');
    return form.reportValidity();
  }
  field('ml').oninput=()=>field('ml').setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    if(!valid())return;
    preview=read();
    $('specialPreview').replaceChildren(...['ml','en'].map(lang=>{
      const ml=lang==='ml',card=element('div');
      card.lang=lang;card.className='textCard';
      const badge=element('span',ml?'വിശേഷാൽ പൂജ':'Special pooja');
      badge.className='special-badge';
      card.append(element('small',ml?'മലയാളം':'English'),badge,
        element('strong',ml?preview.ml:preview.en||preview.ml),element('p',when(preview,lang)));
      if(preview.sponsor)card.append(element('p',(ml?'വഴിപാട് നടത്തുന്നവർ · ':'Sponsored by ')+preview.sponsor));
      const note=ml?preview.noteMl||preview.note:preview.note||preview.noteMl;
      if(note)card.append(element('p',note));
      return card;
    }));
    showPreview(true);
  };
  async function save(published){
    if(saving||editor.hidden||(published&&!preview))return;
    const unpublish=!published&&record?.published;
    if(unpublish&&!window.confirm('Hide this pooja from both pages and keep the published details as a draft? Unsaved field edits will be discarded.'))return;
    if(!published&&!unpublish&&!valid())return;
    const values=published?preview:unpublish?record:read();
    const data={...values,published,id:record?.id,version:record?.version};
    const current=version;
    saving=true;error.textContent='Saving…';
    const controls=[...form.elements,$('publishSpecial'),$('backSpecial'),$('logout')];
    controls.forEach(node=>node.disabled=true);
    try{
      await api('admin/special',JSON.stringify(data));
      if(current!==version)return;
      const message=published?'Published on the homepage and calendar. Allow up to two minutes for both pages to refresh.':
        unpublish?'Unpublished and saved as a draft. Allow up to two minutes for both pages to refresh.':'Draft saved. Only the temple admin can see it.';
      window.scrollTo(0,0);
      load(message);
    }catch(err){
      if(current===version){error.textContent=err.message;error.scrollIntoView({block:'center'})}
    }finally{
      saving=false;controls.forEach(node=>node.disabled=false);
    }
  }
  $('addSpecial').onclick=()=>edit(null);
  $('cancelSpecial').onclick=()=>{if(mayLeave()){reset();$('addSpecial').focus()}};
  $('reloadSpecial').onclick=()=>load();
  $('draftSpecial').onclick=()=>save(false);
  $('publishSpecial').onclick=()=>save(true);
  $('backSpecial').onclick=()=>{preview=null;showPreview(false)};
  return {clear,load,mayLeave};
}
