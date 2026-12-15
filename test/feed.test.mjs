import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import api,{query} from '../calendar-backend/index.mjs';
import {upcoming,visibleDays} from '../site/events.js';
import {sponsors} from '../site/content.ts';

test('Sponsors follow the Malayalam month and stay separate from festivals on the same date',()=>{
  const rows=[
    {date:'2027-01-15',ml:'മകരം മാസപൂജ',en:'Makaram Masapooja'},
    {date:'2027-01-15',ml:'മകരവിളക്ക്',en:'Makaravilakku'},
    {date:'2027-02-20',ml:' കുംഭം  മാസപൂജ ',noteMl:'അറിയിപ്പ്'},
  ];
  for(const lang of ['ml','en']){
    const [[,first],[,second]]=upcoming(rows,'2027-01-01',lang,sponsors);
    assert.equal(first[0].sponsor,'ശ്രീ. രാജേന്ദ്രൻ പിള്ള, വെച്ചൂർ');
    assert.equal(first[1].sponsor,undefined);
    assert.equal(second[0].sponsor,'ശ്രീ. ഷാജി ആർ. നായർ, ഷാജിനിവാസ്');
    assert.equal(second[0].note,'അറിയിപ്പ്');
  }
});

test('Calendar returns published entries only, reflects edits, and filters old dates',async()=>{
  const db=new PGlite();
  try{
    await db.exec(await readFile('calendar-backend/schema.sql','utf8'));
    await db.exec(`INSERT INTO public.upcoming_poojas (pooja_date,malayalam,english,time_ist,published) VALUES
      ('2020-01-01','പഴയത്',null,null,true),
      ('2099-05-21','മാസപൂജ','Monthly pooja','11:30',true),
      ('2099-05-21','ഗണപതി ഹോമം',null,'06:30',true),
      ('2099-05-20','രഹസ്യം',null,null,false);`);
    const {rows}=await db.query(query);
    assert.deepEqual(rows.map(r=>r.time),['06:30','11:30']);
    assert.deepEqual(upcoming(rows,'2099-05-21','en')[0][1].map(e=>e.title),['ഗണപതി ഹോമം','Monthly pooja']);
    assert.equal(upcoming(rows,'2099-05-22','ml').length,0);
    await db.exec("UPDATE public.upcoming_poojas SET published=false WHERE english='Monthly pooja'");
    assert.equal((await db.query(query)).rows.length,1);
    await db.exec("UPDATE public.upcoming_poojas SET note_ml='പുതിയ അറിയിപ്പ്',pooja_date='2099-06-01' WHERE time_ist='06:30'");
    const updated=upcoming((await db.query(query)).rows,'2099-05-23','ml');
    assert.equal(updated[0][0],'2099-06-01');
    assert.equal(updated[0][1][0].note,'പുതിയ അറിയിപ്പ്');
  }finally{await db.close()}
});
test('Public function refuses mutations and unknown paths',async()=>{
  for(const method of ['POST','PUT','PATCH','DELETE']){
    assert.equal((await api.fetch(new Request('https://example.org/',{method}))).status,405);
  }
  assert.equal((await api.fetch(new Request('https://example.org/other'))).status,404);
});

test('Homepage shows two dates, groups same-day poojas, and refreshes without reloading', async (t)=>{
  const {mountCalendar}=await import('../site/events.js');
  const make=()=>({children:[],append(...children){this.children.push(...children)},replaceChildren(...children){this.children=children}});
  const status={dataset:{empty:'empty',error:'error'}};
  const list={...make(),id:'next-two',nextElementSibling:status};
  const rows=[
    {date:'2099-04-07',ml:'മൂന്ന്'},
    {date:'2099-04-01',ml:'ഒന്ന്',time:'06:30'},
    {date:'2099-04-01',ml:'രണ്ട്'},
    {date:'2099-04-10',ml:'നാല്'}
  ];
  const noop=()=>{};
  let refresh;
  globalThis.document={documentElement:{lang:'ml'},querySelector:()=>null,createElement:make,addEventListener:noop};
  globalThis.window={addEventListener:noop};
  t.after(()=>{delete globalThis.document;delete globalThis.window});
  t.mock.method(globalThis,'setInterval',fn=>{refresh=fn});
  t.mock.method(globalThis,'fetch',async()=>Response.json(rows));
  mountCalendar(list);
  await new Promise(done=>setImmediate(done));
  assert.equal(list.children.length,2);
  assert.equal(list.children[0].children[1].children[0].textContent,'ഒന്ന്');
  assert.equal(list.children[0].children[1].children[2].textContent,'രണ്ട്');
  assert.equal(list.children[1].children[0].dateTime,'2099-04-07');
  rows.splice(0,3);
  await refresh();
  assert.equal(list.children.length,1);
  assert.equal(list.children[0].children[0].dateTime,'2099-04-10');
  rows.push({date:'2100-04-10',ml:'നാല്'});
  await refresh();
  assert.deepEqual(list.children.map(li=>li.children[0].children[2].textContent),['2099','2100']);
  rows.length=0;
  await refresh();
  assert.equal(list.hidden,true);
  assert.equal(status.textContent,'empty');
});

test('Special poojas stay visible on both pages beyond the initial dates without duplicates',()=>{
  const rows=Array.from({length:6},(_,i)=>({date:'2099-03-0'+(i+1),ml:'മകരം മാസപൂജ'}));
  for(const i of [0,5])rows.push({...rows[i],en:'Special event',special:true,sponsor:'Guest',noteMl:'അറിയിപ്പ്'});
  for(const lang of ['en','ml']){
    const days=upcoming(rows,'2099-03-01',lang,sponsors);
    const home=visibleDays(days,false,false),calendar=visibleDays(days,true,false);
    assert.equal(home.length,3);
    assert.equal(calendar.length,5);
    assert.equal(visibleDays(days,true,true).length,6);
    for(const page of [home,calendar]){
      assert.equal(page.flatMap(d=>d[1]).filter(e=>e.special).length,2);
      assert.equal(page[0][1][1].sponsor,'Guest');
      assert.equal(page[0][1][1].note,'അറിയിപ്പ്');
      assert.equal(page[0][1][1].title,lang==='ml'?'മകരം മാസപൂജ':'Special event');
    }
    assert.equal(home[2][1].length,1);
    assert.equal(calendar.at(-1)[1].length,2);
    assert.deepEqual(upcoming(rows,'2099-03-07',lang),[]);
  }
});

test('Date-specific sponsor, hidden sponsor and automatic default are distinct',()=>{
  const data=['Guest','',null].map((sponsor,i)=>({ml:'മകരം മാസപൂജ',sponsor,date:'2099-01-1'+i}));
  const results=upcoming(data,'2098-12-01','ml',sponsors);
  assert.deepEqual(results.map(([,r])=>r[0].sponsor),['Guest','','ശ്രീ. രാജേന്ദ്രൻ പിള്ള, വെച്ചൂർ']);
});
