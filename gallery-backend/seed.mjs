import {gallery} from '../site/content.ts';
import {readFileSync} from 'node:fs';
const quote=s=>s==null?'NULL':"'"+s.replaceAll("'","''")+"'";
const records=gallery.slice().reverse().map(([key,en,ml,duration])=>
  '('+[key,en,ml,duration?'video':'photo',duration].map(quote).join(',')+',true)');
export const setup=readFileSync(new URL('./schema.sql',import.meta.url),'utf8')+
  readFileSync(new URL('./feedback.sql',import.meta.url),'utf8')+
  readFileSync(new URL('./content.sql',import.meta.url),'utf8')+
  'INSERT INTO public.gallery_items(original,en,ml,kind,duration,published) VALUES '+
  records.join(',\n')+' ON CONFLICT (original) DO NOTHING;';
if(import.meta.main)console.log(setup);
