(async()=>{
if(window.__probeRan)return;window.__probeRan=1;
const D=document,W=window,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const U=new URL(location.href);
const hasBridge=typeof W.Probe!=='undefined';
const KEY='__probe2';

// ---------- 화면 ----------
const box=D.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fff;color:#111;font:12px/1.5 monospace;overflow:auto;padding:10px;white-space:pre-wrap;word-break:break-all;pointer-events:none;opacity:.95';
const bar=D.createElement('div');bar.style.cssText='position:sticky;top:0;background:#fff;padding:4px 0 8px;display:flex;gap:8px;align-items:center;pointer-events:auto';
const st=D.createElement('b');st.style.cssText='flex:1;font:700 15px sans-serif;color:#e8590c';st.textContent='시험 중...';
const cp=D.createElement('button');cp.textContent='결과 복사';cp.style.cssText='font:700 15px sans-serif;padding:10px 14px;border:0;border-radius:8px;background:#ff6b35;color:#fff';
bar.appendChild(st);bar.appendChild(cp);
const pre=D.createElement('div');box.appendChild(bar);box.appendChild(pre);
let S=null;const cur=[];
const show=()=>{pre.textContent=(S?S.rep:[]).concat(cur).join('\n')};
const log=s=>{cur.push(String(s));show()};
cp.onclick=()=>{const t='[맛집시험2 결과]\n'+(S?S.rep:[]).concat(cur).join('\n');if(hasBridge)W.Probe.copy(t.slice(0,12000));else{try{navigator.clipboard.writeText(t)}catch(_){}}};
(D.body||D.documentElement).appendChild(box);

const LU=(q,x,y)=>location.origin+'/restaurant/list?query='+encodeURIComponent(q)+'&x='+x+'&y='+y;
let x=U.searchParams.get('x'),y=U.searchParams.get('y');

// ---------- 처음 시작: 위치 잡고 상태 초기화 ----------
if(!x||!y){
  try{sessionStorage.removeItem(KEY)}catch(_){}
  st.textContent='위치 찾는 중...';
  try{const c=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(p=>ok(p.coords),no,{enableHighAccuracy:true,timeout:15000,maximumAge:0}));
    const s0={qs:['음식점','술집'],i:0,t0:Date.now(),all:{},rep:['위치 '+c.longitude.toFixed(6)+','+c.latitude.toFixed(6)+' | 앱연결 '+(hasBridge?'O':'X')]};
    sessionStorage.setItem(KEY,JSON.stringify(s0));
    location.replace(LU(s0.qs[0],c.longitude.toFixed(6),c.latitude.toFixed(6)));}
  catch(e){st.textContent='위치 실패';log('위치 실패: '+e.message+' → 위치 권한 켜고 다시 열어주세요')}
  return;
}
try{S=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(_){S=null}
if(!S){S={qs:['음식점','술집'],i:0,t0:Date.now(),all:{},rep:['위치 '+x+','+y]}}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(S))}catch(e){log('저장 실패 '+e.message)}};
const X=+x,Y=+y;
const hv=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*6371000*Math.asin(Math.sqrt(h))};
const num=v=>parseFloat(String(v==null?'':v).replace(/,/g,''))||0;

if(S.i>=S.qs.length){summary();return}
const Q=S.qs[S.i];
if(U.searchParams.get('query')!==Q){location.replace(LU(Q,x,y));return}
show();

// ---------- 가로채기 ----------
const walk=(o,f,d=0)=>{if(!o||typeof o!=='object'||d>40)return;f(o);for(const k in o)walk(o[k],f,d+1)};
const pick=j=>{const r=[];walk(j,o=>{if(o.id&&o.name&&(o.x||o.y)&&!Array.isArray(o))r.push(o)});return r};
const md=a=>{if(!a.length)return 0;const s=a.slice().sort((p,q)=>p-q);return Math.round(s[s.length>>1])};
let pages=0,gotNew=0,bad=0;
const take=(arr,label)=>{let a=0;const ds=[];for(const o of arr){const d=hv(Y,X,num(o.y),num(o.x));ds.push(d);if(!S.all[o.id]){a++;S.all[o.id]=[o.name,+(+o.x).toFixed(6),+(+o.y).toFixed(6),num(o.visitorReviewCount),o.visitorReviewScore==null?null:num(o.visitorReviewScore),Q]}}
  gotNew+=a;if(label)log(label+' '+arr.length+'곳(새 '+a+') · 거리 '+Math.round(Math.min(...ds))+'~'+Math.round(Math.max(...ds))+'m · 중간 '+md(ds)+'m');return a};
const onResp=(url,body,status,text)=>{if(!/graphql/i.test(url))return;let j=null;try{j=JSON.parse(text)}catch(_){}
  if(status!==200){bad++;log('  ⚠ 응답 '+status+' '+String(text).slice(0,80).replace(/\s+/g,' '));return}
  if(!/getRestaurants|placeList|restaurantList/.test(body||''))return;
  const arr=pick(j);if(!arr.length)return;pages++;let s='?';const m=/"start":(\d+)/.exec(body||'');if(m)s=m[1];
  take(arr,'  페이지 start='+s+' →')};
const of=W.fetch;
W.fetch=async function(i,o){const url=typeof i==='string'?i:(i&&i.url)||'';const r=await of.apply(this,arguments);
  if(/graphql/i.test(url)){try{const t=await r.clone().text();onResp(url,o&&typeof o.body==='string'?o.body:'',r.status,t)}catch(_){}}return r};
