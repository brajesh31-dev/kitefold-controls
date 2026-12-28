import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(new URL('..',import.meta.url).pathname),catalog=JSON.parse(await readFile(resolve(root,'catalog.json'),'utf8'));
const mime={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.json':'application/json','.webp':'image/webp'};
const server=createServer(async(req,res)=>{if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}try{let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(path===root)path=resolve(root,'index.html');if(!path.startsWith(root+sep))throw Error('Invalid path');let b=await readFile(path);res.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});res.end(b)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const widths=process.env.KITE_WIDTH?[Number(process.env.KITE_WIDTH)]:[930,390,320],motions=process.env.KITE_MOTION?[process.env.KITE_MOTION]:['no-preference','reduce'];
let browser;
try{
 browser=await chromium.launch({headless:true,...(process.env.KITE_CHROMIUM?{executablePath:process.env.KITE_CHROMIUM}:{})});
 for(const width of widths)for(const reducedMotion of motions){
   const p=await browser.newPage({viewport:{width,height:800},reducedMotion});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(n=>document.querySelector('#count').textContent.includes(n+' of '+n+' live'),catalog.length,{timeout:120000});
   const all=await p.evaluate(async()=>{let out=[];for(const c of document.querySelectorAll('.control-card')){const host=c.querySelector('.bench')?.firstElementChild;const root=host?.shadowRoot;if(!root){out.push({id:c.id,missing:true});continue}for(const img of root.querySelectorAll('img')){try{await img.decode()}catch{out.push({id:c.id,image:img.getAttribute('alt')||'decorative'})}}const b=host.getBoundingClientRect();if(host.scrollWidth>host.clientWidth+2||b.right>innerWidth+1)out.push({id:c.id,width:host.clientWidth,scroll:host.scrollWidth,right:b.right});}return {count:document.querySelectorAll('.control-card').length,doc:document.documentElement.scrollWidth,width:innerWidth,issues:out}});
   assert.equal(all.count,catalog.length);assert.ok(all.doc<=width+1,'Page horizontal overflow '+JSON.stringify(all));assert.deepEqual(all.issues,[],'Control overflow or missing artwork: '+JSON.stringify(all.issues));
   await p.locator('#search').fill('Numeric Step Validation');assert.equal(await p.locator('.control-card:visible').count(),1);
   const n=p.locator('#control-numeric-step-validation');await n.locator('input').fill('26');assert.equal(await n.locator('input').evaluate(e=>e.validity.stepMismatch),true);await n.locator('select').selectOption('2');assert.equal(await n.locator('input').evaluate(e=>e.validity.valid),true);await n.getByRole('button',{name:'Reset',exact:true}).click();assert.equal(await n.locator('input').inputValue(),'25');
   await p.locator('#reset').click();assert.equal(await p.locator('.control-card:visible').count(),catalog.length);
   const f=p.locator('#control-field-swap');await f.getByRole('button',{name:'Swap origin and destination'}).click();assert.equal(await f.getByRole('textbox',{name:'Origin'}).inputValue(),'Lake Road');await f.getByRole('button',{name:'Swap origin and destination'}).press('Enter');assert.equal(await f.getByRole('textbox',{name:'Origin'}).inputValue(),'Hill Station');
   const m=p.locator('#control-multi-choice-limit');await m.getByRole('checkbox',{name:'Lake'}).check();await m.getByRole('checkbox',{name:'Rail'}).check();assert.equal(await m.getByRole('checkbox',{name:'Museum'}).isDisabled(),true);await m.getByRole('checkbox',{name:'Lake'}).uncheck();assert.equal(await m.getByRole('checkbox',{name:'Museum'}).isEnabled(),true);
   await p.locator('#group').selectOption('Ranges');assert.equal(await p.locator('.control-card:visible').count(),catalog.filter(x=>x.group==='Ranges').length);await p.locator('#reset').click();
   assert.deepEqual(errors,[]);console.log(width+' '+reducedMotion+' · '+catalog.length+' decoded control hosts, no horizontal overflow, gallery filters and representative behavior passed');await p.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r))}
