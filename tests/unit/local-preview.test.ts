import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
const {createLocalServer}=createRequire(import.meta.url)('../../scripts/local-preview.cjs');
it('serves local static assets without npm, with correct SVG MIME and no traversal or writes',async()=>{
 const temp=await mkdtemp(path.join(tmpdir(),'storm-local-')),root=path.join(temp,'game');await mkdir(root);await writeFile(path.join(root,'index.html'),'<h1>local</h1>');await writeFile(path.join(root,'icon.svg'),'<svg/>');await writeFile(path.join(temp,'outside.txt'),'outside');
 const server=createLocalServer(root);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  expect(await (await fetch(base+'/?stage=shen')).text()).toBe('<h1>local</h1>');const svg=await fetch(base+'/icon.svg');expect(svg.headers.get('content-type')).toBe('image/svg+xml');expect(svg.headers.get('cache-control')).toBe('no-store');
  expect((await fetch(base+'/..%2foutside.txt')).status).toBe(403);expect((await fetch(base+'/missing.png')).status).toBe(404);expect((await fetch(base+'/',{method:'POST'})).status).toBe(405);expect(await (await fetch(base+'/',{method:'HEAD'})).text()).toBe('');
 }finally{server.closeAllConnections();await new Promise<void>(r=>server.close(r));await rm(temp,{recursive:true,force:true});}
});