const XO=XMLHttpRequest.prototype.open,XS=XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.open=function(m,u){this.__u=String(u);return XO.apply(this,arguments)};
XMLHttpRequest.prototype.send=function(b){if(/graphql/i.test(this.__u||'')){const u=this.__u;this.addEventListener('load',()=>{try{onResp(u,typeof b==='string'?b:'',this.status,this.responseText||'')}catch(_){}})}return XS.apply(this,arguments)};

// ---------- 처음 화면에 있던 것 ----------
log('\n== '+Q+' ==');
try{const t0=D.documentElement.innerHTML;const i=t0.indexOf('__APOLLO_STATE__');let n=0;
  let st0=W.__APOLLO_STATE__;if(!st0&&i>=0){try{const j=t0.indexOf('{',i);let d=0,qs=0,es=0,kk=j;for(;kk<t0.length;kk++){const c=t0[kk];if(qs){if(es)es=0;else if(c==='\\')es=1;else if(c==='"')qs=0}else if(c==='"')qs=1;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}st0=JSON.parse(t0.slice(j,kk+1))}catch(_){}}if(st0){const arr=Object.values(st0).filter(v=>v&&v.id&&v.name&&v.x&&'visitorReviewScore' in v);n=arr.length;if(arr.length)take(arr,'  첫 화면 →')}
  if(!n)log('  첫 화면 데이터 못 읽음'+(i<0?'(없음)':''))}catch(e){log('  첫 화면 오류 '+e.message)}

// ---------- 끝까지 내리기 ----------
st.textContent='['+Q+'] 끝까지 내리는 중...';
const t1=Date.now();let idle=0,k=0,lastPages=0;
for(k=0;k<80&&idle<6;k++){
  try{W.scrollTo(0,D.documentElement.scrollHeight);
    D.querySelectorAll('*').forEach(e=>{if(e!==box&&!box.contains(e)&&e.scrollHeight>e.clientHeight+60){const oy=getComputedStyle(e).overflowY;if(oy==='auto'||oy==='scroll')e.scrollTop=e.scrollHeight}});
    D.querySelectorAll('a,button,[role=button]').forEach(e=>{if(box.contains(e))return;const tx=(e.textContent||'').trim();const h=e.getAttribute('href');if(/^(펼쳐서 )?더보기$/.test(tx)&&(!h||h==='#'||h.startsWith('javascript')))e.click()})}catch(_){}
  await sleep(1200);
  if(pages>lastPages){lastPages=pages;idle=0}else idle++;
  st.textContent='['+Q+'] 내리는 중 '+(k+1)+'회 · '+Object.keys(S.all).length+'곳';
  if(bad>=3){log('  ⚠ 거절이 반복돼서 멈춤');break}
}
const qn=Object.values(S.all).filter(v=>v[5]===Q).length;
log('  → '+Q+': 페이지 '+pages+'개 · 새로 '+gotNew+'곳 · 내린 횟수 '+k+' · '+Math.round((Date.now()-t1)/1000)+'초'+(bad?' · 거절 '+bad:''));
S.rep=S.rep.concat(cur);S.i++;save();
if(S.i<S.qs.length){st.textContent='다음 검색으로 이동...';await sleep(800);location.replace(LU(S.qs[S.i],x,y));return}
cur.length=0;summary();

function summary(){
  const arr=Object.values(S.all).map(v=>({name:v[0],x:v[1],y:v[2],rc:v[3],sc:v[4],q:v[5],d:hv(+y,+x,v[2],v[1])}));
  const within=m=>arr.filter(o=>o.d<=m).length;
  const ds=arr.map(o=>o.d).sort((a,b)=>a-b);
  const L=[];
  L.push('\n== 요약 ==');
  L.push('전부 '+arr.length+'곳 · 별점 있는 곳 '+arr.filter(o=>o.sc).length+' · 총 '+Math.round((Date.now()-S.t0)/1000)+'초');
  if(arr.length){
    L.push('300m 안 '+within(300)+' · 500m 안 '+within(500)+' · 1km 안 '+within(1000)+' · 1.5km 안 '+within(1500)+' · 2km 안 '+within(2000)+' · 3km 넘음 '+arr.filter(o=>o.d>3000).length);
    L.push('가장 가까운 '+Math.round(ds[0])+'m · 가장 먼 '+Math.round(ds[ds.length-1])+'m');
    const bk=arr.filter(o=>/복자/.test(o.name));
    L.push('복자갈비: '+(bk.length?bk.map(o=>o.name+' '+Math.round(o.d)+'m 리뷰'+o.rc).join(', '):'없음'));
    L.push('500m 안 리뷰 적은 집 예: '+arr.filter(o=>o.d<=500).sort((a,b)=>a.rc-b.rc).slice(0,5).map(o=>o.name+'('+o.rc+')').join(', '));
    L.push('리뷰 많은 순 5: '+arr.slice().sort((a,b)=>b.rc-a.rc).slice(0,5).map(o=>o.name+'('+o.rc+')').join(', '));
  }
  S.rep=S.rep.concat(L);save();show();box.style.pointerEvents='auto';box.style.opacity='1';
  st.textContent='끝! 결과 복사 눌러서 보내주세요';
}
})();
