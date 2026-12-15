import { build } from 'vite';
import { mkdir, writeFile, cp, rm } from 'node:fs/promises';
const out='dist-site';
await rm(out,{recursive:true,force:true});
await mkdir(out+'/ml',{recursive:true});
await cp('public',out,{recursive:true});
await build({
  configFile:false, publicDir:false,
  build:{ssr:'site/render.tsx',outDir:'dist-site/.renderer',emptyOutDir:true,
    rolldownOptions:{output:{entryFileNames:'render.mjs'}}},
});
const { render, urls }=await import('../dist-site/.renderer/render.mjs');
await rm(out+'/.renderer',{recursive:true,force:true});
for (const lang of ['en','ml']) {
  await writeFile(out+(lang==='en'?'/index.html':'/ml/index.html'),render(lang));
}
await cp('site/site.css',out+'/site.css');
await cp('site/site.js',out+'/site.js');
await cp('site/headers',out+'/_headers');
await writeFile(out+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+urls.en+'sitemap.xml\n');
await writeFile(out+'/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  Object.values(urls).map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
