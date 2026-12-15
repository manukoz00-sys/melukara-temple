import {history,invocation,milestones,prayer} from '../site/history.ts';
import {pages,pageInfo} from '../site/pages.ts';
import {labels,blocks} from "../site/labels.js";
import {contact,offerings,annual,sponsors,officeBearers,patrons,committeeMembers} from '../site/content.ts';
import {copy} from '../site/wording.ts';

const ml=['Malayalam','ml',200],en=['English','en',200],person=['Name and house','ml',240];
const section=(id,title,page,fields,rows,options={})=>({id,title,page,fields,rows,...options});
const wording=(key,title,page=key)=>section(key,title,page,[['Malayalam','ml',1400],['English','en',1400]],
  copy[key].map(([,mal,eng])=>[mal,eng]),{labels:copy[key].map(([label])=>label)});
const sponsor=['വഴിപാട് നടത്തുന്നവർ · Public sponsor (optional)','ml',240,true];
const globalPages=pages;
const shared={feedbackwords:pages,metadata:pages,display:['calendar'],menu:globalPages,identity:['visit'],notices:['home','poojas'],links:['office-bearers','visit'],
  sponsors:['calendar','home'],details:globalPages,visibility:globalPages};
const lock={required:true};
export const sections=[
  section('stotras','ദേവീ സ്തോത്രങ്ങൾ · Devi Stotrangal','stotras',[
    ['ശീർഷകം · Malayalam title','ml',200],['English title (optional)','en',200,true],
    ['സ്തോത്രം · Malayalam verses','ml',20000],['English verses (optional)','en',20000,true]],[],
    {max:60,help:'Add a hymn below. Keep each verse on its own line. English is optional. Publishing the first hymn replaces the placeholder.'}),
  ...Object.entries(labels).map(([key,[title,page,items]])=>section(key,title,page,[ml,en],
    items.map(([,mal,eng])=>[mal,eng]),{labels:items.map(([label])=>label),
    required:key!=='menu',help:key==='menu'?'Delete a label to hide that link. Add text restores the slot. Keep names short for phones.':''})),
  section('metadata','Page titles & descriptions','home',[
    ['Malayalam title','ml',200],['English title','en',200],['Malayalam description','ml',500],['English description','en',500]],
    pages.map(page=>{
      const a=pageInfo('ml',page),b=pageInfo('en',page);
      return [a.title,b.title,a.description,b.description];
    }),{...lock,labels:pages.map(page=>pageInfo('en',page).labels[page]),help:'Changes update browser titles and descriptions after the page loads. Some search and sharing services only read the original HTML.'}),
  section('display','Slideshow & calendar options','home',[['Number','en',2]],[['4'],['2'],['4']],
    {...lock,labels:['Seconds between slides (3–60)','Home · upcoming dates (1–12)','Calendar · dates before Show all (1–24)'],
      help:'Special poojas always appear, including those after the selected dates.'}),
  section('months','Malayalam month names','poojas',[ml,en],sponsors.map(([eng,mal])=>[mal,eng]),
    {...lock,labels:sponsors.map(([eng])=>eng),help:'Display names in the monthly sponsors table. Dates and calendar matching stay the same.'}),
  section('visibility','Show or hide sections & options','home',[['Visibility','en',4]],blocks.map(()=>['Show']),
    {...lock,labels:blocks.map(([label])=>label),choices:['Show','Hide'],help:'Hide a section without removing its content. Visibility is for display only. Public data is still available through the feeds.'}),
  section('details','Phone, WhatsApp & map settings','contact',[['Value','en',220]],
    [contact.phone,contact.phone,contact.maps,String(contact.lat),String(contact.lng),'Chengannur Railway Station, Kerala','Thiruvananthapuram International Airport, Kerala'].map(v=>[v]),
    {...lock,labels:['Phone · 10 digits','WhatsApp · 10 digits','Google Maps link','Latitude','Longitude','Railway station','Airport'],
    help:'Use Indian numbers without +91. The coordinates control the satellite map, Earth and directions. Verify the Maps link points to the same place.'}),
  section('payment','കാണിക്ക · Donation UPI ID','home',[['Temple UPI ID','en',120]],[[contact.upi]],
    {...lock,labels:['Public donation account'],help:'Only use the verified temple account. Changing this ID changes where visitors can send money.'}),
  section('offerings','വഴിപാടുകൾ · Offerings','poojas',[ml,en,sponsor],offerings.map(([eng,mal])=>[mal,eng]),{max:100}),
  wording('poojas','പൂജകൾ · Monthly pooja & headings'),
  section('annual','ആണ്ടുവിശേഷങ്ങൾ · Annual festivals','poojas',[ml,en,['Day in Malayalam','ml',240],['Day in English','en',240],sponsor],
    annual.map(([eng,mal,day,dayMl])=>[mal,eng,dayMl,day]),{max:40}),
  section('sponsors','മാസപൂജ · Monthly sponsors','poojas',[person],sponsors.map(([, ,name])=>[name]),
    {labels:sponsors.map(([eng,mal])=>mal+' · '+eng),help:'Defaults for the home page and calendar. A sponsor entered for one date takes priority.'}),
  section('history','ക്ഷേത്രചരിത്രം · Temple history','home',
    [['Malayalam heading','ml',200],['English heading','en',200],['Malayalam paragraphs','ml',6000],['English paragraphs','en',6000]],
    history.ml.map(([title,...body],i)=>[title,history.en[i][0],body.join('\n\n'),history.en[i].slice(1).join('\n\n')]),
    {max:20,help:'Separate paragraphs with a blank line. The first section introduces the temple.'}),
  section('milestones','നാഴികക്കല്ലുകൾ · Milestones','home',
    [['Year or date','ml',90],['Year or date','en',90],ml,en],
    milestones.ml.map(([date,text],i)=>[date,milestones.en[i][0],text,milestones.en[i][1]]),{max:30}),
  section('prayer','ധ്യാനശ്ലോകം · Prayer & invocation','home',[['Malayalam','ml',220]],
    [...prayer,invocation].map(line=>[line]),{labels:['Line 1','Line 2','Line 3','Line 4','Closing invocation']}),
  wording('home','ഹോം · Home & donation wording'),
  section('patrons','രക്ഷാധികാരികൾ · Patrons','office-bearers',[['Names · one per line','ml',1000]],
    patrons.map(p=>[p.names.join('\n')]),{labels:patrons.map(p=>p.roleMl+' · '+p.roleEn)}),
  section('officers','ഭരണസമിതി · Managing committee','office-bearers',
    [['Role in Malayalam','ml',100],['Role in English','en',100],person],
    officeBearers.map(p=>[p.roleMl,p.roleEn,p.name]),{max:40}),
  section('members','കമ്മറ്റി അംഗങ്ങൾ · Members','office-bearers',[person],committeeMembers.map(name=>[name]),{max:80}),
  wording('office','ഭാരവാഹികൾ · Office headings','office-bearers'),
  wording('visit','വഴികാട്ടി · Directions & address'),
  wording('contact','ബന്ധപ്പെടുക · Contact wording'),
  wording('calendar','കലണ്ടർ · Calendar wording')
];
export async function readSections(pool,page){
  const groups=sections.filter(s=>!page || s.page===page || shared[s.id]?.includes(page));
  if(!groups.length)return null;
  const {rows}=await pool.query('SELECT section,published'+(page?'':',revision,previous,edited_at')+
    ' FROM public.temple_content WHERE section=ANY($1::text[])',[groups.map(s=>s.id)]);
  // Older saved title lists predate the footer-only feedback page.
  for(const record of rows){
    if(record.section!=='metadata')continue;
    for(const field of ['published','previous']){
      if(record[field]?.length===pages.length-1)record[field].push(sections.find(s=>s.id==='metadata').rows.at(-1));
    }
  }
  if(page){
    const result=Object.fromEntries(rows.map(r=>[r.section,r.published]));
    if(page==='home')result.payment??=[[contact.upi]];
    return result;
  }
  return groups.map(s=>{
    const saved=rows.find(r=>r.section===s.id);
    return {...s,rows:saved?.published??s.rows,revision:saved?.revision??0,previous:saved?.previous??null,edited:saved?.edited_at};
  });
}

