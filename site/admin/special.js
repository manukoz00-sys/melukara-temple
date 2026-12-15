import {element} from '../media.js';
import {trashButtons,changeTrash} from './trash.js';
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
  const monthChoice=$('monthlyChoice'),search=$('findPooja'),view=$('poojaView');
  let calendar=false,months=[],rows=[];
  const path=()=>calendar?'admin/calendar':'admin/special';
  const monthly=value=>months.find(m=>m.ml===value?.trim().replace(/\s+/g,' ').normalize());
  const hide=$('hideSponsor');
  const read=()=>({...Object.fromEntries(keys.map(k=>[k,field(k).value.trim()])),hideSponsor:hide.checked});
  const sponsorOf=item=>item.hideSponsor||item.sponsor===''?'':item.sponsor||monthly(item.ml)?.sponsor;
  function sponsorHint(){
    const month=monthly(field('ml').value);
    $('hideSponsorRow').hidden=!month;
    if(!month)hide.checked=false;
    field('sponsor').disabled=hide.checked;
    field('sponsor').placeholder=month?.sponsor||'Name or names';
    $('sponsorHint').textContent=month?'Leave blank to use the monthly list. A name here applies to this date only.':'Only enter names approved for public display.';
  }
  hide.onchange=sponsorHint;
  const dirty=()=>!editor.hidden&&JSON.stringify(read())!==initial;
  const mayLeave=()=>!saving&&(!dirty()||window.confirm('Discard unsaved changes to this pooja?'));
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
    rows=[];months=[];search.value='';monthChoice.replaceChildren();
    $('monthlyHelp').textContent=$('dateChange').textContent='';
  }
  function showPreview(on){
    form.hidden=on;$('specialReview').hidden=!on;
    error.textContent='';
    $('specialTitle').textContent=(on?'Preview ':record?'Edit ':'Add ')+(calendar?'pooja':'special pooja');
    $('specialTitle').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function syncMonth(){
    const month=monthly(monthChoice.value);
    field('ml').readOnly=!!month;
    sponsorHint();
    $('monthlyHelp').textContent=month?'Monthly sponsor · '+(month.sponsor||'Unassigned'):
      'Choose a month for Masapooja, or keep Regular pooja for a festival or other event.';
  }
  monthChoice.onchange=()=>{
    const month=monthly(monthChoice.value);
    if(month){
      field('ml').value=month.ml;
      field('en').value=month.en;
    }else if(monthly(field('ml').value)){
      field('ml').value=field('en').value='';
    }
    field('ml').setCustomValidity('');
    syncMonth();
  };
  function edit(item){
    record=item;
    $('deletePooja').hidden=!item;
    field('date').min=today();
    for(const key of keys)field(key).value=item?.[key]||'';
    hide.checked=item?.sponsor==='';
    monthChoice.value=monthly(item?.ml)?.ml||'';
    syncMonth();
    initial=JSON.stringify(read());
    $('draftSpecial').textContent=item?.published?'Unpublish':'Save draft';
    $('publishSpecial').textContent=item?.published?'Publish changes':calendar?'Publish pooja':'Publish special pooja';
    list.hidden=true;editor.hidden=false;showPreview(false);
  }
  async function trash(item,action,title){
    if(saving)return;
    const current=version;
    saving=view.disabled=$('addSpecial').disabled=$('reloadSpecial').disabled=true;
    items.inert=editor.inert=true;
    try{
      const message=await changeTrash(api,path(),item,action,title);
      if(message&&current===version){
        const next=action==='restore'?(item.date<today()?'past':'upcoming'):view.value;
        await load(message,calendar,next);
        status.scrollIntoView({block:'nearest'});
      }
    }catch(err){
      if(current===version){const notice=editor.hidden?status:error;notice.textContent=err.message;notice.scrollIntoView({block:'nearest'})}
    }finally{
      saving=false;items.inert=editor.inert=false;
      if(current===version)view.disabled=$('addSpecial').disabled=$('reloadSpecial').disabled=false;
    }
  }
  function render(item){
    const card=element('div'),top=element('div'),info=element('div');
    card.className='textCard';top.className='titlebar';
    const heading=element('h2',item.ml);heading.lang='ml';
    const state=element('div'),badge=element('span',item.published?'Published':'Draft');
    state.className='state';
    if(view.value==='trash')badge.textContent='In Trash';
    else if(view.value==='past'&&item.published)badge.textContent='Past';
    if(!item.published)badge.className='hidden';
    state.append(badge);info.append(state,heading);
    if(item.en)info.append(element('p',item.en));
    info.append(element('strong',when(item)));
    const sponsor=sponsorOf(item);
    if(sponsor)info.append(element('p','Sponsored by '+sponsor));
    const button=element('button','Edit');button.className='btn reload';
    button.setAttribute('aria-label','Edit '+item.ml+' · '+when(item));
    button.onclick=()=>edit(item);
    const title=item.ml+' · '+when(item);
    const actions=trashButtons(view.value==='trash',title,action=>trash(item,action,title));
    if(view.value!=='trash')actions.prepend(button);
    top.append(info,actions);card.append(top);return card;
  }
  function renderList(message=''){
    const query=search.value.trim().toLowerCase().normalize();
    const filtered=rows.filter(item=>[item.date,when(item),item.ml,item.en,sponsorOf(item)].join(' ').toLowerCase().normalize().includes(query));
    let year='';
    items.replaceChildren();
    for(const item of filtered){
      if(calendar&&year!==item.date.slice(0,4)){
        year=item.date.slice(0,4);
        const heading=element('h2',year);heading.className='scheduleYear';items.append(heading);
      }
      items.append(render(item));
    }
    status.textContent=message||(filtered.length?'':query?'No matching poojas. Clear the search to see all dates.':
      view.value==='trash'?'Trash is empty.':view.value==='past'?'No past poojas.':
      calendar?'No upcoming regular poojas.':'No upcoming special poojas. Choose “Add special pooja” to announce one.');
  }
  search.oninput=()=>renderList();
  async function load(message='',regular=calendar,scope='upcoming'){
    clear();
    calendar=regular;
    view.value=scope;
    const current=version;
    $('scheduleLabel').textContent=calendar?'പൂജാ കലണ്ടർ':'വിശേഷാൽ പൂജകൾ';
    $('scheduleHeading').textContent=calendar?'Calendar':'Special poojas';
    $('addSpecial').textContent=calendar?'＋ Add pooja':'＋ Add special pooja';
    $('scheduleHelp').textContent=calendar?
      'Edit a monthly or regular pooja to change its date. Check the year before publishing. Change how many dates appear under Website content → Slideshow & calendar options.':
      'Published announcements appear on the homepage and calendar through the end of the pooja date in Kerala.';
    $('calendarFilter').hidden=$('monthlyOptions').hidden=!calendar;

    $('reloadSpecial').disabled=$('addSpecial').disabled=search.disabled=true;
    status.textContent=message||'Loading poojas…';
    try{
      const result=await api(path()+(scope==='upcoming'?'':'/'+scope));
      if(current!==version)return;
      rows=calendar?result.rows:result;
      months=calendar?result.months:[];
      monthChoice.replaceChildren(new Option('Regular pooja or festival',''),
        ...months.map(m=>new Option(m.ml+' · '+m.en,m.ml)));
      renderList(message);
      $('addSpecial').disabled=search.disabled=false;
    }catch(err){
      if(current===version)status.textContent=message+' '+err.message+' Use Refresh list to try again.';
    }finally{if(current===version)view.disabled=$('reloadSpecial').disabled=false}
  }
  function valid(){
    field('date').min=today();
    field('ml').setCustomValidity(field('ml').value.trim()?'':'Enter a Malayalam name.');
    return form.reportValidity();
  }
  field('ml').oninput=()=>{field('ml').setCustomValidity('');sponsorHint()};
  form.onsubmit=e=>{
    e.preventDefault();
    if(!valid())return;
    preview=read();
    const displaySponsor=sponsorOf({...preview,sponsor:preview.sponsor||null});
    $('dateChange').hidden=!record||when(record)===when(preview);
    $('dateChange').textContent=record?'Change from '+when(record)+' to '+when(preview):'';
    $('specialPreview').replaceChildren(...['ml','en'].map(lang=>{
      const ml=lang==='ml',card=element('div');
      card.lang=lang;card.className='textCard';
      const badge=element('span',ml?'വിശേഷാൽ പൂജ':'Special pooja');
      badge.className='special-badge';
      if(calendar)badge.hidden=true;
      card.append(element('small',ml?'മലയാളം':'English'),badge,
        element('strong',ml?preview.ml:preview.en||preview.ml),element('p',when(preview,lang)));
      if(displaySponsor)card.append(element('p',(ml?'വഴിപാട് നടത്തുന്നവർ · ':'Sponsored by ')+displaySponsor));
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
    const data={...values,hideSponsor:unpublish?record.sponsor==='':values.hideSponsor,published,id:record?.id,version:record?.version};
    const current=version;
    saving=true;error.textContent='Saving…';
    const controls=[...form.elements,$('publishSpecial'),$('backSpecial'),$('logout')];
    controls.forEach(node=>node.disabled=true);
    try{
      await api(path(),JSON.stringify(data));
      if(current!==version)return;
      const message=published?(calendar?'Published on the calendar. Upcoming dates appear on the homepage. Allow up to two minutes to refresh.':
        'Published on the homepage and calendar. Allow up to two minutes for both pages to refresh.'):
        unpublish?'Unpublished and saved as a draft. Allow up to two minutes for both pages to refresh.':'Draft saved. Only the temple admin can see it.';
      window.scrollTo(0,0);
      load(message);
    }catch(err){
      if(current===version){error.textContent=err.message;error.scrollIntoView({block:'center'})}
    }finally{
      saving=false;controls.forEach(node=>node.disabled=false);
    }
  }
  $('deletePooja').onclick=()=>{
    if(record&&mayLeave())trash(record,'delete',record.ml+' · '+when(record));
  };
  $('addSpecial').onclick=()=>edit(null);
  $('cancelSpecial').onclick=()=>{if(mayLeave()){reset();$('addSpecial').focus()}};
  view.onchange=$('reloadSpecial').onclick=()=>load('',calendar,view.value);
  $('draftSpecial').onclick=()=>save(false);
  $('publishSpecial').onclick=()=>save(true);
  $('backSpecial').onclick=()=>{preview=null;showPreview(false)};
  return {clear,load,mayLeave};
}
