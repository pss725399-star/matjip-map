// 깃허브 서버에서 네이버 목록을 끝까지 받을 수 있는지 시험
import { chromium, devices } from 'playwright';
const POINTS=[['두류',128.5465,35.8456]];
const QS=['음식점'];
const hv=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742000*Math.asin(Math.sqrt(h))};
const num=v=>parseFloat(String(v??'').replace(/,/g,''))||0;
const walk=(o,f,d=0)=>{if(!o||typeof o!=='object'||d>40)return;f(o);for(const k in o)walk(o[k],f,d+1)};
const br=await chromium.launch();
const ctx=await br.newContext({...devices['Pixel 7'],locale:'ko-KR',timezoneId:'Asia/Seoul'});
let ip='?';try{const p0=await ctx.newPage();await p0.goto('https://api.ipify.org');ip=await p0.textContent('body');await p0.close()}catch(e){}
console.log('SERVER_IP',ip);
const ALL=new Map();
for(const [pn,X,Y] of POINTS){for(const Q of QS){
  const page=await ctx.newPage();const t0=Date.now();let pages=0,bad=[],got=0;const seen=new Set();
  const gq=[];page.on('requestfailed',r=>{if(/graphql/.test(r.url()))gq.push('FAIL '+(r.failure()||{}).errorText)});
  page.on('response',async r=>{const u=r.url();if(!/graphql/.test(u))return;{const pd0=r.request().postData()||'';const op=(/"operationName":"(\w+)"/.exec(pd0)||[])[1];gq.push(r.status()+' '+op+' '+((/"start":(\d+)/.exec(pd0)||[])[1]||''))}const pd=r.request().postData()||'';if(!/getRestaurants|placeList/.test(pd))return;
    if(r.status()!==200){bad.push(r.status());return}
    try{const j=await r.json();const arr=[];walk(j,o=>{if(o.id&&o.name&&(o.x||o.y)&&!Array.isArray(o))arr.push(o)});pages++;
      for(const o of arr){if(seen.has(o.id))continue;seen.add(o.id);ALL.set(o.id,{n:o.name,x:num(o.x),y:num(o.y),rc:num(o.visitorReviewCount),sc:o.visitorReviewScore})}
      const m=/"start":(\d+)/.exec(pd);console.log(`  ${pn}/${Q} page start=${m?m[1]:'?'} -> ${arr.length}`)}catch(e){bad.push('json')}});
  let status='?',title='';
  try{const resp=await page.goto(`https://m.place.naver.com/restaurant/list?query=${encodeURIComponent(Q)}&x=${X}&y=${Y}`,{waitUntil:'domcontentloaded',timeout:30000});status=resp?resp.status():'?';title=await page.title()}catch(e){status='ERR '+e.message.slice(0,80)}
  await page.waitForTimeout(2500);
  const ssr=await page.evaluate(()=>{const s=window.__APOLLO_STATE__;if(!s)return -1;return Object.values(s).filter(v=>v&&v.id&&v.name&&v.x&&'visitorReviewScore' in v).length}).catch(()=>-2);
  const body=(await page.content().catch(()=>'')).slice(0,20000);
  const cap=/captcha|자동입력|보안문자|비정상적인|일시적으로 제한/i.test(body);
  let idle=0,last=0,k=0;
  for(k=0;k<45&&idle<5;k++){
    await page.evaluate(()=>{window.scrollTo(0,document.documentElement.scrollHeight);document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+60){const oy=getComputedStyle(e).overflowY;if(oy==='auto'||oy==='scroll')e.scrollTop=e.scrollHeight}})}).catch(()=>{});
    await page.mouse.wheel(0,3000).catch(()=>{});
    await page.waitForTimeout(1000);
    if(pages>last){last=pages;idle=0}else idle++;
    if(bad.length>=3)break;
  }
  console.log('GQ '+JSON.stringify(gq));
  console.log('TEXT '+JSON.stringify((await page.evaluate(()=>document.body.innerText).catch(()=>'')).slice(0,400)));
  console.log('SH '+(await page.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,scrollY].join(',')).catch(()=>'')));
  await page.screenshot({path:'shot.png'}).catch(()=>{});
  const ds=[...seen].map(id=>{const o=ALL.get(id);return hv(Y,X,o.y,o.x)}).sort((a,b)=>a-b);
  console.log(`RESULT ${pn}/${Q}: http=${status} title="${title}" ssr=${ssr} captcha=${cap} pages=${pages} places=${seen.size} bad=${JSON.stringify(bad)} scrolls=${k} sec=${Math.round((Date.now()-t0)/1000)} within1km=${ds.filter(d=>d<=1000).length} max=${Math.round(ds[ds.length-1]||0)}m`);
  await page.close();
}}
const arr=[...ALL.values()];
console.log(`TOTAL unique=${arr.length} rated=${arr.filter(o=>num(o.sc)>0).length} bokja=${arr.some(o=>/복자/.test(o.n))}`);
await br.close();
