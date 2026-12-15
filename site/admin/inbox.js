import {element} from '../media.js';
import {trashButtons} from './trash.js';
const $=id=>document.getElementById(id);

export const compose=item=>'Temple feedback · '+item.day+'\n\n'+item.message;
export function createInbox(api){
  const list=$('inbox-items'),view=$('inbox-view'),status=$('inbox-status');
  const prev=$('inbox-prev'),next=$('inbox-next'),reload=$('inbox-reload');
  let page=0,revision=0;
  function clear(){
    revision++;list.replaceChildren();status.textContent='';
    prev.hidden=next.hidden=true;
    page=0;view.value='inbox';
  }
  function busy(state){
    list.inert=prev.disabled=next.disabled=reload.disabled=view.disabled=state;
  }
  async function change(item,action){
    const prompt={delete:'Move this feedback to Trash?',restore:'Restore this feedback to your inbox?',
      purge:'Permanently delete this feedback, including any contact details? This cannot be undone.'};
    if(!window.confirm(prompt[action]))return;
    const current=revision;
    busy(true);
    try{
      await api('admin/feedback/trash',JSON.stringify({id:item.id,version:item.version,action}));
      if(current===revision)await load();
    }catch(error){if(current===revision)status.textContent=error.message}
    finally{if(current===revision)busy(false)}
  }
  function card(item,recipient,trash){
    const article=element('article'),top=element('div'),tools=element('div');
    article.className='textCard';top.className='titlebar';tools.className='trashTools';
    const sender=item.anonymous?'Anonymous':item.name||'Phone provided';
    top.append(element('strong',sender),element('small',item.day+' · IST'));
    article.append(top);
    if(!item.anonymous&&item.phone)article.append(element('p',item.phone));
    const message=element('p',item.message);
    message.dir='auto';message.className='inbox-message';
    article.append(message);
    if(!trash&&recipient){
      const forward=element('button','Forward to my WhatsApp');
      forward.className='btn dark';
      forward.onclick=()=>{
        const text=compose(item);
        if(!window.confirm('Open WhatsApp with this message for your number ending in '+recipient.slice(-4)+
            '? Name and phone fields are excluded. Check the message itself for personal information before proceeding.\n\n'+text))return;
        window.open('https://wa.me/'+recipient+'?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');
      };
      tools.append(forward);
    }
    tools.append(trashButtons(trash,sender+' · '+item.day,action=>change(item,action)));
    article.append(tools);return article;
  }
  async function load(){
    const current=++revision,trash=view.value==='trash';
    busy(true);list.replaceChildren();
    status.textContent='Loading feedback…';
    try{
      const data=await api('admin/feedback?view='+view.value+'&page='+page);
      if(current!==revision)return;
      if(!data.items.length&&page){page--;return load()}
      list.replaceChildren(...data.items.map(item=>card(item,data.recipient,trash)));
      prev.hidden=!page;next.hidden=!data.more;
      status.textContent=!data.items.length?(trash?'Trash is empty.':'No feedback yet.'):
        'Page '+(page+1)+(trash||data.recipient?'':' · WhatsApp forwarding is not configured.');
    }catch(error){if(current===revision)status.textContent=error.message}
    finally{if(current===revision)busy(false)}
  }
  prev.onclick=()=>{if(page){page--;load()}};
  next.onclick=()=>{page++;load()};
  view.onchange=()=>{page=0;load()};
  reload.onclick=load;
  return {load,clear};
}
