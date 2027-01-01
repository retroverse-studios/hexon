// Plays the built page in Chrome, in two sizes of window, and leaves pictures: pnpm build, then node tests/look.mjs OUT
// Set CHROME to its path if it is elsewhere. It stops with an error if anything is wrong.
import http from 'node:http'; import { fileURLToPath } from 'node:url'; import nodePath from 'node:path';
import { spawn } from 'node:child_process'; import fs from 'node:fs';
const out=process.argv[2];
const SIZES={wide:[1280,850],phone:[390,844]}, only=process.env.SIZE;
if(!only){const d=await Promise.all(Object.keys(SIZES).map(SIZE=>new Promise(r=>spawn(process.execPath,process.argv.slice(1),{stdio:'inherit',env:{...process.env,SIZE}}).on('exit',r))));process.exit(d.some(Boolean)?1:0)}
const [w,h]=SIZES[only], nap=n=>new Promise(r=>setTimeout(r,n)), dir=fs.mkdtempSync(out+'/chrome-');
const c=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});
setTimeout(()=>{console.log('BAD  timeout');c.kill();process.exit(1)},55000).unref();
const url=await new Promise(r=>{let s='';c.stderr.on('data',d=>{s+=d;const m=s.match(/ws:\/\/\S+/);if(m)r(m[0])})}), base=url.replace('ws:','http:').replace(/\/devtools.*/,'');
let bad=0; const ok=(t,x)=>{console.log(t?'ok  ':'BAD ',only,x);if(!t)bad++};
const t=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json(), ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const wait=new Map(), errs=[]; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)wait.get(m.id)?.(m);if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push(m.params.args.map(a=>a.value).join(' '))};
const send=(method,params={})=>new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method,params}))}), ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result.exceptionDetails?'ERR '+r.result.exceptionDetails.exception?.description:r.result.result?.value};
const shot=async n=>fs.writeFileSync(`${out}/${only}-${n}.png`,Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:w,height:await ev('document.documentElement.scrollHeight'),scale:1}})).result.data,'base64'));
const until=async(x,n=250)=>{for(let k=0;k<n;k++){if(await ev(x)===true)return true;await nap(150)}return false};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});

const root=fileURLToPath(new URL(process.env.DIST??'../dist/',import.meta.url)), KIND={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const f=nodePath.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':KIND[nodePath.extname(f)]??'application/octet-stream'});r.end(b)})});
await new Promise(r=>server.listen(0,'127.0.0.1',r)); const site=`http://127.0.0.1:${server.address().port}/`;
const fits=async x=>ok(await ev('document.documentElement.scrollWidth')<=w,x+' fits the window');
const press=t=>ev(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(t)}).click()`);
const go=async(u,x)=>{await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:u});ok(await until(`!!document.querySelector('${x}')`),x+' opens');await nap(300)};
const tell=async v=>{await ev(`(()=>{const s=document.querySelector('.who select');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(v)});s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await until(`document.querySelector('.says').getAttribute('aria-busy')==='false'`);await nap(120)};
const says=()=>ev(`document.querySelector('.words').innerText`), chosen=()=>ev(`document.querySelector('.who select').value`);
const paper=async x=>{const pdf=Buffer.from((await send('Page.printToPDF',{preferCSSPageSize:true})).result.data,'base64');fs.writeFileSync(`${out}/${only}-paper.pdf`,pdf);ok((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)??[]).length===1,x+' prints on one sheet')};
// the front, and a reading with three coins
await go(site,'.ways .go'); await fits('the front'); await press('Throw three coins'); await nap(200);
await fits('the coins'); await shot('coins');
// a link from the cartridge, and every voice on the same lines
await go(site+'#7777792','.words'); await until('!!document.querySelector(".words").innerText'); ok(await chosen()==='funny','the cartridge’s code opens in its own words');
const who=await ev(`[...document.querySelectorAll('.who option')].map(o=>o.value)`), name=await ev(`document.querySelector('.says h1').innerText`), heard=new Set(); let same=true,wide='',links=true;
for(const v of who){await tell(v);heard.add(await says());same&&=await ev(`document.querySelector('.says h1').innerText`)===name;if(await ev('document.documentElement.scrollWidth')>w)wide+=v+' ';const at=await ev('location.hash');links&&=['warm','funny','serious'].includes(v)?/^#\d{7}$/.test(at):at==='#7777793-'+v}
ok(who.length===13&&heard.size===13&&same&&!wide,'thirteen voices tell the same figure in words of their own '+wide); ok(links,'and each has a link');
await tell('pirate'); await shot('pirate'); const said0=await says(); ok(await ev(`document.querySelector('.more').innerText.length`)>150,'the longer words follow'); 
await ev(`document.querySelector('.moving .go').click()`); await nap(900); await shot('turned'); ok((await says()).length>20&&(await says())!==said0,'what it turns into is told too'); await press('Back to the first figure'); await nap(200);
await ev(`document.querySelector('.keep .go').click()`); await nap(200); ok(/Saved/.test(await ev(`document.querySelector('.keep [role=status]').innerText`)),'it saves'); await paper('a pirate’s reading');
const link=await ev('location.href'), said=await says(); await tell('grandma'); await go(link,'.words'); await until('!!document.querySelector(".words").innerText'); ok(await chosen()==='pirate'&&await says()===said,'a pirate’s link opens with the pirate');
await go(site,'.shelf li'); await ev(`document.querySelector('.shelf .open, .shelf li button').click()`); await until('!!document.querySelector(".words")?.innerText'); ok(await chosen()==='pirate','and so does the saved one');
// a figure's own page, in the voice that was chosen last
await go(site+'#figure-50','.one .words'); await until('!!document.querySelector(".words").innerText'); ok(await chosen()==='grandma','the last voice that was chosen is remembered'); await fits('a figure’s page'); await shot('figure');
ok(!errs.length,'no errors '+errs.join('; ')); ws.close();c.kill();server.close();await nap(200);fs.rmSync(dir,{recursive:true,force:true,maxRetries:5});process.exit(bad?1:0);
