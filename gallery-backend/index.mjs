import {receiveFeedback,feedbackInbox,manageFeedback} from './feedback.mjs';
import {listPoojas,savePooja} from './special.mjs';
import {readSections,publish} from './content.mjs';
import {Pool} from 'pg';
import {createHash,randomBytes,timingSafeEqual,scrypt} from 'node:crypto';
import {promisify} from 'node:util';

const db=new Pool({connectionString:process.env.DATABASE_URL,max:3,connectionTimeoutMillis:8000,idleTimeoutMillis:15000});
db.on('error',()=>console.error('Idle gallery connection closed'));
const site='https://www.ammesharanam.online';
const mb=1024*1024, capacity=300*mb;
const hash=value=>createHash('sha256').update(value).digest('hex');
const derive=async(password,salt)=>(await promisify(scrypt)(password,salt,32,{N:32768,r:8,p:3,maxmem:64*mb})).toString('hex');
const same=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)));
const headers={
  'Access-Control-Allow-Origin':site,'Access-Control-Allow-Headers':'Authorization, Content-Type, Range',
  'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"
};
const json=(data,status=200)=>Response.json(data,{status,headers});
const fail=(message,status=400)=>{throw json({error:message},status)};
const denied=()=>fail('Sign in to Temple admin again.',401);
const fields=`id,original,kind,ml,en,album,youtube,duration,published,version,
  (coalesce(octet_length(content),0)+coalesce(octet_length(preview),0)) AS bytes`;
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
async function bounded(req,max){
  if(Number(req.headers.get('content-length'))>max)fail('File too large.',413);
  if(!req.body)fail('Missing request body.');
  const parts=[];
  let length=0;
  for await(const part of req.body){
    length+=part.length;
    if(length>max)fail('File too large.',413);
    parts.push(part);
  }
  return Buffer.concat(parts);
}
async function login(req,pool,setup){
  let input;
  try{input=JSON.parse((await bounded(req,2048)).toString())}catch{fail('Invalid sign-in request.')}
  const {password,code}=input||{};
  if(typeof password!=='string'||password.length<14||password.length>128)fail('Choose a password of 14 to 128 characters.');
  if(setup && (typeof code!=='string'||!uuid.test(code)))fail('Enter the one-time setup code from Neon.');
  const available=`window_start < now()-interval '5 minutes'`;
  const {rows:[admin]}=await pool.query(`UPDATE public.gallery_admin SET
    attempts=CASE WHEN `+available+` THEN 1 ELSE attempts+1 END,
    window_start=CASE WHEN `+available+` THEN now() ELSE window_start END
    WHERE singleton AND (attempts<10 OR `+available+`) RETURNING setup_code,salt,password_hash`);
  if(!admin)fail('Too many attempts. Try again in five minutes.',429);
  if(setup && (!admin.setup_code || !same(code,admin.setup_code)))fail('Invalid or already used setup code.',403);
  const salt=setup?randomBytes(16).toString('hex'):admin.salt;
  if(!salt)fail('First visit? Choose Set up access and enter your one-time code.',403);
  const digest=await derive(password,salt);
  if(!setup && (!admin.password_hash || !same(digest,admin.password_hash)))fail('Incorrect password.',403);
  const token=randomBytes(32).toString('hex');
  const result=await pool.query(`UPDATE public.gallery_admin SET setup_code=NULL,salt=$1,password_hash=$2,
    session_hash=$3,expires_at=now()+interval '2 hours',attempts=0,window_start=now()
    WHERE singleton AND `+(setup?'setup_code=$4':'password_hash=$4 AND setup_code IS NULL')+' RETURNING singleton',
    [salt,digest,hash(token),setup?code:digest]);
  if(!result.rows.length)denied();
  return json({token});
}
async function authorize(req,pool){
  const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.get('authorization')||'')?.[1];
  if(!token)denied();
  const digest=hash(token);
  const {rows}=await pool.query('SELECT singleton FROM public.gallery_admin WHERE session_hash=$1 AND expires_at>now() AND setup_code IS NULL',[digest]);
  if(!rows.length)denied();
  return digest;
}
function format(b){
  const head=b.toString('ascii',0,12);
  if(b.length<24)return;
  if(b[0]===255 && b[1]===216 && b[2]===255)return 'image/jpeg';
  if(head.startsWith('RIFF') && head.slice(8)==='WEBP')return 'image/webp';
  if(/^GIF8[79]a/.test(head))return 'image/gif';
  if(head.slice(4,8)==='ftyp' && /^(isom|iso[2-9]|mp4[12]|avc1|M4V )/.test(head.slice(8)))return 'video/mp4';
}
async function save(req,pool,id){
  const body=await bounded(req,9*mb);
  let data;
  try{data=await new Response(body,{headers:{'Content-Type':req.headers.get('content-type')}}).formData()}
  catch{fail('Invalid upload.')}
  const field=(key,max)=>{
    const value=data.get(key)||'';
    if(typeof value!=='string'||value.length>max||value.includes('\0'))fail('Check the '+key+' field.');
    return value.trim();
  };
  const ml=field('ml',240),en=field('en',240),album=field('album',60),published=field('published',5)==='true';
  if(!ml&&!en)fail('Enter a caption in Malayalam or English.');
  const values=[ml,en,album,published],columns=['ml','en','album','published'];
  const file=data.get('file'), youtube=field('youtube',11);
  if(file||youtube){
    let content=null,preview=null,mime=null,kind='youtube',duration=null;
    if(youtube){
      if(file||!/^[A-Za-z0-9_-]{11}$/.test(youtube))fail('Invalid YouTube video.');
    }else{
      const thumb=data.get('preview');
      if(!file.arrayBuffer||!thumb?.arrayBuffer||file.size>8*mb||thumb.size>300000)fail('Check the file size and preview.');
      content=Buffer.from(await file.arrayBuffer());
      preview=Buffer.from(await thumb.arrayBuffer());
      mime=format(content);
      if(!mime||!['image/webp','image/jpeg'].includes(format(preview)))fail('Unsupported file or preview.');
      kind=mime==='video/mp4'?'video':mime==='image/gif'?'gif':'photo';
      if(kind==='video'){
        duration=field('duration',10);
        if(!/^\d{1,4}:[0-5]\d$/.test(duration))fail('Invalid video duration.');
      }
    }
    columns.push('kind','youtube','content','preview','mime','duration','original');
    values.push(kind,youtube||null,content,preview,mime,duration,null);
  }else if(!id)fail('Choose media first.');
  const params=columns.map((_,i)=>'$'+(i+1));
  let sql='INSERT INTO public.gallery_items ('+columns.join()+') VALUES ('+params.join()+')';
  if(id){
    sql='UPDATE public.gallery_items SET version=version+1,'+columns.map((c,i)=>c+'='+params[i]).join()+
      ' WHERE deleted_at IS NULL AND id=$'+values.push(id)+' AND version=$'+values.push(Number(field('version',10)));
  }
  const conn=await pool.connect();
  try{
    await conn.query('BEGIN');
    await conn.query('SELECT singleton FROM public.gallery_admin FOR UPDATE');
    const {rows}=await conn.query(sql+' RETURNING id',values);
    if(!rows.length)fail('Item changed. Refresh the list before editing again.',409);
    const {rows:[{used}]}=await conn.query('SELECT sum(octet_length(content)+octet_length(preview)) AS used FROM public.gallery_items');
    if(Number(used)>capacity)fail('Gallery storage is full. Replace large files with smaller ones.',413);
    await conn.query('COMMIT');
    return json(rows[0]);
  }catch(e){await conn.query('ROLLBACK');throw e}
  finally{conn.release()}
}
async function media(req,pool,id,version,thumb,admin){
  const column=thumb?'preview':'content';
  const {rows:[asset]}=await pool.query('SELECT '+column+' AS body,mime FROM public.gallery_items WHERE id=$1 AND version=$2 AND ((published AND deleted_at IS NULL) OR $3) AND content IS NOT NULL',[id,version,admin]);
  if(!asset)fail('Media unavailable.',404);
  const bytes=asset.body;
  const h={...headers,'Content-Type':thumb?format(bytes):asset.mime,'Accept-Ranges':'bytes',
    'Cache-Control':admin?'no-store':'public,max-age=120,must-revalidate'};
  const range=req.headers.get('range');
  if(range){
    const match=/^bytes=(\d+)-(\d*)$/.exec(range);
    const start=Number(match?.[1]),end=Math.min(Number(match?.[2]||bytes.length-1),bytes.length-1);
    if(!match||start>end)return new Response(null,{status:416,headers:{...h,'Content-Range':'bytes */'+bytes.length}});
    return new Response(bytes.subarray(start,end+1),{status:206,headers:{...h,'Content-Range':'bytes '+start+'-'+end+'/'+bytes.length}});
  }
  return new Response(bytes,{headers:h});
}
// Only a second, explicit request against the current trashed version can erase a record.
async function changeTrash(req,pool,area){
  const payload=await bounded(req,1024);
  let input;
  try{input=JSON.parse(payload.toString())}catch{fail('Invalid action.')}
  const {id,version,action}=input??{};
  if(!['delete','restore','purge'].includes(action))fail('Choose a valid action.');
  const gallery=area==='items';
  if(gallery){
    if(typeof id!=='string'||!uuid.test(id)||!Number.isInteger(version)||version<1||version>2147483647)fail('Invalid gallery entry.');
  }else if(!Number.isInteger(id)||id<1||id>2147483647||typeof version!=='string'||!/^\d{1,10}$/.test(version)){
    fail('Invalid calendar entry.');
  }
  const table=gallery?'public.gallery_items':'public.upcoming_poojas';
  const where=gallery?'id=$1 AND version=$2':'id=$1 AND xmin::text=$2 AND special=$3';
  const args=gallery?[id,version]:[id,version,area==='special'];
  const state=action==='delete'?'deleted_at IS NULL':'deleted_at IS NOT NULL AND NOT published';
  const mutation=action==='purge'?'DELETE FROM '+table:
    'UPDATE '+table+' SET published=false,deleted_at='+(action==='delete'?'now()':'NULL')+
      (gallery?',version=version+1':'');
  const {rows}=await pool.query(mutation+' WHERE '+where+' AND '+state+' RETURNING id',args);
  if(!rows.length)fail('Entry changed or no longer available. Refresh before trying again.',409);
  return json({ok:true});
}

