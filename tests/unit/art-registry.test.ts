import {describe,it,expect} from 'vitest';
import {existsSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const registry=JSON.parse(readFileSync('art/registry.json','utf8')) as {
  characters:{id:string;name:string;slug:string|null;stage:string|null;kit:string|null;status:string}[];
};
describe('character art lookup registry',()=>{
 it('gives every playable or historical boss a KIT map and does not invent a parallel root',()=>{
  expect(existsSync('art/README.md')).toBe(true);
  expect(existsSync('art-production/templates/character-kit/KIT.md')).toBe(true);
  const ids=registry.characters.map(c=>c.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toContain('C005');
  for(const person of registry.characters){
   if(person.status==='named-only'){
    expect(person.kit).toBeNull();expect(person.slug).toBeNull();
    expect(existsSync('art/references/bosses/lu-yanyan')).toBe(false);
    continue;
   }
   expect(person.kit).toBe(`art/working/bosses/${person.slug}/KIT.md`);
   expect(existsSync(person.kit!)).toBe(true);
   expect(readFileSync(person.kit!,'utf8')).toContain(person.name);
  }
 });
 it('refuses to scaffold over an existing character',()=>{
  const result=spawnSync('node',['scripts/scaffold-character-kit.mjs','--id=C006','--slug=cai-yingwen','--name=辣台妹','--stage=cai'],{encoding:'utf8'});
  expect(result.status).not.toBe(0);
  expect(result.stderr+result.stdout).toMatch(/已有角色|不可占用/);
 });
});
