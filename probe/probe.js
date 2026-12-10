(async()=>{
if(window.__probeRan)return;window.__probeRan=1;
const D=document,W=window,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const U=new URL(location.href);
const hasBridge=typeof W.Probe!=='undefined';

// ---------- 화면 ----------
const box=D.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fff;color:#111;font:12px/1.45 monospace;overflow:auto;padding:10px;white-space:pre-wrap;word-break:break-all';
const bar=D.createElement('div');bar.style.cssText='position:sticky;top:0;background:#fff;padding:4px 0 8px;display:flex;gap:8px;align-items:center';
const st=D.createElement('b');st.style.cssText='flex:1;font:700 15px sans-serif;color:#e8590c';st.textContent='시험 중...';
const cp=D.createElement('button');cp.textContent='결과 복사';cp.style.cssText='font:700 15px sans-serif;padding:10px 14px;border:0;border-radius:8px;background:#ff6b35;color:#fff';
bar.appendChild(st);bar.appendChild(cp);
const pre=D.createElement('div');box.appendChild(bar);box.appendChild(pre);
const out=[];const log=s=>{out.push(String(s));pre.textContent=out.join('\n')};
const cut=(s,n)=>{s=String(s==null?'':s);return s.length>n?s.slice(0,n)+'…('+s.length+'자)':s};
cp.onclick=()=>{const t='[맛집시험 결과]\n'+out.join('\n');if(hasBridge)W.Probe.copy(t.slice(0,12000));else{try{navigator.clipboard.writeText(t)}catch(_){}}};
(D.body||D.documentElement).appendChild(box);

// ---------- 위치 ----------
let x=U.searchParams.get('x'),y=U.searchParams.get('y');
if(!x||!y){
  st.textContent='위치 찾는 중...';
  try{const c=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(p=>ok(p.coords),no,{enableHighAccuracy:true,timeout:15000,maximumAge:0}));
    location.replace(location.origin+'/restaurant/list?query='+encodeURIComponent('음식점')+'&x='+c.longitude.toFixed(6)+'&y='+c.latitude.toFixed(6)+'&display=70');}
  catch(e){st.textContent='위치 실패';log('위치 실패: '+e.message+' → 위치 권한 켜고 다시 열어주세요')}
  return;
}
const X=+x,Y=+y;
const hv=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*6371000*Math.asin(Math.sqrt(h))};

// ---------- 공통 ----------
const ALL=new Map();
const walk=(o,f,d=0)=>{if(!o||typeof o!=='object'||d>40)return;f(o);for(const k in o)walk(o[k],f,d+1)};
const items=j=>{const r=[];let total=null;walk(j,o=>{if(o.id&&o.name&&(o.x||o.y)&&!Array.isArray(o))r.push(o);if(total==null&&typeof o.total==='number')total=o.total});return{r,total}};
const keep=arr=>{let a=0;for(const o of arr){if(!ALL.has(o.id)){a++;ALL.set(o.id,{name:o.name,x:+o.x,y:+o.y,rc:parseFloat(String(o.visitorReviewCount||'0').replace(/,/g,''))||0,sc:o.visitorReviewScore})}}return a};
const parseApollo=t=>{const i=t.indexOf('__APOLLO_STATE__');if(i<0)return null;const j=t.indexOf('{',i);let d=0,qs=0,es=0,k=j;for(;k<t.length;k++){const c=t[k];if(qs){if(es)es=0;else if(c==='\\')es=1;else if(c==='"')qs=0}else if(c==='"')qs=1;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}return JSON.parse(t.slice(j,k+1))};
const cntJson=t=>{try{const j=JSON.parse(t);return items(j)}catch(_){return{r:[],total:null}}};

log('위치 '+X+','+Y+' | 앱연결 '+(hasBridge?'O':'X'));
log('UA '+cut(navigator.userAgent,90));

// ---------- 요청 엿보기 설치 ----------
const CAP=[];
const of=W.fetch;
W.fetch=async function(i,o){const url=typeof i==='string'?i:(i&&i.url)||'';let hd={};try{new Headers((o&&o.headers)||(i&&i.headers)||{}).forEach((v,k)=>hd[k]=v)}catch(_){}
  const r=await of.apply(this,arguments);
  if(/graphql/i.test(url)){try{const t=await r.clone().text();const c=cntJson(t);CAP.push({via:'fetch',url,method:(o&&o.method)||'GET',body:o&&typeof o.body==='string'?o.body:'',hd,status:r.status,len:t.length,n:c.r.length,total:c.total})}catch(_){}}
  return r};
