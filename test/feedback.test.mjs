import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {handle} from '../gallery-backend/index.mjs';
import {setup} from '../gallery-backend/seed.mjs';
import {submission} from '../site/feedback.js';
import {compose} from '../site/admin/inbox.js';

test('Anonymous mode excludes previously typed fields. Forwarding skips contact fields.',()=>{
  const payload=submission(true,' നന്ദി ','Visitor','123456789');
  assert.deepEqual(payload,{anonymous:true,message:'നന്ദി'});
  const entry={...submission(false,'Comment','Visitor','123456789'),day:'18 Jan 2027'};
  assert.equal(compose(entry),'Temple feedback · 18 Jan 2027\n\nComment');
});

test('Private inbox and public feedback submission',async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  await db.exec(setup);
  const pool={query:db.query.bind(db),connect:async()=>({query:db.query.bind(db),release(){}})};
  const origin='https://www.ammesharanam.online';
  const call=(path,body,token,source=origin)=>handle(new Request('https://local.test'+path,{
    method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
    headers:{Origin:source,'Content-Type':'application/json',...token?{Authorization:'Bearer '+token}:{}}
  }),pool);
  const {rows:[{setup_code:code}]}=await db.query('SELECT setup_code FROM gallery_admin');
  const {token}=await (await call('/setup',{code,password:'temporary test password'})).json();
  assert.ok(token);
  const fakeRecipient='15550100101';
  process.env.FEEDBACK_WHATSAPP=fakeRecipient;
  t.after(()=>{delete process.env.FEEDBACK_WHATSAPP});
  const send=payload=>call('/feedback',payload);
  const read=async(params='')=>(await call('/admin/feedback'+params,null,token)).json();
  const text={anonymous:true,message:'നന്ദി',name:'Discard me',phone:'1111111111',ip:'ignored'};
  assert.equal((await call('/feedback')).status,405);
  assert.equal((await call('/feedback',text,null,'https://other.example')).status,403);
  for(const input of [{message:' '},{anonymous:'false'},{anonymous:false,phone:'invalid'},
    {anonymous:false,name:'',phone:''},{message:'x'.repeat(1501)},{website:'bot'}]){
    assert.equal((await send({...text,...input})).status,400);
  }
  assert.deepEqual(await (await send(text)).json(),{ok:true});
  const anon=(await db.query('SELECT * FROM temple_feedback')).rows[0];
  assert.equal(anon.sender_name,null);assert.equal(anon.phone,null);
  assert.equal(anon.message,text.message);
  assert.equal((await send({anonymous:false,message:'Hello',name:'Visitor',phone:'+91 1234567890'})).status,200);
  assert.equal((await send({anonymous:false,message:'Hello',name:'Name only'})).status,200);
  assert.equal((await send({anonymous:false,message:'Phone only',phone:'12345678'})).status,200);
  for(const path of ['/admin/feedback','/admin/feedback?view=trash','/admin/feedback/trash']){
    assert.equal((await call(path)).status,401);
  }
  for(const path of ['/','/content/feedback','/content/home']){
    const result=await (await call(path)).text();
    assert.ok(!result.includes('Visitor')&&!result.includes(fakeRecipient)&&!result.includes('Discard me'));
  }
  const inbox=await read();
  assert.equal(inbox.recipient,fakeRecipient);
  assert.equal(inbox.items.length,4);
  assert.ok(inbox.items.find(item=>item.name==='Visitor'&&item.phone==='+91 1234567890'));
  const change=(item,action)=>call('/admin/feedback/trash',{id:item.id,version:item.version,action},token);
  assert.equal((await change(anon,'purge')).status,409);
  assert.equal((await change(anon,'delete')).status,200);
  assert.equal((await change(anon,'restore')).status,409);
  const trash=async()=>(await read('?view=trash')).items;
  assert.equal((await trash()).length,1);
  assert.equal((await change((await trash())[0],'restore')).status,200);
  assert.equal((await change((await read()).items.find(i=>i.id===anon.id),'delete')).status,200);
  assert.equal((await change((await trash())[0],'purge')).status,200);
  assert.equal((await trash()).length,0);
  await db.exec("INSERT INTO temple_feedback(message,anonymous) SELECT 'Test',true FROM generate_series(1,26)");
  assert.equal((await send(text)).status,429);
  assert.equal((await read()).items.length,25);
  assert.equal((await read('?page=1')).items.length,4);
});
