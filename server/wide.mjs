// 10km 안 유명한 집: 칸 첫 화면만 받고, 꽉 차면 4등분
import { chromium, devices } from 'playwright';
const X=128.5465,Y=35.8456,R=10000;
const br=await chromium.launch();const ctx=await br.newContext({...devices['Pixel 7'],locale:'ko-KR'});
await ctx.route('**/*',r=>['image','font','media'].includes(r.request().resourceType())?r.abort():r.continue());
const hv=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742000*Math.asin(Math.sqrt(h))};
const num=v=>parseFloat(String(v??'').replace(/,/g,''))||0;
const KX=1/90.2,KY=1/111.0; // km -> deg
const ALL=new Map();let pages=0,bytes=0,fails=0,full=0;const t0=Date.now();
const fetchBox=async(b)=>{const url=`https://m.place.naver.com/restaurant/list?query=${encodeURIComponent('음식점')}&x=${((b[0]+b[2])/2).toFixed(6)}&y=${((b[1]+b[3])/2).toFixed(6)}&bounds=${b.map(v=>v.toFixed(6)).join('%3B')}`;
  const r=await ctx.request.get(url,{headers:{'accept-encoding':'gzip, deflate, br'}}).catch(()=>null);pages++;
  if(!r||r.status()!==200){fails++;return null}
  const body=await r.body();bytes+=Number(r.headers()['content-length']||0)||body.length/5;
  const t=body.toString();const i=t.indexOf('__APOLLO_STATE__');if(i<0){fails++;return null}
  let j=t.indexOf('{',i),d=0,q=0,e=0,k=j;for(;k<t.length;k++){const c=t[k];if(q){if(e)e=0;else if(c==='\\')e=1;else if(c==='"')q=0}else if(c==='"')q=1;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}
  const st=JSON.parse(t.slice(j,k+1));return Object.values(st).filter(v=>v&&v.id&&v.name&&v.x&&'visitorReviewScore' in v)};
let CAP=0;
const run=async(b,depth)=>{const it=await fetchBox(b);await new Promise(r=>setTimeout(r,700));if(!it)return;
  if(it.length>CAP)CAP=it.length;
  for(const v of it)if(!ALL.has(v.id))ALL.set(v.id,{n:v.name,x:num(v.x),y:num(v.y),rc:num(v.visitorReviewCount),c:v.category});
  if(it.length>=36&&depth<3){full++;const mx=(b[0]+b[2])/2,my=(b[1]+b[3])/2;for(const s of [[b[0],b[1],mx,my],[mx,b[1],b[2],my],[b[0],my,mx,b[3]],[mx,my,b[2],b[3]]])await run(s,depth+1)}};
const S=3;const n=Math.ceil(R/1000/S);
for(let a=-n;a<n;a++)for(let c=-n;c<n;c++){const x0=X+c*S*KX,y0=Y+a*S*KY,b=[x0,y0,x0+S*KX,y0+S*KY];
  const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;if(hv(Y,X,cy,cx)>R+S*700)continue;await run(b,0)}
const arr=[...ALL.values()].map(o=>({...o,d:hv(Y,X,o.y,o.x)}));
const has=s=>{const o=arr.find(o=>o.n.includes(s));return o?`${o.n}(${o.rc},${(o.d/1000).toFixed(1)}km)`:'없음'};
console.log(`WIDE pages=${pages} fails=${fails} 꽉찬칸=${full} 칸최대=${CAP} 가게=${arr.length} 10km안=${arr.filter(o=>o.d<=10000).length} 데이터≈${(bytes/1048576).toFixed(1)}MB 시간=${Math.round((Date.now()-t0)/1000)}초`);
console.log('WIDE 확인: '+['한라축산','앞산큰골집','더포','복자갈비','오쇼','바다와 두류','가든아리랑'].map(s=>s+'='+has(s)).join(' | '));
console.log('WIDE 리뷰순20: '+arr.filter(o=>o.d<=10000).sort((a,b)=>b.rc-a.rc).slice(0,20).map(o=>o.n+'('+o.rc+')').join(', '));
await br.close();
