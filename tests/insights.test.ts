// @vitest-environment node
import {describe,it,expect} from 'vitest';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {JSDOM} from 'jsdom';
import {comparePricing,mountCalculator} from '../public/insights/calculator.js';
import {filterArticles,mountSearch} from '../public/insights/search.js';
const defaults={currentPrice:150,currentOrders:20,currentCost:60,proposedPrice:350,proposedOrders:12,proposedCost:90,fixedCosts:500};
describe('pricing decision calculator',()=>{
 it('distinguishes revenue from profit and includes variable costs',()=>{
  const r=comparePricing(defaults);expect(r.current.revenue).toBe(3000);expect(r.current.profit).toBe(1300);expect(r.proposed.revenue).toBe(4200);expect(r.proposed.profit).toBe(2620);expect(r.profitChange).toBe(1320);expect(r.matchProfitOrders).toBe(7);expect(r.breakEvenOrders).toBe(2);
 });
 it('handles zero revenue and nonpositive contribution without infinity',()=>{
  const r=comparePricing({...defaults,proposedPrice:0,proposedOrders:0});expect(r.proposed.margin).toBe(null);expect(r.proposed.profit).toBe(-500);expect(r.breakEvenOrders).toBe(null);expect(r.matchProfitOrders).toBe(null);
 });
 it('allows a price increase to reduce profit when demand falls',()=>expect(comparePricing({...defaults,proposedOrders:2}).profitChange).toBeLessThan(0));
 it('rejects invalid amounts and fractional orders',()=>{for(const bad of [-1,NaN,Infinity,1e10])expect(()=>comparePricing({...defaults,proposedPrice:bad})).toThrow();expect(()=>comparePricing({...defaults,proposedOrders:1.2})).toThrow();});
 it('rounds fractional currency and whole break-even orders',()=>{const r=comparePricing({...defaults,proposedPrice:.3,proposedCost:.1,proposedOrders:3,fixedCosts:.4});expect(r.proposed.contribution).toBe(.6);expect(r.proposed.profit).toBe(.2);expect(r.breakEvenOrders).toBe(2);});
 it('renders the real form, hides stale results and recomputes',()=>{
  const dom=new JSDOM(readFileSync('public/insights/premium-pricing-strategy.html','utf8'));const root=dom.window.document.querySelector('[data-calculator]')!;mountCalculator(root);
  expect(root.querySelector('[data-value="proposed.profit"]')!.textContent).toBe('$2,620.00');const input=root.querySelector('#proposedOrders') as HTMLInputElement;input.value='2';input.dispatchEvent(new dom.window.Event('input',{bubbles:true}));expect((root.querySelector('output') as HTMLElement).hidden).toBe(true);root.querySelector('form')!.dispatchEvent(new dom.window.Event('submit',{cancelable:true}));expect(root.querySelector('[data-value="proposed.profit"]')!.textContent).toBe('$20.00');
 });
});
describe('resource discovery and integration',()=>{
 it('combines topic and every query word case-insensitively',()=>{const data=[{topics:['Branding'],text:'Logo identity'},{topics:['Print production'],text:'Vector logo files'}];expect(filterArticles(data,'LOGO vector','Print production')).toEqual([data[1]]);expect(filterArticles(data,'logo','Marketing')).toEqual([]);});
 it('filters actual guide cards and announces empty results',()=>{const dom=new JSDOM(readFileSync('public/insights/index.html','utf8'));const root=dom.window.document.querySelector('[data-search]')!;mountSearch(root);const input=root.querySelector('input') as HTMLInputElement;input.value='vector';input.dispatchEvent(new dom.window.Event('input'));expect(root.querySelectorAll('[data-article]:not([hidden])')).toHaveLength(1);input.value='zznonexistent';input.dispatchEvent(new dom.window.Event('input'));expect((root.querySelector('[data-empty]') as HTMLElement).hidden).toBe(false);});
 const paths=readdirSync('public/insights').filter(x=>x.endsWith('.html')).map(x=>'/insights/'+x);
 it('provides unique metadata, valid JSON-LD, sitemap entries and resolved local links',()=>{
  const sitemap=readFileSync('public/sitemap.xml','utf8'),titles=new Set(),descriptions=new Set();
  for(const path of paths){const doc=new JSDOM(readFileSync('public'+path,'utf8')).window.document;expect(doc.querySelectorAll('h1'),path).toHaveLength(1);expect(titles.has(doc.title),path).toBe(false);titles.add(doc.title);const desc=doc.querySelector('meta[name=description]')!.getAttribute('content');expect(descriptions.has(desc),path).toBe(false);descriptions.add(desc);expect(doc.querySelector('link[rel=canonical]')!.getAttribute('href')).toBe('https://alexela-passion-to-profit.vercel.app'+path);expect(sitemap).toContain('<loc>https://alexela-passion-to-profit.vercel.app'+path+'</loc>');expect(()=>JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)).not.toThrow();
   for(const a of doc.querySelectorAll('a[href],img[src],script[src],link[rel=stylesheet]')){const href=a.getAttribute('href')||a.getAttribute('src')!;if(href.startsWith('#')){expect(doc.getElementById(href.slice(1)),path+' '+href).toBeTruthy();continue;}if(!href.startsWith('/')||href.startsWith('/#'))continue;expect(existsSync('public'+href.split(/[?#]/)[0]),path+' '+href).toBe(true);}
  }
 });
 it('preserves the entire previous article message',()=>{const original=new JSDOM(readFileSync('scripts/insights/original-premium-pricing.html','utf8')).window.document.body.textContent!.replace(/\s+/g,' ').trim();const current=new JSDOM(readFileSync('public/insights/premium-pricing-strategy.html','utf8')).window.document.querySelector('#original-perspective')!.textContent!.replace(/\s+/g,' ').trim();expect(current).toBe(original);});
 it('regenerates the committed editorial pages without drift',()=>{const before=paths.map(p=>readFileSync('public'+p,'utf8'));execFileSync(process.execPath,['scripts/insights/build.mjs']);paths.forEach((p,i)=>expect(readFileSync('public'+p,'utf8')).toBe(before[i]));});
});

describe('dedicated service sitemap',()=>{it('only advertises files with dedicated service content',()=>{const xml=readFileSync('public/seo/sitemap-services.xml','utf8');for(const match of xml.matchAll(/<loc>https:\/\/alexela-passion-to-profit\.vercel\.app([^<]+)<\/loc>/g)){expect(existsSync('public'+match[1]),match[1]).toBe(true);expect(match[1]).toMatch(/\.html$/);}});});
