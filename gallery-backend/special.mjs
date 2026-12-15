// The row token also changes when a calendar owner makes a correction directly in Neon.
const fields=`id, xmin::text AS version, to_char(pooja_date,'YYYY-MM-DD') AS date,
  to_char(time_ist,'HH24:MI') AS time, malayalam AS ml, english AS en, note_ml AS "noteMl",
  note_en AS note, special_sponsor AS sponsor, published`;

export async function listSpecial(pool){
  const {rows}=await pool.query(`SELECT `+fields+` FROM public.upcoming_poojas
    WHERE special AND pooja_date >= (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
    ORDER BY pooja_date, time_ist NULLS LAST, id`);
  return rows;
}

export async function saveSpecial(pool,input,fail){
  const {id,version,date,time,published}=input??{};
  const today=new Date(Date.now()+330*60000).toISOString().slice(0,10);
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<today||date>'2199-12-31'||
      !Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)
    fail('Choose today or a future date in Kerala.');
  if(time!=null&&(typeof time!=='string'||(time!==''&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))))
    fail('Choose a valid time in IST.');
  if(typeof published!=='boolean')fail('Choose draft or published.');
  function text(key,max){
    const value=input[key]??'';
    if(typeof value!=='string'||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))
      fail('Check the length and format of the pooja details.');
    return value.trim()||null;
  }
  const ml=text('ml',160);
  if(!ml)fail('Enter the Malayalam pooja name.');
  const args=[date,time||null,ml,text('en',160),text('noteMl',500),text('note',500),text('sponsor',240),published];
  if(id===undefined&&version===undefined){
    const {rows}=await pool.query(`INSERT INTO public.upcoming_poojas
      (pooja_date,time_ist,malayalam,english,note_ml,note_en,special_sponsor,published,special)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true) RETURNING `+fields,args);
    return rows[0];
  }
  if(!Number.isSafeInteger(id)||id<1||id>2147483647||typeof version!=='string'||!/^\d{1,10}$/.test(version))
    fail('Choose a special pooja to edit.');
  const {rows}=await pool.query(`UPDATE public.upcoming_poojas SET pooja_date=$1,time_ist=$2,
    malayalam=$3,english=$4,note_ml=$5,note_en=$6,special_sponsor=$7,published=$8
    WHERE special AND id=$9 AND xmin::text=$10 RETURNING `+fields,[...args,id,version]);
  if(!rows.length)fail('The pooja changed. Copy your edits, refresh the list and try again.',409);
  return rows[0];
}
