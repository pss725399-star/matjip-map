(async()=>{
if(window.__colRan)return;window.__colRan=1;
const W=window,D=document,Q=W.__COLQ||'',C=W.Col;
if(!C)return;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const num=v=>parseFloat(String(v==null?'':v).replace(/,/g,''))||0;
const seen=new Set();let pages=0,bad=0,lastErr='',fin=false;
const score=o=>{for(const k of ['visitorReviewScore','reviewScore','avgRating','rating']){const v=num(o[k]);if(v>0&&v<=5)return v}return null};
const walk=(o,f,d=0)=>{if(!o||typeof o!=='object'||d>40)return;f(o);for(const k in o)walk(o[k],f,d+1)};
const send=arr=>{const out=[];for(const o of arr){if(!o||!o.id||!o.name||seen.has(String(o.id)))continue;const x=num(o.x),y=num(o.y);if(!x||!y)continue;seen.add(String(o.id));
  out.push({id:String(o.id),name:String(o.name),cat:String(o.category||''),x,y,rc:num(o.visitorReviewCount),sc:score(o),ad:/Ad/.test(o.__typename||'')||!!o.adId})}
  if(out.length){try{C.push(Q,JSON.stringify(out))}catch(_){}}return out.length};
const onResp=(body,status,text)=>{if(fin)return;
  if(!/getRestaurants|placeList|restaurantList/.test(body||''))return;
  if(status!==200){bad++;lastErr='HTTP '+status;return}
  let j=null;try{j=JSON.parse(text)}catch(_){bad++;lastErr='해석오류';return}
  const arr=[];walk(j,o=>{if(o.id&&o.name&&(o.x||o.y)&&!Array.isArray(o))arr.push(o)});
  pages++;send(arr);try{C.stat(Q,pages,seen.size)}catch(_){}};
const of=W.fetch;
W.fetch=async function(i,o){const url=typeof i==='string'?i:(i&&i.url)||'';const r=await of.apply(this,arguments);
  if(/graphql/i.test(url)){try{const t=await r.clone().text();onResp(o&&typeof o.body==='string'?o.body:'',r.status,t)}catch(_){}}return r};
const XO=XMLHttpRequest.prototype.open,XS=XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.open=function(m,u){this.__u=String(u);return XO.apply(this,arguments)};
XMLHttpRequest.prototype.send=function(b){if(/graphql/i.test(this.__u||'')){this.addEventListener('load',()=>{try{onResp(typeof b==='string'?b:'',this.status,this.responseText||'')}catch(_){}})}return XS.apply(this,arguments)};

// 첫 화면에 들어 있는 목록
try{let st=W.__APOLLO_STATE__;
  if(!st){const t=D.documentElement.innerHTML,i=t.indexOf('__APOLLO_STATE__');if(i>=0){const j=t.indexOf('{',i);let d=0,qs=0,es=0,k=j;for(;k<t.length;k++){const c=t[k];if(qs){if(es)es=0;else if(c==='\\')es=1;else if(c==='"')qs=0}else if(c==='"')qs=1;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}st=JSON.parse(t.slice(j,k+1))}}
  if(st)send(Object.values(st).filter(v=>v&&v.id&&v.name&&v.x&&'visitorReviewScore' in v));
  try{C.stat(Q,0,seen.size)}catch(_){}
}catch(_){}

// 끝까지 내리기
let idle=0,last=0,k=0;
for(k=0;k<45&&idle<5;k++){
  try{W.scrollTo(0,D.documentElement.scrollHeight);
    D.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+60){const oy=getComputedStyle(e).overflowY;if(oy==='auto'||oy==='scroll')e.scrollTop=e.scrollHeight}});
    D.querySelectorAll('a,button,[role=button]').forEach(e=>{const tx=(e.textContent||'').trim();const h=e.getAttribute('href');if(/^(펼쳐서 )?더보기$/.test(tx)&&(!h||h==='#'||h.startsWith('javascript')))e.click()})}catch(_){}
  await sleep(1000);
  if(pages>last){last=pages;idle=0}else idle++;
  if(bad>=3)break;
}
await sleep(500);fin=true;
try{C.done(Q,pages,seen.size,bad?lastErr+'×'+bad:'')}catch(_){}
})();
