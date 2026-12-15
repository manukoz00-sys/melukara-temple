import {sponsors} from '../site/content.ts';
import {readSections} from './content.mjs';

const months=sponsors.map(([en,ml,sponsor])=>({ml:ml+' മാസപൂജ',en:en+' Masapooja',sponsor}));
const normalized=name=>name.trim().replace(/\s+/g,' ').normalize();

// The row token also changes when a calendar owner makes a correction directly in Neon.
const fields=`id, xmin::text AS version, to_char(pooja_date,'YYYY-MM-DD') AS date,
  to_char(time_ist,'HH24:MI') AS time, malayalam AS ml, english AS en, note_ml AS "noteMl",
  note_en AS note, special_sponsor AS sponsor, published`;

export async function listPoojas(pool,special,view='upcoming'){
  const {rows}=await pool.query(`SELECT `+fields+` FROM public.upcoming_poojas
    WHERE special=$1 AND CASE WHEN $2='trash' THEN deleted_at IS NOT NULL
    ELSE deleted_at IS NULL AND (pooja_date < (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date)=($2='past') END
    ORDER BY pooja_date, time_ist NULLS LAST, id`,[special,view]);
  if(special)return rows;
  const copy=await readSections(pool,'calendar');
  return {rows,months:months.map((m,i)=>({...m,sponsor:copy.sponsors ? (copy.sponsors[i]?.[0]||'') : m.sponsor}))};
}

export async function savePooja(pool,input,fail,special){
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
  const args=[date,time||null,ml,text('en',160),text('noteMl',500),text('note',500),
    input.hideSponsor===true?'':text('sponsor',240),published,special];
  const adding=id===undefined&&version===undefined;
  if(!adding&&(!Number.isSafeInteger(id)||id<1||id>2147483647||typeof version!=='string'||!/^\d{1,10}$/.test(version)))
    fail('Choose a pooja to edit.');
  const conn=await pool.connect();
  try{
    await conn.query('BEGIN');
    if(!special&&published){
      // Serialize regular calendar publishes so two editors cannot add the same date at once.
      await conn.query('SELECT pg_advisory_xact_lock(127801, 1)');
      const monthly=months.find(m=>m.ml===normalized(ml));
      if(monthly)args[2]=monthly.ml;
      const candidates=await conn.query(`SELECT malayalam,to_char(pooja_date,'YYYY-MM-DD') AS date
        FROM public.upcoming_poojas WHERE deleted_at IS NULL AND NOT special AND published AND id<>$1
        AND CASE WHEN $2::boolean THEN
          pooja_date BETWEEN $3::date - interval '6 months' AND $3::date + interval '6 months'
        ELSE pooja_date=$3::date AND time_ist IS NOT DISTINCT FROM $4::time END`,
        [id??0,Boolean(monthly),date,time||null]);
      const duplicate=candidates.rows.find(row=>normalized(row.malayalam)===normalized(ml));
      if(duplicate)fail('Already scheduled for '+duplicate.date+'. Edit that entry to change its date.',409);
    }
    const result=adding?
      await conn.query(`INSERT INTO public.upcoming_poojas
        (pooja_date,time_ist,malayalam,english,note_ml,note_en,special_sponsor,published,special)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING `+fields,args):
      await conn.query(`UPDATE public.upcoming_poojas SET pooja_date=$1,time_ist=$2,
        malayalam=$3,english=$4,note_ml=$5,note_en=$6,special_sponsor=$7,published=$8
        WHERE deleted_at IS NULL AND special=$9 AND id=$10 AND xmin::text=$11 RETURNING `+fields,[...args,id,version]);
    if(!result.rows.length)fail('The pooja changed. Copy your edits, refresh the list and try again.',409);
    await conn.query('COMMIT');
    return result.rows[0];
  }catch(error){
    await conn.query('ROLLBACK');
    throw error;
  }finally{conn.release()}
}
