import {history,invocation,milestones,prayer} from '../site/history.ts';
import {offerings,annual,sponsors,officeBearers,patrons,committeeMembers} from '../site/content.ts';
import {copy} from '../site/wording.ts';

const ml=['Malayalam','ml',200],en=['English','en',200],person=['Name and house','ml',240];
const section=(id,title,page,fields,rows,options={})=>({id,title,page,fields,rows,...options});
const wording=(key,title,page=key)=>section(key,title,page,[['Malayalam','ml',1400],['English','en',1400]],
  copy[key].map(([,mal,eng])=>[mal,eng]),{labels:copy[key].map(([label])=>label)});
export const sections=[
  section('offerings','വഴിപാടുകൾ · Offerings','poojas',[ml,en],offerings.map(([eng,mal])=>[mal,eng]),{max:100}),
  wording('poojas','പൂജകൾ · Monthly pooja & headings'),
  section('annual','ആണ്ടുവിശേഷങ്ങൾ · Annual festivals','poojas',[ml,en,['Day in Malayalam','ml',240],['Day in English','en',240]],
    annual.map(([eng,mal,day,dayMl])=>[mal,eng,dayMl,day]),{max:40}),
  section('sponsors','മാസപൂജ · Monthly sponsors','poojas',[person],sponsors.map(([, ,name])=>[name]),
    {labels:sponsors.map(([eng,mal])=>mal+' · '+eng),help:'Names also update on the pooja calendar.'}),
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
  const groups=sections.filter(s=>!page || s.page===page || (s.id==='sponsors'&&page==='calendar'));
  if(!groups.length)return null;
  const {rows}=await pool.query('SELECT section,published'+(page?'':',revision,previous,edited_at')+
    ' FROM public.temple_content WHERE section=ANY($1::text[])',[groups.map(s=>s.id)]);
  if(page)return Object.fromEntries(rows.map(r=>[r.section,r.published]));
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
  const clean=rows.map(row=>{
    // Preserve the position of named entries, such as a month, after deleting the text.
    if(!group.max&&Array.isArray(row)&&!row.length)return [];
    if(!Array.isArray(row)||row.length!==group.fields.length)fail('Check the required fields.');
    return row.map((text,i)=>{
      const [label,,max]=group.fields[i];
      if(typeof text!=='string'||!text.trim()||text.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text))
        fail('Check '+label+' and its length.');
      return text.trim();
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
