import { chromium, devices } from 'playwright';
import zlib from 'zlib';
const X=128.5465,Y=35.8456;
const br=await chromium.launch();
const ctx=await br.newContext({...devices['Pixel 7'],locale:'ko-KR'});
const page=await ctx.newPage();
let tot=0,cnt=0,doc=0,js=0,img=0,other=0;
page.on('requestfinished',async r=>{try{const s=await r.sizes();const b=s.responseBodySize+s.responseHeadersSize;tot+=b;cnt++;const t=r.resourceType();if(t==='document')doc+=b;else if(t==='script')js+=b;else if(t==='image')img+=b;else other+=b}catch(e){}});
const reset=()=>{tot=cnt=doc=js=img=other=0};
const mb=b=>(b/1048576).toFixed(2)+'MB';
const show=l=>console.log(`MEASURE ${l}: total=${mb(tot)} req=${cnt} html=${mb(doc)} js=${mb(js)} img=${mb(img)} other=${mb(other)}`);
const box=km=>{const dx=km/2/90.2,dy=km/2/111.0;return [X-dx,Y-dy,X+dx,Y+dy].map(v=>v.toFixed(6)).join('%3B')};
const L=(q,b)=>`https://m.place.naver.com/restaurant/list?query=${encodeURIComponent(q)}&x=${X}&y=${Y}`+(b?'&bounds='+b:'');
reset();await page.goto(L('음식점'),{waitUntil:'networkidle',timeout:60000}).catch(()=>{});show('첫 방문(캐시 없음)');
reset();await page.goto(L('술집'),{waitUntil:'networkidle',timeout:60000}).catch(()=>{});show('두번째 방문(캐시 있음)');
// 이미지 막기(앱 뒤 브라우저와 같게)
await ctx.route('**/*',r=>r.request().resourceType()==='image'?r.abort():r.continue());
reset();await page.goto(L('카페'),{waitUntil:'networkidle',timeout:60000}).catch(()=>{});show('세번째(캐시+이미지차단)');
for(const [n,b] of [['칸3km',box(3)],['칸3km-2',box(3.2)]]){reset();await page.goto(L('음식점',b),{waitUntil:'networkidle',timeout:60000}).catch(()=>{});show('영역칸 '+n)}
// 첫화면 HTML 직접 받아 압축률 계산
const res=await ctx.request.get(L('음식점',box(3)));const html=await res.text();
const i=html.indexOf('__APOLLO_STATE__');let j=html.indexOf('{',i),d=0,q=0,e=0,k=j;for(;k<html.length;k++){const c=html[k];if(q){if(e)e=0;else if(c==='\\')e=1;else if(c==='"')q=0}else if(c==='"')q=1;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}
const js0=html.slice(j,k+1);const st=JSON.parse(js0);const n=Object.values(st).filter(v=>v&&v.id&&v.name&&v.x&&'visitorReviewScore' in v).length;
const raw=Buffer.byteLength(js0),gz=zlib.gzipSync(js0).length,brl=zlib.brotliCompressSync(js0).length;
console.log(`MEASURE 데이터압축: 가게 ${n}곳 원본=${(raw/1024).toFixed(0)}KB gzip=${(gz/1024).toFixed(0)}KB brotli=${(brl/1024).toFixed(0)}KB 비율=${(raw/gz).toFixed(1)}배 HTML전체=${(Buffer.byteLength(html)/1024).toFixed(0)}KB 응답헤더인코딩=${res.headers()['content-encoding']||'없음'}`);
await br.close();
