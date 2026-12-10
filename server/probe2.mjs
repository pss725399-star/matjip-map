// 한국 VPN 경유: 영역(칸) 검색을 끝까지 내리면 몇 곳 주는지 시험
import { chromium, devices } from 'playwright';
const X=128.5465,Y=35.8456; // 두류(주인님 위치 근처)
const hv=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742000*Math.asin(Math.sqrt(h))};
const num=v=>parseFloat(String(v??'').replace(/,/g,''))||0;
const walk=(o,f,d=0)=>{if(!o||typeof o!=='object'||d>40)return;f(o);for(const k in o)walk(o[k],f,d+1)};
const box=km=>{const dx=km/2/90.2,dy=km/2/111.0;return [X-dx,Y-dy,X+dx,Y+dy].map(v=>v.toFixed(6))};
const TESTS=[['중심검색',null,'음식점'],['칸3km',box(6),'음식점'],['칸1.5km',box(3),'음식점'],['칸0.7km',box(1.4),'음식점']];
const br=await chromium.launch();
const ctx=await br.newContext({...devices['Pixel 7'],locale:'ko-KR',timezoneId:'Asia/Seoul'});
for(const [name,bx,Q] of TESTS){
  const page=await ctx.newPage();const t0=Date.now();let pages=0;const bad=[],seen=new Map(),bodies=[];
  page.on('requestfailed',r=>{if(/graphql/.test(r.url()))bad.push('FAIL:'+((r.failure()||{}).errorText||''))});
  page.on('response',async r=>{if(!/graphql/.test(r.url()))return;const pd=r.request().postData()||'';if(!/getRestaurants|placeList/.test(pd))return;
    if(r.status()!==200){bad.push(r.status());return}
    try{const j=await r.json();const arr=[];walk(j,o=>{if(o.id&&o.name&&(o.x||o.y)&&!Array.isArray(o))arr.push(o)});pages++;if(bodies.length<1)bodies.push(pd.slice(0,400));
      for(const o of arr)if(!seen.has(o.id))seen.set(o.id,{n:o.name,x:num(o.x),y:num(o.y),rc:num(o.visitorReviewCount),sc:o.visitorReviewScore})}catch(e){bad.push('json')}});
  const url=`https://m.place.naver.com/restaurant/list?query=${encodeURIComponent(Q)}&x=${X}&y=${Y}`+(bx?'&bounds='+bx.join('%3B'):'');
  let st='?';try{const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:40000});st=r?r.status():'?'}catch(e){st='ERR'}
  await page.waitForTimeout(3000);
  const ssr=await page.evaluate(()=>{const s=window.__APOLLO_STATE__;if(!s)return[];return Object.values(s).filter(v=>v&&v.id&&v.name&&v.x&&'visitorReviewScore' in v).map(v=>[v.id,v.name,v.x,v.y,v.visitorReviewCount,v.visitorReviewScore])}).catch(()=>[]);
  for(const a of ssr)if(!seen.has(a[0]))seen.set(a[0],{n:a[1],x:num(a[2]),y:num(a[3]),rc:num(a[4]),sc:a[5]});
  let idle=0,last=0,k=0;
  for(k=0;k<60&&idle<6;k++){
    await page.evaluate(()=>{window.scrollTo(0,document.documentElement.scrollHeight);document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+60){const oy=getComputedStyle(e).overflowY;if(oy==='auto'||oy==='scroll')e.scrollTop=e.scrollHeight}})}).catch(()=>{});
    await page.mouse.wheel(0,3000).catch(()=>{});await page.waitForTimeout(1100);
    if(pages>last){last=pages;idle=0}else idle++;if(bad.length>=3)break}
  const arr=[...seen.values()].map(o=>({...o,d:hv(Y,X,o.y,o.x)}));
  const inb=bx?arr.filter(o=>o.x>=+bx[0]&&o.x<=+bx[2]&&o.y>=+bx[1]&&o.y<=+bx[3]).length:'-';
  const top=arr.slice().sort((a,b)=>b.rc-a.rc).slice(0,5).map(o=>o.n+'('+o.rc+')').join(', ');
  console.log(`RESULT ${name}: http=${st} ssr=${ssr.length} pages=${pages} places=${arr.length} 칸안=${inb} 1km안=${arr.filter(o=>o.d<=1000).length} 3km안=${arr.filter(o=>o.d<=3000).length} 최대=${Math.round(Math.max(0,...arr.map(o=>o.d)))}m 별점=${arr.filter(o=>num(o.sc)>0).length} 더포=${arr.some(o=>/더포/.test(o.n))} 복자=${arr.some(o=>/복자/.test(o.n))} bad=${JSON.stringify(bad)} sec=${Math.round((Date.now()-t0)/1000)}`);
  console.log(`  TOP ${top}`);
  if(bodies[0])console.log(`  BODY ${bodies[0].replace(/\\n/g,' ')}`);
  await page.close();
}
await br.close();
