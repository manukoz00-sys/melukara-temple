import { build } from 'vite';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile, cp, rm } from 'node:fs/promises';
const out='dist-site';
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp('public',out,{recursive:true,filter:path=>!/offering-[0-3]\.webp$/.test(path)});
// Parts keep the camera tour within the repository connector's per-file limit.
const parts=(await readdir('media-src')).filter(name=>name.startsWith('walk.mp4.part-')).sort();
const tour=Buffer.concat(await Promise.all(parts.map(name=>readFile('media-src/'+name))));
if(createHash('sha256').update(tour).digest('hex')!=='2cc2d4a1650c58f7d1c3e5ea3c0c6f0c32ea75c05ad01c5fa1b35793133026d1'){
  throw new Error('Incomplete temple tour video');
}
await writeFile(out+'/temple/walk.mp4',tour);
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
await cp('site/feedback.js',out+'/feedback.js');
await cp('site/events.js',out+'/events.js');
await cp('site/media.js',out+'/media.js');
await cp('site/gallery.js',out+'/gallery.js');
await cp('site/text.js',out+'/text.js');
await cp('site/labels.js',out+'/labels.js');
await cp('site/admin',out+'/admin',{recursive:true});
await cp('site/site.css',out+'/site.css');
await cp('site/site.js',out+'/site.js');
await cp('site/headers',out+'/_headers');
await writeFile(out+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+urls[0]+'sitemap.xml\nSitemap: '+urls[0]+'image-sitemap.xml\n');
await writeFile(out+'/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+
  urls.filter(url=>!url.endsWith('/feedback/')).map(url=>{const root=urls[0];const relative=url.slice(root.length);const suffix=relative.startsWith('en/')?relative.slice(3):relative;return '  <url><loc>'+url+'</loc><xhtml:link rel="alternate" hreflang="ml" href="'+root+suffix+'"/><xhtml:link rel="alternate" hreflang="en" href="'+root+'en/'+suffix+'"/><xhtml:link rel="alternate" hreflang="x-default" href="'+root+suffix+'"/></url>'}).join('\n')+'\n</urlset>\n');

const origin=urls[0];
const images=['devi.webp','temple/main.webp','temple/sanyasi.webp'];
for(const image of images)await readFile(out+'/'+image);
await writeFile(out+'/image-sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+[origin,origin+'en/'].map(url=>'<url><loc>'+url+'</loc>'+images.map(image=>'<image:image><image:loc>'+origin+image+'</image:loc></image:image>').join('')+'</url>').join('')+'</urlset>\n');
