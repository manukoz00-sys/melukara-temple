import {readFile} from 'node:fs/promises';
const key='a84c19d2f6e347b5a90c128e6d43f721';
const host='www.ammesharanam.online';
const keyLocation='https://'+host+'/'+key+'.txt';
const sitemap=await readFile('dist-site/sitemap.xml','utf8');
const urlList=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
if(!urlList.length||urlList.some(url=>new URL(url).hostname!==host||url.includes('/feedback/')))throw Error('Invalid URL list');
const payload={host,key,keyLocation,urlList};
if(!process.argv.includes('--submit')){console.log(JSON.stringify(payload,null,2));}else{
 const verification=await fetch(keyLocation);if(!verification.ok||(await verification.text()).trim()!==key)throw Error('Deploy verification key first');
 const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(![200,202].includes(res.status))throw Error('IndexNow HTTP '+res.status);console.log('IndexNow accepted: '+res.status);
}