export async function publish(pool,id,input,fail){
  const group=sections.find(s=>s.id===id);
  if(!group)fail('Unknown section.',404);
  const {revision,rows}=input??{};
  if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(rows)||
    (group.max?(!rows.length&&input.allowEmpty!==true)||rows.length>group.max:rows.length!==group.rows.length))fail('Check section and row count.');
  const clean=rows.map((row,index)=>{
    // Preserve the position of named entries, such as a month, after deleting the text.
    if(!group.max&&!group.required&&Array.isArray(row)&&!row.length&&!(id==='menu'&&index===15))return [];
    // Old offerings and festivals have no trailing sponsor column.
    const legacy=(id==='annual'||id==='offerings')&&row?.length===group.fields.length-1;
    if(!Array.isArray(row)||(!legacy&&row.length!==group.fields.length))fail('Check the required fields.');
    return row.map((text,i)=>{
      const [label,,max,optional]=group.fields[i];
      if(typeof text!=='string'||(!optional&&!text.trim())||text.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text))
        fail('Check '+label+' and its length.');
      const value=text.trim();
      if(id==='display'&&(!/^[1-9]\d?$/.test(value)||+value<[3,1,1][index]||+value>[60,12,24][index]))fail('Check the number for '+group.labels[index]+'.');
      if(group.choices&&!group.choices.includes(value))fail('Choose Show or Hide.');
      if(id==='payment'&&!/^[a-zA-Z0-9][a-zA-Z0-9._-]{1,99}@[a-zA-Z0-9.-]{2,32}$/.test(value))fail('Check the temple UPI ID.');
      if(id==='details'){
        if(index<2&&!/^[6-9]\d{9}$/.test(value))fail('Enter a 10-digit Indian mobile number.');
        if(index===2&&!/^https:\/\/(maps\.app\.goo\.gl\/|(?:www\.)?google\.com\/maps[/?]|maps\.google\.com\/)\S+$/.test(value))fail('Use a Google Maps HTTPS link.');
        if([3,4].includes(index)&&(!/^-?\d+(?:\.\d+)?$/.test(value)||Math.abs(Number(value))>(index===3?90:180)))fail('Check latitude and longitude.');
      }
      return value;
    });
  });
  const next=JSON.stringify(clean);
  if(Buffer.byteLength(next)>120000)fail('Section too large. Shorten the text before publishing.');
  // Never replace the previous version if another editor published first.
  const result=revision===0?
    await pool.query(`INSERT INTO public.temple_content(section,revision,published,previous)
      VALUES ($1,1,$2,$3) ON CONFLICT DO NOTHING RETURNING revision,edited_at,previous,published`,
      [id,next,JSON.stringify(group.rows)]):
    await pool.query(`UPDATE public.temple_content SET previous=published,published=$2,revision=revision+1,edited_at=now()
      WHERE section=$1 AND revision=$3 RETURNING revision,edited_at,previous,published`,[id,next,revision]);
  const saved=result.rows[0];
  if(!saved)fail('This section changed. Copy your edits, reload the current version and try again.',409);
  return {revision:saved.revision,edited:saved.edited_at,rows:saved.published,previous:saved.previous};
}
