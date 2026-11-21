import {it,expect} from 'vitest';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {GAME_IMAGES} from '../../src/content/gameImages';
const require=createRequire(import.meta.url);
const manifest=require('../../public/assets/game/manifest.json') as {
  assets:{id:string;master:string;dest:string;url:string;master_sha256:string;dest_sha256:string;master_bytes:number;dest_bytes:number}[];
};

function sha(path:string){return createHash('sha256').update(readFileSync(path)).digest('hex');}

it('keeps art masters byte-identical and only writes a separate game set',()=>{
  const idle='art/approved/bosses/xu-qiaoxin/C001-expression-idle-master-v001.png';
  expect(sha(idle)).toBe('8defe2f280ea6a73085167a63cdcc3b3a572a4fcc5002232e9a80fbd7533d3f7');
  expect(statSync(idle).size).toBeGreaterThan(1_800_000);
  for(const asset of manifest.assets){
    expect(asset.dest.startsWith('public/assets/game/')).toBe(true);
    expect(asset.dest.includes('art/')).toBe(false);
    expect(sha(asset.master)).toBe(asset.master_sha256);
    expect(sha(asset.dest)).toBe(asset.dest_sha256);
    expect(asset.dest_bytes).toBeLessThan(asset.master_bytes);
  }
});

it('points the runtime catalog at exported webp, not art masters',()=>{
  expect(GAME_IMAGES.homeCover).toBe('/assets/game/home/ensemble-cover.webp');
  expect(GAME_IMAGES.xu.idle).toBe('/assets/game/xu/expression-idle.webp');
  expect(JSON.stringify(GAME_IMAGES)).not.toMatch(/art\/approved|\/draft\//);
});

it('ships an in-page boot progress bar that does not depend on Phaser',()=>{
  const html=readFileSync('index.html','utf8');
  expect(html).toMatch(/id="boot"/);
  expect(html).toMatch(/role="progressbar"/);
  expect(html).toMatch(/id="boot-bar"/);
});

it('does not let source files import master PNGs into the bundle',()=>{
  const roots=['src/content','src/ui'];
  const offenders:string[]=[];
  const walk=(dir:string)=>{
    for(const name of readdirSync(dir)){
      const path=`${dir}/${name}`;
      if(statSync(path).isDirectory())walk(path);
      else if(path.endsWith('.ts')){
        const text=readFileSync(path,'utf8');
        if(/from ['"][^'"]+\.png['"]/.test(text) || /art\/approved\/bosses/.test(text) || /\/draft\//.test(text))offenders.push(path);
      }
    }
  };
  for(const root of roots)walk(root);
  expect(offenders).toEqual([]);
});
