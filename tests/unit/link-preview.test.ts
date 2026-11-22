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

it('uses only home-screen copy on the share image card',()=>{
  const card=readFileSync('scripts/og-card.html','utf8');
  expect(card).toContain('政治');
  expect(card).toContain('轉圈圈');
  expect(card).toContain('風向隨你轉，民調我來扛!');
  expect(card).toContain('你的下一步，掀起下一場風暴。');
  expect(card).toContain('自由挑選對手 跟你喜歡的人物一起組隊吧');
  expect(card).not.toContain('POLITICAL STORM');
  expect(card).not.toContain('ORB CLASH');
  expect(card).not.toContain('小心心');
  expect(card).not.toContain('組三人隊伍');
});

it('exposes Open Graph and Twitter card tags for link previews',()=>{
  expect(html).toContain('<title>政治轉圈圈｜風向隨你轉，民調我來扛！</title>');
  expect(html).toMatch(/<meta property="og:title" content="政治轉圈圈 — 台灣政壇五巨頭轉珠攻防戰"/);
  expect(html).toContain('content="5 秒極限轉珠帶風向！挑戰政治人物，你能撐過幾回合？"');
  expect(html).toMatch(/<meta name="twitter:title" content="政治轉圈圈 — 台灣政壇五巨頭轉珠攻防戰"/);
  expect(html).toMatch(/<meta property="og:image" content="\/og-image\.png"/);
  expect(html).toMatch(/<meta property="og:image:width" content="1200"/);
  expect(html).toMatch(/<meta property="og:image:height" content="630"/);
  expect(html).toMatch(/<meta name="twitter:card" content="summary_large_image"/);
  expect(html).toMatch(/<meta name="twitter:image" content="\/og-image\.png"/);
  expect(html).toContain('風向隨你轉，民調我來扛!');
  expect(html).toContain('你的下一步，掀起下一場風暴。');
  expect(html).toContain('自由挑選對手 跟你喜歡的人物一起組隊吧');
  expect(html).not.toContain('POLITICAL STORM');
  expect(html).not.toContain('組三人隊伍，挑戰');
  expect(html).toMatch(/<meta name="robots" content="index, follow"/);
  expect(html).toMatch(/<link rel="canonical" href="https:\/\/political-storm\.netlify\.app\/"/);
  expect(html).toMatch(/<meta property="og:url" content="https:\/\/political-storm\.netlify\.app\/"/);
  expect(html).toContain('"@type": "VideoGame"');
  expect(html).toContain('<h1 class="boot-title">政治轉圈圈</h1>');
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

it('names the installable app with the current brand',()=>{
  const manifest=JSON.parse(readFileSync('public/manifest.webmanifest','utf8'));
  expect(manifest.name).toBe('政治轉圈圈');
  expect(manifest.short_name).toBe('政治轉圈圈');
  expect(manifest.start_url).toBe('/');
});

it('publishes a sitemap for the game home and keeps review pages out of the index',()=>{
  const robots=readFileSync('public/robots.txt','utf8');
  const sitemap=readFileSync('public/sitemap.xml','utf8');
  expect(robots).toMatch(/User-agent: \*/);
  expect(robots).toMatch(/Allow: \//);
  expect(robots).toContain('Disallow: /showcase/');
  expect(robots).toContain('Disallow: /draft/');
  expect(robots).toContain('Disallow: /assets/orbs/civic-v1/review.html');
  expect(robots).toContain('Disallow: /assets/orbs/civic-v2/review.html');
  expect(robots).toContain('Sitemap: https://political-storm.netlify.app/sitemap.xml');
  expect(sitemap).toContain('<loc>https://political-storm.netlify.app/</loc>');
  expect(sitemap).not.toContain('/showcase/');
});

it('rewrites og:image to an absolute URL when the site origin is known',()=>{
  expect(resolveSocialOrigin({})).toBe('');
  expect(resolveSocialOrigin({VITE_SITE_URL:'https://political-storm.netlify.app/'})).toBe('https://political-storm.netlify.app');
  const rewritten=applySocialMeta(html,'https://political-storm.netlify.app');
  expect(rewritten).toContain('content="https://political-storm.netlify.app/og-image.png"');
  expect(rewritten).not.toMatch(/content="\/og-image\.png"/);
  expect(applySocialMeta(html,'')).toContain('content="/og-image.png"');
});