export async function handle(req,pool=db){
  try{
    const origin=req.headers.get('origin');
    if(origin && origin!==site)fail('Invalid origin.',403);
    const path=new URL(req.url).pathname;
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
    const get=req.method==='GET';
    if(!get&&req.method!=='POST')fail('Unsupported method.',405);
    const admin=path.startsWith('/admin/');
    const session=admin?await authorize(req,pool):null;
    if(path==='/feedback'||path==='/admin/feedback/trash'){
      if(get)fail('Method not allowed.',405);
      if(origin!==site)fail('Invalid origin.',403);
      if(!admin&&req.headers.get('content-type')?.split(';')[0]!=='application/json')fail('JSON required.',415);
      const body=await bounded(req,12000);
      let input;
      try{input=JSON.parse(body.toString())}catch{fail('Invalid request.')}
      return json(await (admin?manageFeedback(pool,input,fail):receiveFeedback(pool,input,fail)));
    }
    if(get&&path==='/admin/feedback')return json(await feedbackInbox(pool,new URL(req.url),fail));
    const trash=/^\/admin\/(items|calendar|special)\/trash$/.exec(path);
    if(trash&&!get)return await changeTrash(req,pool,trash[1]);
    const history=/^\/admin\/(calendar|special)\/(trash|past)$/.exec(path);
    if(get&&history)return json(await listPoojas(pool,history[1]==='special',history[2]));
    if(path==='/admin/special'||path==='/admin/calendar'){
      const special=path==='/admin/special';
      if(get)return json(await listPoojas(pool,special));
      const payload=await bounded(req,12000);
      let input;
      try{input=JSON.parse(payload.toString())}catch{fail('Invalid pooja.')}
      return json(await savePooja(pool,input,fail,special));
    }
    if(get && path==='/admin/content')return json(await readSections(pool));
    if(get && /^\/content\/[a-z-]+$/.test(path)){
      const changes=await readSections(pool,path.split('/')[2]);
      if(changes===null)fail('Unknown page.',404);
      return json(changes);
    }
    if(!get && /^\/admin\/content\/[a-z]+$/.test(path)){
      const payload=await bounded(req,140000);
      let input;
      try{input=JSON.parse(payload.toString())}catch{fail('Invalid section.')}
      return json(await publish(pool,path.split('/')[3],input,fail));
    }
    if(!get && (path==='/login'||path==='/setup'))return await login(req,pool,path==='/setup');
    if(!get && path==='/admin/logout'){
      await pool.query('UPDATE public.gallery_admin SET session_hash=NULL,expires_at=NULL WHERE session_hash=$1',[session]);
      return json({ok:true});
    }
    if(get && (path==='/'||path==='/admin/items')){
      const {rows}=await pool.query('SELECT '+fields+(admin?',deleted_at IS NOT NULL AS trashed':'')+
        ' FROM public.gallery_items '+(admin?'':'WHERE published AND deleted_at IS NULL ')+'ORDER BY position DESC');
      return json({items:admin?rows.filter(r=>!r.trashed):rows,capacity,
        ...(admin?{trash:rows.filter(r=>r.trashed)}:{})});
    }
    const asset=/^\/(?:admin\/)?media\/([a-f0-9-]{36})\/(\d{1,9})\/(preview|full)$/.exec(path);
    if(get&&asset&&uuid.test(asset[1]))return await media(req,pool,asset[1],asset[2],asset[3]==='preview',admin);
    if(!get && path==='/admin/items')return await save(req,pool);
    const edit=/^\/admin\/items\/([a-f0-9-]{36})$/.exec(path);
    if(!get && edit && uuid.test(edit[1]))return await save(req,pool,edit[1]);
    fail('Not found.',404);
  }catch(error){
    if(error instanceof Response)return error;
    console.error('Gallery error',error.code||error.name);
    return json({error:'Gallery temporarily unavailable. Try again.'},503);
  }
}
export default {fetch:req=>handle(req)};
