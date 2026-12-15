import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {monitor} from './health.mjs';

test('Static checks leave Neon asleep. Full check retries and distinguishes a missing calendar.',async()=>{
  let feedCalls=0,retries=0,offline=false;
  const request=async url=>{
    const {host,pathname}=new URL(url);
    if(host==='www.ammesharanam.online'){
      const path=pathname.endsWith('/')?'dist-site'+pathname+'index.html':'dist-site'+pathname;
      return new Response(await readFile(path));
    }
    feedCalls++;
    const calendar=host.includes('-poojas.');
    if(calendar&&offline)return new Response('Unavailable',{status:503});
    return Response.json(pathname==='/content/poojas'?{}:calendar?[{date:'2099-01-10',ml:'മാസപൂജ',special:false}]:{items:[{id:'one',published:true,en:'Temple'}]},
      {headers:{'Access-Control-Allow-Origin':'*'}});
  };
  const pause=async()=>{retries++};
  assert.deepEqual(await monitor({request,pause,full:false}),[]);
  assert.equal(feedCalls,0);
  assert.deepEqual(await monitor({request,pause}),[]);
  assert.equal(feedCalls,3);
  offline=true;
  assert.deepEqual(await monitor({request,pause}),['Pooja feed']);
  assert.equal(retries,1);
});
