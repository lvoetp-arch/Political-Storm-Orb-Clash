import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import os from 'node:os';import path from 'node:path';
import {build,validate} from './asset-inventory.mjs';
const root=await mkdtemp(path.join(os.tmpdir(),'asset-check-'));
const put=async(p,data)=>{await mkdir(path.dirname(path.join(root,p)),{recursive:true});await writeFile(path.join(root,p),data);};
try{
 await put('src/view.ts',`const x='/draft/test.svg';`);await put('public/draft/test.svg','<svg/>');await put('public/assets/orbs/civic-v2/manifest.json','{"assets":[]}');
 await put('art-production/catalog/inventory.json',JSON.stringify(await build(root)));await validate(root);
 await put('public/draft/test.svg','<svg>changed</svg>');await assert.rejects(()=>validate(root),/drift/);
 await put('art-production/catalog/inventory.json',JSON.stringify(await build(root)));await put('src/view.ts',`const x='/draft/missing.svg';`);await assert.rejects(()=>validate(root),/missing/);
 await put('src/view.ts',`const x='/draft/test.svg';`);await put('art-production/catalog/inventory.json','{"assets":[]}');await assert.rejects(()=>validate(root),/empty/);
 console.log('Inventory corruption, missing runtime reference, empty catalog all correctly rejected');
}finally{await rm(root,{recursive:true,force:true});}
