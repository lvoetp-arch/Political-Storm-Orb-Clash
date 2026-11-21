import {describe,expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {CHIANG_PROP_COLS,CHIANG_PROP_ROWS} from '../../src/ui/chiangPresentation';

describe('C002 skill props',()=>{
  it('samples a 4×2 atlas and keeps the wide battle clip used for 問世間',()=>{
    const record=JSON.parse(readFileSync('art/working/bosses/chiang-wanan/props-v1.json','utf8')) as {sha256:string;dimensions:[number,number];frames:{rect:number[]}[]};
    const bytes=readFileSync('public/draft/chiang-wanan/props-v1.png');
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(record.sha256);
    expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual(record.dimensions);
    expect(record.frames).toHaveLength(CHIANG_PROP_COLS*CHIANG_PROP_ROWS);
    const painter=readFileSync('src/ui/chiangPresentation.ts','utf8');
    expect(painter).toContain('ctx.rect(8,43,374,689)');
    expect(painter).not.toContain('ctx.rect(8,70,374,230)');
    const battle=readFileSync('src/ui/boardView.ts','utf8');
    expect(battle).toContain("cityBodies:{suit:load('/draft/chiang-wanan/suit-upper-preview.png'),crown:load('/draft/chiang-wanan/crown-upper-preview.png')}");
    expect(battle).toContain('paintChiangSkill');
  });
});