const XO=XMLHttpRequest.prototype.open,XS=XMLHttpRequest.prototype.send,XH=XMLHttpRequest.prototype.setRequestHeader;
XMLHttpRequest.prototype.open=function(m,u){this.__p={m,u:String(u),hd:{}};return XO.apply(this,arguments)};
XMLHttpRequest.prototype.setRequestHeader=function(k,v){if(this.__p)this.__p.hd[k]=v;return XH.apply(this,arguments)};
XMLHttpRequest.prototype.send=function(b){const p=this.__p;if(p&&/graphql/i.test(p.u)){this.addEventListener('load',()=>{try{const t=this.responseText||'';const c=cntJson(t);CAP.push({via:'xhr',url:p.u,method:p.m,body:typeof b==='string'?b:'',hd:p.hd,status:this.status,len:t.length,n:c.r.length,total:c.total})}catch(_){}})}return XS.apply(this,arguments)};

const LU=(disp,q)=>location.origin+'/restaurant/list?query='+encodeURIComponent(q||'음식점')+'&x='+x+'&y='+y+'&start=1&display='+disp;
let ROOTKEYS=[];

// ---------- 1. 지금 방식 ----------
log('\n== 1. 지금 앱 방식(화면 안 데이터) ==');
for(const disp of [70,100,300]){
  try{const t=await(await of(LU(disp),{credentials:'include'})).text();const s=parseApollo(t);
    if(!s){log('display='+disp+' → 데이터 없음 ('+t.length+'자) '+cut(t.replace(/\s+/g,' ').slice(0,120),120));continue}
    const n=Object.values(s).filter(v=>v&&v.id&&v.name&&v.x&&'visitorReviewScore' in v);keep(n);
    log('display='+disp+' → '+n.length+'곳');
    if(disp===70&&s.ROOT_QUERY){ROOTKEYS=Object.keys(s.ROOT_QUERY).filter(k=>k!=='__typename');ROOTKEYS.forEach(k=>log('  키: '+cut(k,500)))}
  }catch(e){log('display='+disp+' 오류 '+e.message)}
  await sleep(400);
}

// ---------- 2. 스크롤해서 네이버가 더 받아오는지 ----------
log('\n== 2. 목록 끝까지 내려보기 ==');
st.textContent='목록 내려보는 중...';
box.style.pointerEvents='none';box.style.opacity='0.92';
for(let k=0;k<14;k++){
  try{W.scrollTo(0,D.documentElement.scrollHeight);D.querySelectorAll('*').forEach(e=>{if(e!==box&&e.scrollHeight>e.clientHeight+60&&/(auto|scroll)/.test(getComputedStyle(e).overflowY))e.scrollTop=e.scrollHeight});
    D.querySelectorAll('a,button,[role=button]').forEach(e=>{if(box.contains(e))return;const tx=(e.textContent||'').trim();const h=e.getAttribute('href');if(/^(펼쳐서 )?더보기$/.test(tx)&&(!h||h==='#'||h.startsWith('javascript')))e.click()})}catch(_){}
  await sleep(1000);
}
box.style.pointerEvents='';box.style.opacity='';
const RES=(performance.getEntriesByType('resource')||[]).map(e=>e.name).filter(n=>/graphql|api\.place|pcmap-api/i.test(n));
log('엿본 요청 '+CAP.length+'개 / 기록상 graphql 주소 '+RES.length+'개');
[...new Set(RES)].slice(0,5).forEach(n=>log('  주소: '+cut(n,160)));
CAP.slice(0,6).forEach((c,i)=>log('  #'+i+' '+c.via+' '+c.method+' '+cut(c.url,100)+' → '+c.status+' · '+c.len+'자 · '+c.n+'곳'+(c.total!=null?' · total '+c.total:'')+'\n     헤더 '+cut(JSON.stringify(c.hd),300)+'\n     본문 '+cut(c.body,700)));

// ---------- 3. 그 요청을 페이지 넘겨가며 다시 보내기 ----------
const setStart=(body,startV)=>{let j;try{j=JSON.parse(body)}catch(_){return null}let hit=0;walk(j,o=>{if('start' in o&&typeof o.start!=='object'){o.start=typeof o.start==='string'?String(startV):startV;if('display' in o)o.display=typeof o.display==='string'?'70':70;hit++}});return hit?JSON.stringify(j):null};
const send=async(url,body,hd,useJava)=>{
  if(useJava){if(!hasBridge)return{err:'앱연결 없음'};const r=W.Probe.post(url,body,JSON.stringify(hd||{}));const i=r.indexOf('\n');return{status:+r.slice(0,i),text:r.slice(i+1)}}
  try{const h=Object.assign({'content-type':'application/json'},hd||{});const r=await of(url,{method:'POST',headers:h,body,credentials:'include'});return{status:r.status,text:await r.text()}}catch(e){return{err:e.message}}};
