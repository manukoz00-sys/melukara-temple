// Read only. Never sign in or print page contents, media, names, or credentials.
import {setTimeout as delay} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import {endpoint as gallery} from '../site/media.js';
const site='https://www.ammesharanam.online';
const calendar='https://br-billowing-meadow-bizla245-poojas.compute.c-5.ap-southeast-1.aws.neon.tech/';
const check=(ok,reason)=>{if(!ok)throw new Error(reason)};

export async function monitor({full=true,request=fetch,pause=delay}={}){
  const failures=[];
  async function probe(name,task){
    for(let attempt=1;attempt<=2;attempt++){
      try{
        await task();
        console.log(name+' OK');
        return;
      }catch(error){
        if(attempt===1){await pause(15000);continue}
        failures.push(name);
        console.error(name+' failed twice. '+(error.cause?.code||error.message));
      }
    }
  }
  async function get(url){
    const response=await request(url,{signal:AbortSignal.timeout(25000),headers:{Origin:site}});
    check(response.status===200,'HTTP '+response.status);
    if(response.url)check(new URL(response.url).origin===new URL(url).origin,'Unexpected redirect');
    return response;
  }
  const pages=[
    ['Home','/', ['id="next-two"','id="gallery"','ഭദ്രകാളി']],
    ['Calendar page','/calendar/',['id="calendar-list"','പൂജാ കലണ്ടർ']],
    ['Devi Stotrangal','/stotras/',['id="hymn-list"','ദേവീ സ്തോത്രങ്ങൾ']],
    ['Feedback page','/feedback/',['id="feedback-form"','id="feedback-link"','id="anonymous-note"']],
    ['Feedback script','/feedback.js',['mountFeedback','submission']],
    ['Inbox script','/admin/inbox.js',['createInbox','admin/feedback']],
    ['Site labels','/labels.js',['labels','blocks']],
    ['Admin sign-in','/admin/',['id="login"','Set up access','id="showSpecial"','id="showCalendar"','id="showStotras"','id="showInbox"']],
    ['Trash controls','/admin/trash.js',['trashButtons','changeTrash']],
    ['Special pooja editor','/admin/special.js',['createSpecial','admin/special','admin/calendar']],
    ['Site script','/site.js',['mountCalendar','mountGallery']],
    ['Admin script','/admin/admin.js',['admin/items','setup']],
    ['Content editor','/admin/content.js',['admin/content','createEditor']],
    ['Public text script','/text.js',['mountText','applyText']],
    ['Gallery script','/gallery.js',['mountGallery']],
    ['Calendar script','/events.js',[calendar,'mountCalendar','special-badge','event-year']],
    ['Gallery configuration','/media.js',[gallery]],
  ];
  const tasks=pages.map(([name,path,markers])=>probe(name,async()=>{
    const body=await (await get(site+path)).text();
    check(markers.every(m=>body.includes(m)),'Missing expected site content');
  }));
  if(full){
    async function read(url){
      const res=await get(url);
      check([site,'*'].includes(res.headers.get('access-control-allow-origin')),'Browser access blocked');
      return res.json();
    }
    tasks.push(probe('Pooja feed',async()=>{
      const rows=await read(calendar);
      check(Array.isArray(rows)&&rows.every(r=>/^\d{4}-\d{2}-\d{2}$/.test(r?.date)&&r.ml?.trim()&&typeof r.special==='boolean'),'Invalid calendar response');
      check(rows.length,'No upcoming dates. Check the published calendar.');
    }),probe('Website text',async()=>{
      const data=await read(gallery+'content/poojas');
      check(data&&typeof data==='object'&&!Array.isArray(data)&&
        Object.entries(data).every(([key,rows])=>['offerings','poojas','annual','sponsors','menu','worship','months','details','visibility','notices','display','metadata','feedbackwords'].includes(key)&&Array.isArray(rows)),
        'Unexpected public text response');
    }),probe('Gallery feed',async()=>{
      const {items}=await read(gallery);
      check(Array.isArray(items)&&items.every(i=>i?.published===true&&i.id&&(i.ml||i.en)),'Unexpected gallery response');
      check(items.length,'No published items. Check visibility.');
    }));
  }
  await Promise.all(tasks);
  return failures;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const failed=await monitor({full:!process.argv.includes('--pages-only')});
  if(failed.length){
    console.error('See ops/RECOVERY.md for next steps.');
    process.exitCode=1;
  }
}
