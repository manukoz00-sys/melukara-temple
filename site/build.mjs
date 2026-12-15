import { build } from 'vite';
import { mkdir, writeFile, cp, rm } from 'node:fs/promises';
const out='dist-site';
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp('public',out,{recursive:true});
await build({
  configFile:false, publicDir:false,
  build:{ssr:'site/render.tsx',outDir:'dist-site/.renderer',emptyOutDir:true,
    rolldownOptions:{output:{entryFileNames:'render.mjs'}}},
});
const { render, urls, paths, pages }=await import('../dist-site/.renderer/render.mjs');
await rm(out+'/.renderer',{recursive:true,force:true});
for (const lang of ['ml','en']) {
  for(const page of pages){
    const dir=out+paths[lang]+(page==='home'?'':page+'/');
    await mkdir(dir,{recursive:true});
    await writeFile(dir+'index.html',render(lang,page));
  }
}
await writeFile(out+'/_redirects','/ml/  /  301\n/ml/*  /:splat  301\n');
await cp('site/events.js',out+'/events.js');
await cp('site/site.css',out+'/site.css');
await cp('site/site.js',out+'/site.js');
await cp('site/headers',out+'/_headers');
await writeFile(out+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+urls[0]+'sitemap.xml\n');
await writeFile(out+'/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
