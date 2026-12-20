import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root='dist-site/';
const read=p=>readFile(root+p,'utf8');
test('generated SEO metadata and sitemap',async()=>{
 const sitemap=await read('sitemap.xml');
 assert.equal((sitemap.match(/<loc>/g)||[]).length,14);
 assert.doesNotMatch(sitemap,/\/feedback\//);
 for(const lang of ['','en/']){
  for(const page of ['','poojas/','calendar/','stotras/','visit/','office-bearers/','contact/','feedback/']){
   const html=await read(lang+page+'index.html');
   assert.ok(html.includes('rel="canonical" href="https://www.ammesharanam.online/'+lang+page+'"'));
   assert.match(html,/<title>[^<]+<\/title>/);
   assert.match(html,/name="description" content="[^"]+"/);
   assert.match(html,/hrefLang="ml"|hreflang="ml"/i);
   assert.match(html,page==='feedback/'?/name="robots" content="noindex,follow"/:/name="robots" content="index,follow/);
   assert.match(html,/"@type":"HinduTemple"/);
   assert.match(html,/"@type":"WebSite"/);
  }
  const home=await read(lang+'index.html');
  assert.match(home,/src="\/temple\/sanyasi.webp" loading="lazy"/);
  assert.match(home,/<noscript>[\s\S]*?\/temple\/main.webp/);
 }
 assert.match(await read('admin/index.html'),/noindex,nofollow/);
 assert.match(await read('robots.txt'),/Sitemap: https:\/\/www.ammesharanam.online\/sitemap.xml/);
});
