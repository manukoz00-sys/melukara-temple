import {endpoint,element} from './media.js';
import {labels,blocks} from './labels.js';
const templates=new WeakMap();
const all=selector=>[...document.querySelectorAll(selector)];
const find=selector=>document.querySelector(selector);
function setText(node,value){
  // Preserve child icons, links and named subheadings.
  const text=[...node.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  if(text)text.textContent=value;
  else node.prepend(document.createTextNode(value));
}
function settings(data,lang){
  if(data.metadata){
    const row=data.metadata[document.body.dataset.pageIndex];
    document.title=row[lang];
    find('[property="og:title"]').content=row[lang];
    for(const node of all('meta[name="description"],[property="og:description"]'))node.content=row[lang+2];
  }
  if(data.display){
    const scene=find('.sanctum'),list=find('.events');
    if(scene){
      scene.dataset.seconds=data.display[0][0];
      scene.dispatchEvent(new Event('timing'));
    }
    if(list)list.dataset.limit=data.display[list.id==='calendar-list'?2:1][0];
  }
  for(const [id,[,,bindings]] of Object.entries(labels)){
    if(!data[id])continue;
    bindings.forEach((binding,i)=>{
      const [,,,selector,attr]=binding;
      const value=data[id][i]?.[lang];
      for(const node of all(selector)){
        if(id==='menu')node.classList.toggle('menu-off',!value);
        if(!value)continue;
        if(attr)node.setAttribute(attr,value);
        else setText(node,value);
      }
    });
  }
  if(data.payment&&find('#upi')){
    find('#upi').textContent=data.payment[0][0];
    find('.upi').hidden=false;
  }
  const copy=find('#copy');
  if(copy)copy.dataset.label=copy.querySelector('span').textContent;
  const motion=find('.motion');
  if(motion)motion.setAttribute('aria-label',motion.classList.contains('playing')?motion.dataset.stop:motion.dataset.start);
  if(data.details){
    const [phone,whatsapp,maps,lat,lng,station,airport]=data.details.map(row=>row[0]);
    for(const a of all('a[href^="tel:"]')){
      a.href='tel:+91'+phone;setText(a,phone);
    }
    const wa='https://wa.me/91'+whatsapp;
    for(const a of all('a[href^="https://wa.me/"]'))a.href=wa;
    if(find('.rates'))find('.rates').dataset.whatsapp=wa;
    if(find('.map')){
      const pin=lat+','+lng;
      find('.map .btn').href=maps;
      find('.map .text-link').href='https://earth.google.com/web/search/'+pin;
      const satellite='https://www.google.com/maps?q='+pin+'&t=k&z=17&output=embed';
      if(find('.map iframe').src!==satellite)find('.map iframe').src=satellite;
      all('[data-route]').forEach((link,i)=>{
        const origin=[null,null,station,airport][i];
        link.href='https://www.google.com/maps/dir/?api=1&destination='+pin+'&travelmode='+(i===1?'walking':'driving')+
          (origin?'&origin='+encodeURIComponent(origin):'');
      });
    }
  }
  const rates=find('.rates');
  if(rates){
    const chat=find('.offering-intro a');
    setText(chat,(chat.dataset.label||'WhatsApp')+' · '+rates.dataset.whatsapp.slice(-10));
    for(const row of rates.children){
      const name=row.querySelector('span').textContent;
      const message=rates.dataset.message||labels.worship[2][9][lang+1];
      const description=rates.dataset.enquiry||labels.worship[2][10][lang+1];
      const a=row.querySelector('a');
      a.href=rates.dataset.whatsapp+'?text='+encodeURIComponent(message.replaceAll('{name}',()=>name));
      a.setAttribute('aria-label',description.replaceAll('{name}',()=>name));
    }
  }
  if(data.months)all('#sponsors tbody th').forEach((th,i)=>th.textContent=data.months[i][lang]);
  if(data.visibility){
    for(const node of all('.option-off'))node.classList.remove('option-off');
    blocks.forEach(([,selector],i)=>{
      if(data.visibility[i][0]==='Hide')for(const node of all(selector))node.classList.add('option-off');
    });
    document.body.classList.toggle('no-sponsors',data.visibility.at(-1)[0]==='Hide');
  }
  find('.events')?.dispatchEvent(new Event('sponsorschange'));
  find('#gallery')?.dispatchEvent(new Event('wording'));
}

export function applyText(data){
  const lang=document.documentElement.lang==='ml'?0:1;
  if(data.stotras){
    const list=find('#hymn-list');
    find('#hymn-empty').hidden=!!data.stotras.length;
    list.replaceChildren(...data.stotras.map(row=>{
      const hymn=element('article'),heading=element('h2',row[lang]||row[0]),verses=element('p',row[lang+2]||row[2]);
      heading.lang=lang&&row[1]?'en':'ml';verses.lang=lang&&row[3]?'en':'ml';
      hymn.append(heading,verses);return hymn;
    }));
  }
  function sponsored(name){
    const note=element('small'),caption=data.notices?.[0][lang]||labels.notices[2][0][lang+1];
    note.className='listing-sponsor';note.append(element('b',caption),element('span',name));return note;
  }
  for(const node of all('[data-copy]')){
    const [key,i]=node.dataset.copy.split('-');
    const row=data[key]?.[i];
    if(!row)continue;
    node.textContent=row[lang]||'';
    node.hidden=!row.length;
    const direction=node.closest('.travel a');
    if(direction)direction.hidden=node.hidden;
  }
  if(data.offerings){
    const list=find('.rates'),example=templates.get(list)||list.querySelector('li');
    templates.set(list,example);
    list.hidden=find('.offering-intro').hidden=!data.offerings.length;
    list.replaceChildren(...data.offerings.map(row=>{
      const li=example.cloneNode(true),name=li.querySelector('span');
      name.textContent=row[lang];
      if(row[2]){const container=element('div');name.replaceWith(container);container.append(name,sponsored(row[2]))}
      return li;
    }));
  }
  if(data.annual){
    find('.worship tbody').closest('div').hidden=!data.annual.length;
    find('.worship tbody').replaceChildren(...data.annual.map(row=>{
      const tr=element('tr'),th=element('th',row[lang]);th.scope='row';
      if(row[4])th.append(sponsored(row[4]));
      tr.append(th,element('td',row[lang+2]));return tr;
    }));
  }
  if(data.sponsors){
    all('#sponsors tbody td').forEach((td,i)=>{
      td.textContent=data.sponsors[i][0]||'';
      td.parentElement.hidden=!td.textContent;
    });
    for(const node of all('#sponsors,.monthly a[href="#sponsors"]'))node.hidden=!data.sponsors.some(row=>row.length);
    const list=find('.events');
    if(list){
      const months=JSON.parse(list.dataset.sponsors);
      months.forEach((month,i)=>month[2]=data.sponsors[i][0]||'');
      list.dataset.sponsors=JSON.stringify(months);
    }
  }
  if(data.history){
    const paragraphs=row=>row[lang+2].split(/\n\s*\n/).map(text=>element('p',text));
    const first=data.history[0];
    find('.story h2').textContent=first?.[lang]||'';
    find('.story h2').hidden=find('.story .byname').hidden=find('.story .eyebrow').hidden=!first;
    find('.story-intro').replaceChildren(...(first?paragraphs(first):[]));
    all('.story-part').forEach(node=>node.remove());
    const chant=find('.story .chant');
    for(const row of data.history.slice(1)){
      const part=element('section');part.className='story-part';
      part.append(element('h3',row[lang]),...paragraphs(row));chant.before(part);
    }
  }
  if(data.milestones){
    find('.timeline').hidden=!data.milestones.length;
    find('.timeline ol').replaceChildren(...data.milestones.map(row=>{
      const li=element('li');li.append(element('strong',row[lang]),element('p',row[lang+2]));return li;
    }));
  }
  if(data.prayer){
    all('.verse p span').forEach((span,i)=>{
      span.textContent=data.prayer[i][0]||'';
      span.hidden=!span.textContent;
    });
    find('.verse').hidden=!data.prayer.slice(0,-1).some(row=>row.length);
    find('.chant').textContent=data.prayer.at(-1)[0]||'';
    find('.chant').hidden=!find('.chant').textContent;
  }
  if(data.patrons){
    all('.patrons>div').forEach((group,i)=>{
      const names=(data.patrons[i][0]||'').split('\n').map(s=>s.trim()).filter(Boolean);
      group.hidden=!names.length;
      group.replaceChildren(group.querySelector('dt'),...names.map(name=>Object.assign(element('dd',name),{lang:'ml'})));
    });
  }
  if(data.officers){
    find('.officer-list').parentElement.hidden=!data.officers.length;
    find('.officer-list').replaceChildren(...data.officers.map(row=>{
      const div=element('div');div.append(element('dt',row[lang]),Object.assign(element('dd',row[2]),{lang:'ml'}));return div;
    }));
  }
  if(data.members){
    find('.members').parentElement.hidden=!data.members.length;
    find('.members').replaceChildren(...data.members.map(([name])=>element('li',name)));
  }
  settings(data,lang);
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
