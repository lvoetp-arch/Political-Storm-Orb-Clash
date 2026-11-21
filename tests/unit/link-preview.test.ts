import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {applySocialMeta,resolveSocialOrigin} from '../../scripts/social-meta.ts';

function pngSize(path:string){
  const buf=readFileSync(path);
  expect(buf[0]).toBe(0x89);
  expect(buf.toString('ascii',1,4)).toBe('PNG');
  return {width:buf.readUInt32BE(16),height:buf.readUInt32BE(20),bytes:buf.length};
}

const html=readFileSync('index.html','utf8');

it('exposes Open Graph and Twitter card tags for link previews',()=>{
  expect(html).toMatch(/<meta property="og:title" content="政治轉圈圈"/);
  expect(html).toMatch(/<meta property="og:image" content="\/og-image\.png"/);
  expect(html).toMatch(/<meta property="og:image:width" content="1200"/);
  expect(html).toMatch(/<meta property="og:image:height" content="630"/);
  expect(html).toMatch(/<meta name="twitter:card" content="summary_large_image"/);
  expect(html).toMatch(/<meta name="twitter:image" content="\/og-image\.png"/);
  expect(html).toContain('手機直式政治諷刺轉珠 RPG');
  expect(html).toContain('小心心、小灣灣、小洋洋、問世間與辣台妹');
  expect(html).toContain('href="/favicon.png"');
  expect(html).toContain('href="/apple-touch-icon.png"');
});

it('keeps a 1200x630 share image under 1MB for LINE/Discord crawlers',()=>{
  const og=pngSize('public/og-image.png');
  expect(og).toEqual({width:1200,height:630,bytes:expect.any(Number)});
  expect(og.bytes).toBeGreaterThan(20_000);
  expect(og.bytes).toBeLessThan(1_000_000);
  expect(pngSize('public/apple-touch-icon.png')).toMatchObject({width:180,height:180});
  expect(pngSize('public/favicon.png')).toMatchObject({width:32,height:32});
});

it('rewrites og:image to an absolute URL when the site origin is known',()=>{
  expect(resolveSocialOrigin({})).toBe('');
  expect(resolveSocialOrigin({VITE_SITE_URL:'https://political-storm.netlify.app/'})).toBe('https://political-storm.netlify.app');
  const rewritten=applySocialMeta(html,'https://political-storm.netlify.app');
  expect(rewritten).toContain('content="https://political-storm.netlify.app/og-image.png"');
  expect(rewritten).not.toMatch(/content="\/og-image\.png"/);
  expect(applySocialMeta(html,'')).toContain('content="/og-image.png"');
});
