import {element} from '../media.js';

const labels={delete:'Delete',restore:'Restore',purge:'Delete permanently'};

export function trashButtons(trashed,title,run){
  const tools=element('div');
  tools.className='trashTools';
  for(const action of trashed?['restore','purge']:['delete']){
    const button=element('button',labels[action]);
    button.type='button';
    button.className=action==='restore'?'btn reload':'btn danger';
    button.setAttribute('aria-label',labels[action]+' · '+title);
    button.onclick=()=>run(action);
    tools.append(button);
  }
  return tools;
}

export async function changeTrash(api,path,item,action,title){
  const gallery=path==='admin/items';
  const note=action==='purge'?
    'This permanently removes this entry'+(gallery&&item.bytes?' and its uploaded file':'')+'. This cannot be undone.':
    action==='restore'?'It will stay private until you publish it again.':
    'This removes the entry from the website. You can restore it from Trash.';
  if(!window.confirm(labels[action]+' “'+title+'”?\n\n'+note))return '';
  await api(path+'/trash',JSON.stringify({id:item.id,version:item.version,action}));
  if(action==='restore')return gallery?'Restored to Hidden. Publish it when ready.':'Restored as a draft. Edit the entry to publish it again.';
  if(action==='purge')return 'Entry permanently deleted.';
  return 'Moved to Trash. '+(gallery?'Refresh the public gallery to see the change.':'Allow up to two minutes for the public calendar to refresh.');
}
