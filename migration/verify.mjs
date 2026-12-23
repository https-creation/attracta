import assert from 'node:assert/strict';
import {parse} from 'node-html-parser';
import {readFile,readdir,stat,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:3000';
async function files(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await files(p));else out.push(p)}return out}
const entries=[];for(const f of await files('src/content'))if(f.endsWith('.json'))entries.push(JSON.parse(await readFile(f,'utf8')));
const report={pages:entries.length,projects:entries.filter(e=>e.path.startsWith('/projects/')&&e.path!='/projects/').length,journal:entries.filter(e=>e.path.startsWith('/journal/')&&e.path!='/journal/').length,viewports:[],checks:[]};
assert.equal(report.projects,19);assert.equal(report.journal,14);
const redirects=JSON.parse(await readFile('src/data/redirects.json','utf8'));
const routes=new Set([...entries.map(e=>e.path),...Object.keys(redirects)]);
for(const entry of entries){
 const html=await readFile(join('dist',entry.path,'index.html'),'utf8'),doc=parse(html);
 assert(doc.querySelector('meta[name=robots]')?.getAttribute('content')?.includes('noindex'),entry.path+' missing noindex');
 assert.equal(doc.querySelector('link[rel=canonical]')?.getAttribute('href'),entry.canonical);
 for(const script of doc.querySelectorAll('script')){assert(script.getAttribute('src')?.startsWith('/_astro/'),entry.path+' unexpected script')}
 for(const el of doc.querySelectorAll('*'))for(const key of Object.keys(el.attributes))assert(!/^on/i.test(key),'Executable HTML attribute '+key);
 for(const el of doc.querySelectorAll('img[src],video[src],source[src],link[rel=stylesheet],script[src]')){
  const src=el.getAttribute('src')||el.getAttribute('href');assert(src?.startsWith('/'),`${entry.path} remote resource ${src}`);await stat(join('dist',decodeURI(src.split('?')[0])));
 }
 for(const a of doc.querySelectorAll('a[href]')){const href=a.getAttribute('href');if(!href.startsWith('/')||href.startsWith('//'))continue;const u=new URL(href,'https://attracta.co.jp');const path=decodeURI(u.pathname);if(path.startsWith('/assets/'))await stat(join('dist',path));else assert(routes.has(path),`${entry.path} broken internal link ${href}`);}
 for(const stylesheet of entry.stylesheets){const css=await readFile('public'+stylesheet,'utf8');for(const m of css.matchAll(/url\(\s*['"]?([^)'"\s]+)['"]?\s*\)/g)){if(/^(data:|#)/.test(m[1]))continue;assert(m[1].startsWith('/assets/'),'Nonlocal CSS asset '+m[1]);await stat('public'+m[1].split(/[?#]/)[0]);}}
}
report.checks.push('All generated content routes: noindex, canonical, safe scripts, local assets, internal links');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const width of [1440,768,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))external.push(r.url())});
  for(const path of ['/','/projects/','/journal/','/about/','/contact/','/projects/mw-inc-roboticshouse/','/journal/work-flow-interior/']){
   console.log('Browser check',width,path);const response=await page.goto(base+encodeURI(path),{waitUntil:'networkidle'});assert.equal(response.status(),200,path);
   await page.locator('img[src]').evaluateAll(images=>images.forEach(i=>i.loading='eager'));await page.waitForFunction(()=>[...document.querySelectorAll('img[src]')].every(i=>i.complete)&&document.fonts.status==='loaded');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${width} ${path} horizontal overflow`);
   const broken=await page.locator('img[src]').evaluateAll(images=>images.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src));assert.deepEqual(broken,[],`${width} ${path} broken images`);
   if(path==='/'){assert(await page.locator(width<740?'.wp-block-cover':'.hero-fullscreen').isVisible());const video=page.locator('video');if(width<740){await video.evaluate(v=>v.load());await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2)}}
  }
  await page.goto(base+'/projects/',{waitUntil:'networkidle'});await page.locator('.vp-filter a[data-vp-filter=branding]').click();const filtered=page.locator('.vp-portfolio__item-wrap:visible');assert.equal(await filtered.count(),3);assert.equal(new URL(page.url()).searchParams.get('vp_filter'),'category:branding');await page.goBack();assert.equal(await page.locator('.vp-portfolio__item-wrap:visible').count(),19);
  if(width===390){const open=page.locator('.wp-block-navigation__responsive-container-open');await open.click();await page.getByRole('dialog',{name:'メニュー',exact:true}).waitFor({state:'visible'});await page.waitForFunction(()=>document.activeElement?.closest('.wp-block-navigation__responsive-container.is-menu-open'));await page.keyboard.press('Escape');assert.equal(await open.getAttribute('aria-expanded'),'false');}
  await page.goto(base+'/contact/',{waitUntil:'networkidle'});assert(await page.locator('[data-preview-form] [type=submit]').isDisabled());
  assert.deepEqual(errors,[],`${width} runtime errors`);assert.deepEqual(external,[],`${width} external runtime requests`);
  report.viewports.push({width,result:'passed'});await page.close();
 }
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});await p.goto(base+'/',{waitUntil:'networkidle'});await p.locator('.slide-next').click();assert.equal(await p.locator('.static-slide-active').count(),1);assert.equal(await p.locator('.static-slider-controls button[aria-current=true]').textContent(),'2');
 await p.goto(base+'/projects/mw-inc-roboticshouse/',{waitUntil:'networkidle'});const image=p.locator('a[href^="/assets/"]').filter({has:p.locator('img')}).first();await image.click();assert(await p.locator('.static-lightbox').isVisible());await p.keyboard.press('Escape');assert(!await p.locator('.static-lightbox').isVisible());
 await p.goto(base+'/missing-preview-check/');assert.equal((await p.request.get(base+'/missing-preview-check/')).status(),404);
 await p.close();report.checks.push('Filters/history, mobile menu/Escape, disabled contact submission, hero navigation, image dialog/Escape, 404');
}finally{await browser.close()}
await mkdir('.cache',{recursive:true});await writeFile('migration/verification.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
