// Do not retain request metadata, account identifiers or visitor identifiers.
export function validateFeedback(input,fail){
  if(typeof input?.anonymous!=='boolean'||input.website)fail('Check the feedback form.');
  const text=(value,max)=>{
    if(typeof value!=='string'||value.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value))fail('Invalid feedback.');
    return value.trim();
  };
  const message=text(input.message,1500);
  if(!message)fail('Enter a message.');
  if(input.anonymous)return [message,true,null,null];
  const name=text(input.name??'',100),phone=text(input.phone??'',30);
  if(!name&&!phone)fail('Enter a name or phone number, or choose Anonymous.');
  if(/[\r\n]/.test(name)||phone&&(!/^\+?[0-9 ()-]+$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))))fail('Check your details.');
  return [message,false,name||null,phone||null];
}

export async function receiveFeedback(pool,input,fail){
  const values=validateFeedback(input,fail);
  const db=await pool.connect();
  try{
    await db.query('BEGIN');
    // Apply site-wide limits without fingerprinting individual visitors.
    await db.query('SELECT pg_advisory_xact_lock(127801, 2)');
    const {rows:[counts]}=await db.query(`SELECT
      count(*) FILTER (WHERE sent_at>now()-interval '1 minute') AS recent,
      count(*) FILTER (WHERE sent_at>now()-interval '24 hours') AS daily,
      count(*) AS total FROM public.temple_feedback`);
    if(+counts.recent>=20||+counts.daily>=300||+counts.total>=5000)fail('Please try later.',429);
    await db.query(`INSERT INTO public.temple_feedback(message,anonymous,sender_name,phone)
      VALUES ($1,$2,$3,$4)`,values);
    await db.query('COMMIT');
    return {ok:true};
  }catch(error){
    await db.query('ROLLBACK');
    throw error;
  }finally{db.release()}
}

export async function feedbackInbox(pool,url,fail){
  const trash=url.searchParams.get('view')==='trash',page=Number(url.searchParams.get('page')||0);
  if(!Number.isSafeInteger(page)||page<0||page>200)fail('Invalid page.');
  const {rows}=await pool.query(`SELECT id,version,anonymous,message,sender_name AS name,phone,
    to_char(sent_at AT TIME ZONE 'Asia/Kolkata','DD Mon YYYY') AS day
    FROM public.temple_feedback WHERE (deleted_at IS NOT NULL)=$1
    ORDER BY sent_at DESC,id LIMIT 26 OFFSET $2`,[trash,page*25]);
  // Resolve the destination only here, after admin authorization.
  const recipient=process.env.FEEDBACK_WHATSAPP;
  return {items:rows.slice(0,25),more:rows.length>25,
    recipient:/^[1-9][0-9]{6,14}$/.test(recipient)?recipient:null};
}

export async function manageFeedback(pool,input,fail){
  const {id,version,action}=input??{};
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)||!Number.isSafeInteger(version)||
      !['delete','purge','restore'].includes(action))fail('Invalid feedback action.');
  const query=action==='purge'?'DELETE FROM public.temple_feedback':
    'UPDATE public.temple_feedback SET version=version+1,deleted_at='+(action==='delete'?'now()':'NULL');
  const result=await pool.query(query+' WHERE id=$1 AND version=$2 AND (deleted_at IS NOT NULL)=$3 RETURNING id',
    [id,version,action!=='delete']);
  if(!result.rows.length)fail('The inbox changed. Refresh and try again.',409);
  return {ok:true};
}
