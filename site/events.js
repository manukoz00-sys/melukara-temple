// Regular and special poojas share the same read-only public feed.
const feed='https://br-billowing-meadow-bizla245-poojas.compute.c-5.ap-southeast-1.aws.neon.tech/';
const keralaDay=()=>new Date(Date.now()+330*60000).toISOString().slice(0,10);
export function upcoming(rows,today,lang,sponsors=[]) {
  const days=new Map();
  // Match the individual Masapooja, never the whole date or a coincident festival.
  const byPooja=new Map(sponsors.map(([,month,name])=>[month+' മാസപൂജ',name]));
  if(!Array.isArray(rows))throw new Error('Invalid calendar');
  for(const row of rows){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(row.date)||typeof row.ml!=='string')throw new Error('Invalid notice');
    if(row.date<today)continue;
    const title=lang==='ml'?row.ml:row.en||row.ml;
    const note=lang==='ml'?row.noteMl||row.note:row.note||row.noteMl;
    if(!days.has(row.date))days.set(row.date,[]);
    const special=row.special===true;
    const sponsor=row.sponsor??(special?undefined:byPooja.get(row.ml.trim().replace(/\s+/g,' ').normalize()));
    days.get(row.date).push({title,note,time:row.time,sponsor,special});
  }
  return [...days].sort(([a],[b])=>a.localeCompare(b));
}

// Keep later specials in view without repeating entries already inside the date window.
export function visibleDays(days,full,expanded,count){
  const limit=full&&expanded?days.length:Number(count)||(full?4:2);
  return days.flatMap(([date,entries],index)=>{
    if(index<limit)return [[date,entries]];
    const specials=entries.filter(entry=>entry.special);
    if(!specials.length)return [];
    return [[date,full?entries:specials]];
  });
}

export function mountCalendar(list) {
  const lang=document.documentElement.lang;
  const ml=lang==='ml';
  const full=list.id==='calendar-list';
  let sponsors=JSON.parse(list.dataset?.sponsors || '[]');
  const more=document.querySelector('#all-dates');
  const status=list.nextElementSibling;
  status.hidden=false;
  const locale=ml?'ml-IN':'en-IN';
  const month=new Intl.DateTimeFormat(locale,{month:ml?'long':'short',timeZone:'Asia/Kolkata'});
  const week=new Intl.DateTimeFormat(locale,{weekday:'long',timeZone:'Asia/Kolkata'});
  const clock=new Intl.DateTimeFormat(locale,{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'});
  let expanded=false, loading=false, lastGood=0, rows=[], displayed='';
  function element(tag,text){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    return el;
  }
  function draw(){
    const days=upcoming(rows,keralaDay(),lang,sponsors);
    const visible=visibleDays(days,full,expanded,list.dataset?.limit);
    const signature=JSON.stringify(visible);
    if(displayed!==signature){
      list.replaceChildren(...visible.map(([date,entries],index)=>{
        const d=new Date(date+'T12:00:00+05:30');
        const item=element('li'), time=element('time'), body=element('div');
        const year=date.slice(0,4);
        if(full&&index>0&&year!==visible[index-1][0].slice(0,4)){
          const divider=element('h2',year);
          divider.className='calendar-year';
          item.className='new-year';
          item.append(divider);
        }
        time.dateTime=date;
        const yearLabel=element('span',year);
        yearLabel.className='event-year';
        time.append(element('b',date.slice(-2)),element('span',month.format(d)),yearLabel);
        for(const entry of entries){
          if(entry.special){
            const badge=element('span',list.dataset.badge??(ml?'വിശേഷാൽ പൂജ':'Special pooja'));
            badge.className='special-badge';
            body.append(badge);
          }
          body.append(element('strong',entry.title));
          if(entry.time)body.append(element('small',clock.format(new Date(date+'T'+entry.time+':00+05:30'))+' IST'));
          if(entry.sponsor){
            const sponsor=element('p'), name=element('span',entry.sponsor);
            sponsor.className='sponsor';
            name.lang=/[ഀ-ൿ]/.test(entry.sponsor)?'ml':'en';
            sponsor.append(element('span',list.dataset.sponsorLabel??(ml?'വഴിപാട് നടത്തുന്നവർ':'Sponsored by')),name);
            body.append(sponsor);
          }
          if((full||entry.special) && entry.note)body.append(element('p',entry.note));
        }
        body.append(element('small',week.format(d)));
        item.append(time,body);
        return item;
      }));
      displayed=signature;
    }
    list.hidden=!days.length;
    status.hidden=!!days.length;
    status.textContent=status.dataset.empty;
    if(more){
      more.hidden=visibleDays(days,true,false,list.dataset?.limit).length===days.length;
      more.setAttribute('aria-expanded',String(expanded));
      more.querySelector('span').textContent=expanded?more.dataset.less:more.dataset.more;
    }
  }
  list.addEventListener?.('sponsorschange',()=>{
    sponsors=JSON.parse(list.dataset.sponsors);
    displayed='';
    if(lastGood&&!list.hidden)draw();
    else if(status.dataset.failed)status.textContent=status.dataset.error;
    else if(lastGood)status.textContent=status.dataset.empty;
    else if(status.dataset.loading)status.textContent=status.dataset.loading;
  });
  more?.addEventListener('click',()=>{
    expanded=!expanded;
    draw();
    if(!expanded)more.scrollIntoView({block:'nearest'});
  });
  async function refresh(){
    if(document.hidden || loading)return;
    loading=true;
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),18000);
    try{
      const response=await fetch(feed,{signal:abort.signal,credentials:'omit'});
      if(!response.ok)throw new Error('Calendar unavailable');
      const next=await response.json();
      upcoming(next,keralaDay(),lang);
      delete status.dataset.failed;
      rows=next;
      draw();
      lastGood=Date.now();
    }catch{
      if(lastGood && Date.now()-lastGood<180000)draw();
      else{
        list.hidden=true;
        if(more)more.hidden=true;
        status.hidden=false;
        status.dataset.failed='1';
        status.textContent=status.dataset.error;
      }
    }finally{
      clearTimeout(timer);
      loading=false;
    }
  }
  refresh();
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  setInterval(refresh,60000);
}