const pager=async(url,body0,hd,useJava,label)=>{let got=0,tot=null;
  for(const s0 of [1,71,141,211,281,351,421]){const b=setStart(body0,s0);if(!b){log(label+' start를 못 바꿈');break}
    const r=await send(url,b,hd,useJava);if(r.err){log(label+' start='+s0+' 실패: '+r.err);return -1}
    const c=cntJson(r.text);if(tot==null)tot=c.total;const a=keep(c.r);got+=c.r.length;
    log(label+' start='+s0+' → '+r.status+' · '+c.r.length+'곳(새 '+a+')'+(c.total!=null?' · total '+c.total:'')+(c.r.length?'':' · '+cut(r.text.replace(/\s+/g,' '),200)));
    if(!c.r.length)break;await sleep(500)}
  return got};
log('\n== 3. 직접 여러 페이지 요청 ==');
st.textContent='직접 요청 시험 중...';
const tgt=CAP.find(c=>/start/.test(c.body)&&c.n>0)||CAP.find(c=>/start/.test(c.body));
if(tgt){
  const g=await pager(tgt.url,tgt.body,tgt.hd,false,'[웹]');
  if(g<=0&&hasBridge)await pager(tgt.url,tgt.body,tgt.hd,true,'[앱]');
}else{
  log('엿본 요청이 없어서 직접 만들어 시도');
  const k=ROOTKEYS.find(k=>/list/i.test(k))||ROOTKEYS[0];
  const m=k&&k.match(/^(\w+)\((\{[\s\S]*\})\)$/);
  if(!m){log('키 형태를 못 읽음: '+cut(k,200))}
  else{
    const field=m[1];let args={};try{args=JSON.parse(m[2])}catch(e){log('키 해석 실패')}
    const vd=[],ad=[],vars={};for(const a in args){const tn=a==='input'?field.charAt(0).toUpperCase()+field.slice(1)+'Input':field.charAt(0).toUpperCase()+field.slice(1)+a.charAt(0).toUpperCase()+a.slice(1);vd.push('$'+a+': '+tn);ad.push(a+': $'+a);vars[a]=args[a]}
    walk(vars,o=>{if('start' in o){o.start=1;if('display' in o)o.display=70}});
    const query='query P('+vd.join(', ')+') { r: '+field+'('+ad.join(', ')+') { total items { id name category x y visitorReviewScore visitorReviewCount } } }';
    log('만든 질의: '+cut(query,300));log('변수: '+cut(JSON.stringify(vars),400));
    const body=JSON.stringify({operationName:'P',variables:vars,query});
    for(const ep of ['https://api.place.naver.com/graphql','https://pcmap-api.place.naver.com/graphql',location.origin+'/graphql']){
      for(const j of [false,true]){if(j&&!hasBridge)continue;
        const r=await send(ep,body,{},j);const lb=(j?'[앱] ':'[웹] ')+ep.replace('https://','');
        if(r.err){log(lb+' 실패: '+r.err);continue}
        const c=cntJson(r.text);log(lb+' → '+r.status+' · '+c.r.length+'곳'+(c.total!=null?' · total '+c.total:'')+' · '+cut(r.text.replace(/\s+/g,' '),220));
        if(c.r.length){await pager(ep,body,{},j,lb);break}
        await sleep(400)}}
  }
}

// ---------- 요약 ----------
const arr=[...ALL.values()].map(o=>Object.assign(o,{d:hv(Y,X,o.y,o.x)}));
const ds=arr.map(o=>o.d).sort((a,b)=>a-b);
const within=m=>arr.filter(o=>o.d<=m).length;
log('\n== 요약 ==');
log('전부 합쳐 '+arr.length+'곳 · 별점 있는 곳 '+arr.filter(o=>o.sc!=null&&o.sc!=='').length);
if(arr.length){log('300m 안 '+within(300)+' · 500m 안 '+within(500)+' · 1km 안 '+within(1000)+' · 2km 안 '+within(2000)+' · 가장 먼 곳 '+Math.round(ds[ds.length-1])+'m');
  log('리뷰 많은 순 5: '+arr.slice().sort((a,b)=>b.rc-a.rc).slice(0,5).map(o=>o.name+'('+o.rc+')').join(', '));
  log('복자갈비 있음? '+(arr.some(o=>/복자/.test(o.name))?'예':'아니오'));}
st.textContent='끝! 결과 복사 눌러서 보내주세요';
})();
