import { Pool } from 'pg';
const pool=new Pool({connectionString:process.env.DATABASE_URL,max:2,connectionTimeoutMillis:6500,idleTimeoutMillis:15000});
pool.on('error',()=>console.error('Idle calendar connection closed'));

export const query=`SELECT to_char(pooja_date, 'YYYY-MM-DD') AS date,
  malayalam AS ml, NULLIF(btrim(english),'') AS en, to_char(time_ist,'HH24:MI') AS time,
  note_ml AS "noteMl", note_en AS note, special, CASE WHEN special THEN special_sponsor END AS sponsor
  FROM public.upcoming_poojas
  WHERE published AND deleted_at IS NULL AND pooja_date >= (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
  ORDER BY pooja_date, time_ist NULLS LAST, id LIMIT 500`;

export default {
  async fetch(request) {
    const headers={'Access-Control-Allow-Origin':'*','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'};
    if(new URL(request.url).pathname!=='/')return new Response(null,{status:404,headers});
    if(request.method!=='GET')return new Response(null,{status:405,headers:{...headers,Allow:'GET'}});
    try{
      const {rows}=await pool.query(query);
      return Response.json(rows,{headers:{...headers,'Cache-Control':'public, max-age=30'}});
    }catch{
      return new Response(null,{status:503,headers});
    }
  }
};
