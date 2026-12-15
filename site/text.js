import {endpoint,element} from './media.js';

// Only text nodes and the preconfigured temple WhatsApp link can change here.
export function applyText(data){
  const lang=document.documentElement.lang==='ml'?0:1;
  const find=selector=>document.querySelector(selector);
  const all=selector=>[...document.querySelectorAll(selector)];
  for(const node of all('[data-copy]')){
    const [key,i]=node.dataset.copy.split('-');
    if(data[key]?.[i])node.textContent=data[key][i][lang];
  }
  if(data.offerings){
    const list=find('.rates'),example=list.querySelector('li');
    list.replaceChildren(...data.offerings.map(row=>{
      const li=example.cloneNode(true),a=li.querySelector('a'),name=row[lang];
      li.querySelector('span').textContent=name;
      a.setAttribute('aria-label',lang?'Enquire for price of '+name+' on WhatsApp':name+' നിരക്ക് വാട്സ്ആപ്പിൽ ചോദിക്കുക');
      const message=lang?'Namaskaram, could you share the price for '+name+' at Puthuppallil Temple?':'നമസ്കാരം, '+name+' എന്ന വഴിപാടിന്റെ നിരക്ക് അറിയാമോ?';
      a.href=list.dataset.whatsapp+'?text='+encodeURIComponent(message);
      return li;
    }));
  }
  if(data.annual){
    find('.worship tbody').replaceChildren(...data.annual.map(row=>{
      const tr=element('tr'),th=element('th',row[lang]);th.scope='row';
      tr.append(th,element('td',row[lang+2]));return tr;
    }));
  }
  if(data.sponsors){
    all('#sponsors tbody td').forEach((td,i)=>td.textContent=data.sponsors[i][0]);
    const list=find('#calendar-list');
    if(list){
      const months=JSON.parse(list.dataset.sponsors);
      months.forEach((month,i)=>month[2]=data.sponsors[i][0]);
      list.dataset.sponsors=JSON.stringify(months);
      list.dispatchEvent(new Event('sponsorschange'));
    }
  }
  if(data.history){
    const paragraphs=row=>row[lang+2].split(/\n\s*\n/).map(text=>element('p',text));
    find('.story h2').textContent=data.history[0][lang];
    find('.story-intro').replaceChildren(...paragraphs(data.history[0]));
    all('.story-part').forEach(node=>node.remove());
    const chant=find('.story .chant');
    for(const row of data.history.slice(1)){
      const part=element('section');part.className='story-part';
      part.append(element('h3',row[lang]),...paragraphs(row));chant.before(part);
    }
  }
  if(data.milestones){
    find('.timeline ol').replaceChildren(...data.milestones.map(row=>{
      const li=element('li');li.append(element('strong',row[lang]),element('p',row[lang+2]));return li;
    }));
  }
  if(data.prayer){
    all('.verse p span').forEach((span,i)=>span.textContent=data.prayer[i][0]);
    find('.chant').textContent=data.prayer.at(-1)[0];
  }
  if(data.patrons){
    all('.patrons>div').forEach((group,i)=>{
      const names=data.patrons[i][0].split('\n').map(s=>s.trim()).filter(Boolean);
      group.replaceChildren(group.querySelector('dt'),...names.map(name=>Object.assign(element('dd',name),{lang:'ml'})));
    });
  }
  if(data.officers){
    find('.officer-list').replaceChildren(...data.officers.map(row=>{
      const div=element('div');div.append(element('dt',row[lang]),Object.assign(element('dd',row[2]),{lang:'ml'}));return div;
    }));
  }
  if(data.members)find('.members').replaceChildren(...data.members.map(([name])=>element('li',name)));
}

export function mountText(){
  const page=document.body.dataset.page;
  if(!page)return;
  let last='',loading=false;
  async function update(){
    if(loading||document.hidden)return;
    loading=true;
    try{
      const res=await fetch(endpoint+'content/'+page,{credentials:'omit',signal:AbortSignal.timeout(15000)});
      if(!res.ok)return;
      const data=await res.json(),signature=JSON.stringify(data);
      if(signature!==last){applyText(data);last=signature}
    }catch{
      // Keep the rendered site readable while the service is offline.
    }finally{loading=false}
  }
  update();
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pageshow',e=>{if(e.persisted)update()});
}
