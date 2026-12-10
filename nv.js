(async()=>{
const D=document,W=window,H=location.hostname,G=navigator.geolocation,APP=!!W.__MATJIP_APP;
const geo=()=>new Promise((ok,no)=>{if(!G)return no(new Error('위치 사용 불가'));G.getCurrentPosition(p=>ok(p.coords),no,{enableHighAccuracy:true,timeout:15000,maximumAge:0})});
const PL=/(^|\.)place\.naver\.com$/.test(H);
const LU=(x,y,qq,st)=>(PL?location.origin:'https://pcmap.place.naver.com')+'/restaurant/list?query='+encodeURIComponent(qq||'음식점')+'&x='+x+'&y='+y+'&start='+(st||1)+'&display=70';
if(!PL){try{const c=await geo();location.href=LU(c.longitude.toFixed(6),c.latitude.toFixed(6))}catch(e){alert('위치 권한을 허용해주세요: '+e.message)}return}
const n=t=>parseFloat(String(t||'').replace(/,/g,''))||0;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const parse=t=>{const i=t.indexOf('__APOLLO_STATE__');if(i<0)return null;const j=t.indexOf('{',i);let d=0,qs=0,es=0,k=j;for(;k<t.length;k++){const c=t[k];if(qs){if(es)es=0;else if(c==='\\')es=1;else if(c==='"')qs=0}else if(c==='"')qs=1;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}return JSON.parse(t.slice(j,k+1))};
const hv=(a,bb,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-bb)*r/2)**2;return 12742000*Math.asin(Math.sqrt(h))};
const fd=d=>d>=1000?(d/1000).toFixed(1)+'km':Math.round(d)+'m';
const col=sc=>sc==null?'#9aa0a6':sc>=4.8?'#e8453c':sc>=4.5?'#ff8a00':'#3b82f6';
const fmt=x=>x==null?'-':Number.isInteger(x)?x.toFixed(1):(Math.round(x*100)/100).toString();

const old=D.getElementById('nvrate');if(old){old.remove();W.__nvw!=null&&G&&G.clearWatch(W.__nvw)}
const b=D.createElement('div');b.id='nvrate';
b.innerHTML=`<style>
#nvrate{position:fixed;inset:0;z-index:2147483647;background:#f4f5f7;display:flex;flex-direction:column;color:#111;-webkit-text-size-adjust:100%}
#nvrate *{box-sizing:border-box;margin:0;padding:0;font-family:Pretendard,-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;letter-spacing:-0.2px}
#nvrate .hd{background:#fff;padding:14px 16px 10px;box-shadow:0 1px 0 rgba(0,0,0,.06);flex:none}
#nvrate .top{display:flex;align-items:center;gap:8px}
#nvrate .ttl{font-size:20px;font-weight:800;flex:1}
#nvrate .ttl small{font-size:13px;font-weight:600;color:#ff6b35;margin-left:6px}
#nvrate .ib{width:36px;height:36px;border-radius:18px;border:0;background:#f1f3f5;font-size:18px;color:#333;display:flex;align-items:center;justify-content:center;cursor:pointer}
#nvrate .loc{font-size:12px;color:#8b9096;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#nvrate .sr{display:flex;gap:6px;margin-top:10px}#nvrate .si{flex:1;min-width:0;height:38px;border:1px solid #e3e5e8;border-radius:19px;padding:0 14px;font-size:14px;background:#f8f9fa;color:#111;outline:none}#nvrate .si:focus{border-color:#ff6b35;background:#fff}#nvrate .sb{flex:none;height:38px;border:0;border-radius:19px;padding:0 16px;background:#ff6b35;color:#fff;font-size:14px;font-weight:700}
#nvrate .row{display:flex;gap:6px;overflow-x:auto;margin-top:10px;scrollbar-width:none;align-items:center}
#nvrate .row::-webkit-scrollbar{display:none}
#nvrate .lb{font-size:12px;color:#8b9096;flex:none;margin:0 2px 0 4px}
#nvrate .ch{flex:none;border:1px solid #e3e5e8;background:#fff;color:#444;border-radius:16px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
#nvrate .ch.on{background:#111;color:#fff;border-color:#111}
#nvrate .mapw{position:relative;flex:none;height:27vh;background:#e9ecef}
#nvrate .maplibregl-popup-content{border-radius:12px;padding:10px 12px}#nvrate .mapc *{letter-spacing:normal}
#nvrate .list{flex:1;overflow:auto;padding:10px 12px 24px;-webkit-overflow-scrolling:touch}
#nvrate .card{display:flex;align-items:center;gap:12px;background:#fff;border-radius:14px;padding:12px 12px 12px 14px;margin-bottom:8px;box-shadow:0 1px 3px rgba(0,0,0,.05);border:2px solid transparent;cursor:pointer}
#nvrate .card.sel{border-color:#ff6b35}
#nvrate .rk{flex:none;width:28px;height:28px;border-radius:14px;color:#fff;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center}
#nvrate .bd{flex:1;min-width:0}
#nvrate .nm{font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#nvrate .ad{font-size:10px;font-weight:700;color:#e8453c;border:1px solid #f3b3ae;border-radius:4px;padding:0 4px;margin-left:6px;vertical-align:2px}
#nvrate .ct{font-size:12px;color:#8b9096;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#nvrate .mt{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px;color:#555;flex-wrap:wrap}
#nvrate .rt{font-weight:800;border-radius:8px;padding:2px 7px;color:#fff;font-size:13px}
#nvrate .ds{font-weight:700;color:#111}
#nvrate .go{flex:none;width:34px;height:34px;border-radius:17px;background:#fff4ee;color:#ff6b35;font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center;text-decoration:none}
#nvrate .tst{display:none;position:absolute;top:10px;left:50%;transform:translateX(-50%);background:rgba(17,17,17,.82);color:#fff;font-size:13px;font-weight:600;padding:7px 14px;border-radius:16px;z-index:3;white-space:nowrap;pointer-events:none}
#nvrate .meb{position:absolute;right:12px;bottom:34px;width:44px;height:44px;border-radius:22px;border:0;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;z-index:3;cursor:pointer}
#nvrate .tabs{display:flex;gap:16px;margin-top:10px;border-bottom:1px solid #eceef0;overflow-x:auto;scrollbar-width:none}#nvrate .tabs::-webkit-scrollbar{display:none}#nvrate .tb{flex:none;padding:6px 0 8px;font-size:15px;font-weight:600;color:#8b9096;border-bottom:2px solid transparent;margin-bottom:-1px;cursor:pointer;white-space:nowrap}#nvrate .tb small{font-size:12px;font-weight:500;margin-left:3px;color:#b0b4b9}#nvrate .tb.on{color:#d85a30;border-bottom-color:#d85a30;font-weight:800}#nvrate .tb.on small{color:#e8957a}
#nvrate .arb{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);z-index:3;border:0;border-radius:20px;background:#ff6b35;color:#fff;font-size:14px;font-weight:700;padding:10px 16px;box-shadow:0 2px 8px rgba(0,0,0,.3);white-space:nowrap;cursor:pointer}
#nvrate .maplibregl-ctrl-attrib{opacity:.55;transform:scale(.8);transform-origin:right bottom}
#nvrate .wb{display:flex;align-items:center;gap:8px;margin-top:8px;background:#fff4ee;border-radius:10px;padding:7px 10px}#nvrate .wt{flex:1;font-size:13px;color:#c2410c}#nvrate .wbb{flex:none;border:1px solid #f3c7b0;background:#fff;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;color:#333}
#nvrate .emp{text-align:center;color:#8b9096;font-size:14px;padding:40px 0}
#nvrate .ld{position:absolute;inset:0;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:5}
#nvrate .sp{width:38px;height:38px;border-radius:50%;border:4px solid #ffe2d6;border-top-color:#ff6b35;animation:nvsp 0.9s linear infinite}
#nvrate .lt{font-size:15px;font-weight:700;color:#333}
#nvrate .ls{font-size:12px;color:#8b9096}
@keyframes nvsp{to{transform:rotate(360deg)}}
</style>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css">
<div class=hd>
 <div class=top><div class=ttl>근처 맛집<small class=cnt></small>${W.__MATJIP_VER?'<small class=ver style="color:#b0b4b9;font-weight:500;cursor:pointer">v'+W.__MATJIP_VER+'</small>':''}</div><button class="ib rf" title="다시 찾기">⟳</button>${APP?'':'<button class="ib x" title="닫기">✕</button>'}</div>
 <div class=tabs></div>
 <div class=loc style="display:none"></div>
 <form class=sr><input class=si type=search enterkeyhint=search placeholder="가게 이름 검색 (예: 복자갈비)"><button class=sb type=submit>검색</button></form>
 <div class=row data-g=k><span class=ch data-v=rc>리뷰많은순</span><span class=ch data-v=sc>평점순</span><span class=ch data-v=bs>추천순</span><span class=ch data-v=d>가까운순</span></div>
 <div class=row><span class=lb>반경</span><span data-g=r style="display:flex;gap:6px"><span class=ch data-v=500>500m</span><span class=ch data-v=1000>1km</span><span class=ch data-v=2000>2km</span><span class=ch data-v=5000>5km</span><span class=ch data-v=10000>10km</span><span class=ch data-v=99999>전체</span></span><span class=lb>리뷰</span><span data-g=m style="display:flex;gap:6px"><span class=ch data-v=0>전체</span><span class=ch data-v=10>10+</span><span class=ch data-v=50>50+</span><span class=ch data-v=100>100+</span></span></div>
 <div class=wb style="display:none"><span class=wt></span><button class=wbb></button></div>
</div>
<div class=mapw><div class=mapc style="position:absolute;inset:0"></div><div class=tst></div><button class=arb style="display:none">⌕ 이 지역에서 찾기</button><button class=meb aria-label="내 위치"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="#3b82f6"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button></div>
<div class=list></div>
<div class=ld><div class=sp></div><div class=lt>근처 맛집 찾는 중</div><div class=ls>내 위치 확인 중...</div></div>`;
D.body.appendChild(b);
const q=c=>b.querySelector('.'+c);
const S={k:'rc',r:99999,m:10,c:'전체'};
const CATS=['전체','음식점','술집','분식','카페'];
const cg=o=>{const c=o.cat||'',nm=o.name||'';if(/카페|디저트|베이커리|케이크|커피|빙수|아이스크림|찻집|전통차|도넛|와플|제과|마카롱|젤라또/.test(c))return '카페';if(/호프|펍|pub|맥주|비어|beer/i.test(nm+' '+c))return '술집';if(/술집|주점|이자카야|포차|포장마차|와인|칵테일|막걸리|전통주|오뎅바|(^|,)\s*바\s*(,|$)|bar/i.test(c))return '술집';if(/분식|떡볶이|김밥|순대|라면|토스트|핫도그|어묵/.test(c))return '분식';return '음식점'};
{const vv=b.querySelector('.ver');if(vv)vv.onclick=()=>{W.__nvdbg=!W.__nvdbg;info()}}
q('list').addEventListener('click',e=>{const el=e.target.closest('.card');if(!el||e.target.closest('.go'))return;focus(+el.dataset.i);const g=el.querySelector('.go');g&&g.click()});
q('list').addEventListener('scroll',()=>{const L=q('list');if(LN<cur.length&&L.scrollTop+L.clientHeight>L.scrollHeight-800)more()},{passive:true});
q('tabs').addEventListener('click',e=>{const t=e.target.closest('.tb');if(!t)return;S.c=t.dataset.v;draw('list')});
const syncChips=()=>{b.querySelectorAll('[data-g]').forEach(g=>{const key=g.dataset.g;g.querySelectorAll('.ch').forEach(c=>c.classList.toggle('on',String(S[key])===c.dataset.v))})};
b.querySelectorAll('[data-g]').forEach(g=>g.addEventListener('click',e=>{const c=e.target.closest('.ch');if(!c)return;const key=g.dataset.g;if(key==='r')autoRad=false;S[key]=key==='k'?c.dataset.v:+c.dataset.v;syncChips();draw(key==='r'?true:'list');if(key==='r'){wBar();if(S.r===5000||S.r===10000)wStart()}}));
syncChips();

let term='',pg2=0,bmode=false,maxK=0,capN=0,VB=[],mx=0,my=0,acc=null,src='',P=[],diag='',ML,map,me,MK=[],manual=false,gx=0,gy=0,uMove=false,sel=null,cur=[],ready=false,GEN=0,FR={},pend=[],blockUntil=0,blocked=false,bgRun=false,bgTxt='',lx=null,ly=null,lT=0,lastTouch=0,cf=0,TOT=0,DONE=0;const M=new Map(),NA=new Set();
const showLoad=(t,s)=>{const l=q('ld');l.style.display='flex';l.querySelector('.lt').textContent=t;l.querySelector('.ls').textContent=s||''};
const hideLoad=()=>{q('ld').style.display='none'};
const info=()=>{if(typeof APPC!=='undefined'&&APPC){const e=q('loc');const full='📍 '+src+(acc!=null?' · 오차 ±'+Math.round(acc)+'m':'')+(colT?' · '+ago(colT)+' 받음':'')+' · '+(Object.entries(colSt).map(([k,v])=>k+' '+(v.n||0)+'곳/'+(v.p||0)+'p'+(v.e?'('+v.e+')':'')).join(', ')||'저장된 목록');
const pr=[];if(/못/.test(src))pr.push('위치를 못 잡았어요');if(colErr&&!colRun)pr.push('일부 목록 못 받음 · ⟳ 다시');if(!colRun&&!nearArea(mx,my))pr.push('여기는 아직 안 받았어요 · ⟳ 누르면 받아요');
const lead=manual?'📍 선택한 위치 기준 · ◎ 누르면 내 위치':'';
if(W.__nvdbg){e.textContent=full+' · 저장 지역 '+ST.areas.length+'곳';e.style.display='block'}else if(pr.length||lead){e.textContent=[lead,pr.length?'⚠ '+pr.join(' · '):''].filter(Boolean).join(' · ');e.style.display='block'}else e.style.display='none';return}
const e=q('loc'),full='📍 '+src+(acc!=null?' · 오차 ±'+Math.round(acc)+'m':'')+' · 네이버 최대 '+capN+'곳'+(bmode?' · 영역검색 ON · 칸당 최대 '+maxK+'곳':' · 영역검색 OFF')+' · 2페이지 +'+pg2+'곳'+(diag?' · 실패 '+diag:'')+(pend.length?' · 남은 검색 '+pend.length:'')+(blocked?' · 차단됨':'');
const pr=[];if(/못/.test(src))pr.push('위치를 못 잡았어요');if(blocked)pr.push('네이버가 잠시 막았어요 · 1분쯤 뒤 ⟳');else if(pend.length)pr.push('일부 검색 실패 · ⟳ 누르면 실패한 것만 다시');
if(W.__nvdbg){e.textContent=full;e.style.display='block'}else if(pr.length){e.textContent='⚠ '+pr.join(' · ');e.style.display='block'}else e.style.display='none'};
let autoRad=true;const recalc=()=>{P.forEach(o=>{o.d=hv(my,mx,o.y,o.x);o.w=Math.max(1,Math.round(o.d*1.3/70))});if(autoRad){S.r=P.filter(o=>o.d<=500&&o.rc>=S.m).length<10?1000:500;syncChips()}};
const prior=()=>{const r=P.filter(o=>o.sc!=null);return r.length?r.reduce((a,o)=>a+o.sc,0)/r.length:4.3};
const pop=o=>'<div style="font-family:sans-serif;min-width:150px"><b style="font-size:14px">'+esc(o.name)+'</b><br><span style="color:'+col(o.sc)+';font-weight:700">★ '+fmt(o.sc)+'</span> · 리뷰 '+o.rc.toLocaleString()+'<br>'+fd(o.d)+' · 도보 약 '+o.w+'분<br><a href="https://m.place.naver.com/restaurant/'+o.id+'/home" target=_blank style="color:#ff6b35;font-weight:700">네이버에서 보기 ›</a></div>';
const focus=(i,fromMap)=>{sel=i;b.querySelectorAll('.card').forEach(c=>c.classList.toggle('sel',+c.dataset.i===i));const o=cur[i];if(!o)return;if(map&&!fromMap){map.flyTo({center:[o.x,o.y],zoom:16.5});MK.forEach(m=>{const pp=m.getPopup();pp&&pp.isOpen()&&m.togglePopup()});o.mk&&o.mk.togglePopup()}if(fromMap){if(i>=LN)more(i+20);const el=b.querySelector('.card[data-i="'+i+'"]');el&&el.scrollIntoView({behavior:'smooth',block:'center'})}};
const markers=()=>{if(!ready)return;me.setLngLat([gx||mx,gy||my]);MK.forEach(m=>m.remove());MK=[];
const z=map.getZoom(),bb=map.getBounds(),show=[];
const cap=S.r>=10000?300:S.r>=5000?250:S.r>=2000?200:150;cur.forEach((o,i)=>{if(i<40||(show.length<cap&&o.x>=bb.getWest()&&o.x<=bb.getEast()&&o.y>=bb.getSouth()&&o.y<=bb.getNorth()))show.push(i)});
for(let t=show.length-1;t>=0;t--){const i=show[t],o=cur[i],big=i<10,sz=big?30:i<40?24:i<999?22:28,el=D.createElement('div');
el.style.cssText='background:'+col(o.sc)+';color:#fff;border-radius:50%;width:'+sz+'px;height:'+sz+'px;display:flex;align-items:center;justify-content:center;font:800 '+(big?13:i<99?11:9)+'px sans-serif;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:pointer';
el.textContent=String(i+1);el.addEventListener('click',()=>focus(i,true));
o.mk=new ML.Marker({element:el}).setLngLat([o.x,o.y]).setPopup(new ML.Popup({offset:16,closeButton:false,maxWidth:'240px'}).setHTML(pop(o))).addTo(map);MK.push(o.mk)}};
let tstT=null;const toast=(t,keep)=>{const e=q('tst');e.textContent=t;e.style.display='block';clearTimeout(tstT);if(!keep)tstT=setTimeout(()=>{e.style.display='none'},2500)};
let vsBusy=false;
const mergeV=it=>{let a=0;for(const v of it){const o=P.find(z=>z.id===v.id);if(o){if(o.sc==null&&v.visitorReviewScore)o.sc=n(v.visitorReviewScore)}else{P.push(toObj(v));a++}}return a};
const vsearch=async()=>{if(!ready||!bmode||term||vsBusy||bgRun||Date.now()<blockUntil)return;const z=map.getZoom();if(z<15.5)return;
const b=map.getBounds(),W0=b.getWest(),S0=b.getSouth(),E0=b.getEast(),N0=b.getNorth();
const ar=(E0-W0)*(N0-S0),cov=VB.reduce((m,v)=>Math.max(m,Math.max(0,Math.min(E0,v[2])-Math.max(W0,v[0]))*Math.max(0,Math.min(N0,v[3])-Math.max(S0,v[1]))/ar),0);if(cov>=0.8)return;
vsBusy=true;toast('이 영역 찾는 중...',true);const before=P.length,nn=z<16.5?3:2,dx=(E0-W0)/nn,dy=(N0-S0)/nn,cells=[];
for(let i=0;i<nn;i++)for(let j=0;j<nn;j++)cells.push([W0+j*dx,S0+i*dy,W0+(j+1)*dx,S0+(i+1)*dy]);
for(const qq of ['음식점','술집'])await Promise.all(cells.map(async bx=>{let st=1,pg=0;while(pg<4){let s0=null;try{s0=await fetchS(((bx[0]+bx[2])/2).toFixed(6),((bx[1]+bx[3])/2).toFixed(6),qq,st,bx.map(v=>v.toFixed(6)),300)}catch(e){}const it=cnt(s0);mergeV(it);if(it.length&&it.length>=Math.max(10,capN)){st+=it.length;pg++}else break}}));
VB.push([W0,S0,E0,N0]);vsBusy=false;const add=P.length-before;
if(add){recalc();draw(false)}else markers();
toast(add?'이 영역에서 '+add+'곳 추가':'이 영역은 새로 찾은 곳이 없어요')};
let lastFitR=null;
const circ=(r)=>{const pts=[],kx=r/(111320*Math.cos(my*Math.PI/180)),ky=r/110540;for(let i=0;i<=64;i++){const a=i/64*2*Math.PI;pts.push([mx+kx*Math.cos(a),my+ky*Math.sin(a)])}return pts};
const radCircle=()=>{if(!ready||!map.getSource('rad'))return;const on=!term&&S.r<99999;map.getSource('rad').setData(on?{type:'Feature',geometry:{type:'Polygon',coordinates:[circ(S.r)]}}:{type:'FeatureCollection',features:[]})};
const fitMap=()=>{if(!map)return;let bb;if(!term&&S.r<99999){const el=map.getContainer(),asp=Math.max(0.2,el.clientHeight/Math.max(1,el.clientWidth)),half=S.r>=10000?S.r/asp:S.r/2,kx=half/(111320*Math.cos(my*Math.PI/180)),ky=half*asp/110540;bb=new ML.LngLatBounds([mx-kx,my-ky],[mx+kx,my+ky]);map.fitBounds(bb,{padding:0,maxZoom:18,duration:0});return}else{bb=new ML.LngLatBounds([mx,my],[mx,my]);(term?cur.slice(0,10):cur).forEach(o=>bb.extend([o.x,o.y]))}map.fitBounds(bb,{padding:term?36:14,maxZoom:17,duration:0})};
let LN=100;const cardH=(o,i)=>'<div class=card data-i="'+i+'"><div class=rk style="background:'+col(o.sc)+'">'+(i+1)+'</div><div class=bd><div class=nm>'+esc(o.name)+(o.ad?'<span class=ad>광고</span>':'')+'</div><div class=ct>'+esc(o.cat||'음식점')+'</div><div class=mt><span class=rt style="background:'+col(o.sc)+'">★ '+fmt(o.sc)+'</span><span>리뷰 '+o.rc.toLocaleString()+'</span><span class=ds>'+fd(o.d)+' · 도보 '+o.w+'분</span></div></div><a class=go href="https://m.place.naver.com/restaurant/'+o.id+'/home" target=_blank>›</a></div>';
const more=n=>{const L=q('list');const to=Math.min(cur.length,Math.max(n||0,LN+100));if(to<=LN)return;L.insertAdjacentHTML('beforeend',cur.slice(LN,to).map((o,k)=>cardH(o,LN+k)).join(''));LN=to;if(sel!=null){const el=L.querySelector('.card[data-i="'+sel+'"]');el&&el.classList.add('sel')}};
const draw=(fit)=>{
const rated=P.filter(o=>o.sc!=null).length;
q('cnt').textContent=P.length?P.length+'곳 · 별점 '+rated+'곳'+bgTxt:'';
const m0=prior(),C=30;P.forEach(o=>{o.bs=o.sc==null?null:(o.sc*o.rc+m0*C)/(o.rc+C)});
const k=S.k,by={bs:(p,r)=>((r.bs??-1)-(p.bs??-1))||(p.d-r.d),sc:(p,r)=>((r.sc??-1)-(p.sc??-1))||(r.rc-p.rc)||(p.d-r.d),d:(p,r)=>p.d-r.d,rc:(p,r)=>(r.rc-p.rc)||(p.d-r.d)}[k];
P.forEach(o=>{if(!o.g)o.g=cg(o)});
const base=P.filter(o=>o.rc>=S.m&&o.d<=S.r),cc={전체:base.length};base.forEach(o=>cc[o.g]=(cc[o.g]||0)+1);
q('tabs').innerHTML=CATS.map(c=>'<span class="tb'+(S.c===c?' on':'')+'" data-v="'+c+'">'+c+'<small>'+(cc[c]||0)+'</small></span>').join('');
cur=term?P.filter(o=>o.name.replace(/\s/g,'').includes(term.replace(/\s/g,''))).sort((p,r)=>p.d-r.d):base.filter(o=>S.c==='전체'||o.g===S.c).sort(by);
const LS=100;if(fit||LN<LS)LN=LS;q('list').innerHTML=cur.slice(0,LN).map(cardH).join('')||'<div class=emp>'+(term?'"'+esc(term)+'" 근처에서 못 찾았어요':P.length?'조건에 맞는 곳이 없어요<br>반경이나 리뷰 조건을 바꿔보세요':'')+'</div>';
if(!ready)return;
markers();
if((fit===true||S.r!==lastFitR)&&ready){lastFitR=S.r;fitMap()}radCircle();
};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let gateT=0;const gate=async gap=>{const now=Date.now(),t=Math.max(now,gateT);gateT=t+gap;if(t>now)await sleep(t-now)};
const E=m=>{const e=new Error(m);e.why=m;return e};
const fetchS=async(x,y,qq,st,bx,gap)=>{await gate(gap||220);let r;try{r=await fetch(LU(x,y,qq,st)+(bx?'&bounds='+bx.join('%3B'):''),{credentials:'include'})}catch(e){throw E('네트워크')}
if(r.ok===false)throw E('HTTP '+r.status);const t=await r.text();let s=null;try{s=parse(t)}catch(e){throw E('해석오류')}
if(!s)throw E(/captcha|자동입력|보안문자|비정상|일시적으로|too many/i.test(t)?'차단화면':'목록없음');return s};
const cnt=s=>Object.values(s||{}).filter(v=>v&&v.id&&v.x&&v.y&&'visitorReviewScore' in v);
const fr=w=>{FR[w]=(FR[w]||0)+1;diag=Object.entries(FR).map(([k,v])=>k+'×'+v).join(', ')};
const add=s=>{for(const v of Object.values(s||{})){if(!(v&&v.name&&v.id&&v.x&&v.y&&'visitorReviewScore' in v))continue;if(!/Ad/.test(v.__typename))NA.add(v.id);const o=M.get(v.id);if(!o||(o.visitorReviewScore==null&&v.visitorReviewScore!=null)||(n(v.visitorReviewCount)>n(o.visitorReviewCount)&&v.visitorReviewScore!=null))M.set(v.id,v)}};
const toP=v=>({id:v.id,name:v.name,cat:v.category||'',sc:v.visitorReviewScore?n(v.visitorReviewScore):null,rc:n(v.visitorReviewCount),x:n(v.x),y:n(v.y),ad:!NA.has(v.id)});
const syncP=()=>{const ix=new Map(P.map(o=>[o.id,o]));let a=0;for(const v of M.values()){const o=ix.get(v.id);if(!o){P.push(toP(v));a++}else{o.ad=!NA.has(v.id);if(v.visitorReviewScore)o.sc=n(v.visitorReviewScore);const rc=n(v.visitorReviewCount);if(rc>o.rc)o.rc=rc}}return a};
const setCnt=()=>{const rated=P.filter(o=>o.sc!=null).length;q('cnt').textContent=P.length?P.length+'곳 · 별점 '+rated+'곳'+bgTxt:''};
const run=async(g,list,gap,conc,ui)=>{const Q=list.slice();
const worker=async()=>{while(Q.length){if(g!==GEN)return;if(Date.now()<blockUntil){pend.push(...Q.splice(0));return}const jb=Q.shift();
try{const s=await fetchS(jb.x,jb.y,jb.qq,jb.st,jb.bx,gap);if(g!==GEN)return;const b0=M.size;add(s);if(jb.st>1)pg2+=M.size-b0;const k=cnt(s).length;if(jb.bx&&k>maxK)maxK=k;cf=0;
if(jb.bx&&k>0&&k>=Math.max(10,capN)&&(jb.pg||1)<8){Q.push(Object.assign({},jb,{st:jb.st+k,pg:(jb.pg||1)+1,rt:0}));TOT++}}
catch(e){if(g!==GEN)return;const w=e.why||'오류';if(++cf>=4){blockUntil=Date.now()+60000;blocked=true}
jb.why=w;if(jb.rt||Date.now()<blockUntil){fr(w);pend.push(Object.assign({},jb,{rt:0}))}else{jb.rt=1;fails.push(jb)}}
DONE++;ui&&ui()}};
const fails=[];await Promise.all(Array.from({length:conc},worker));if(g!==GEN)return;
if(fails.length){if(Date.now()<blockUntil){fails.forEach(j=>{fr(j.why||'오류');pend.push(Object.assign({},j,{rt:0}))});return}
await sleep(1500);if(g!==GEN)return;Q.push(...fails.splice(0));TOT+=Q.length;await worker()}};
const load=async()=>{const g=++GEN;M.clear();NA.clear();FR={};pend=[];P=[];VB=[];diag='';pg2=0;maxK=0;capN=0;bmode=false;cf=0;blocked=false;bgRun=false;bgTxt='';lx=mx;ly=my;lT=Date.now();
const HX=0.0039,HY=0.0032,box=(cx,cy)=>[(cx-HX).toFixed(6),(cy-HY).toFixed(6),(cx+HX).toFixed(6),(cy+HY).toFixed(6)];
showLoad('근처 맛집 찾는 중','영역 검색 시험 중');
const probe=async bx=>{for(let t=0;t<2;t++){try{return await fetchS(mx.toFixed(6),my.toFixed(6),'음식점',1,bx)}catch(e){if(t){fr(e.why||'오류');return null}await sleep(1500)}if(g!==GEN)return null}};
const s0=await probe();if(g!==GEN)return;if(s0){capN=cnt(s0).length;add(s0)}
const s1=await probe(box(mx,my));if(g!==GEN)return;if(s1){const it=cnt(s1);if(it.length){const inn=it.filter(v=>{const x=n(v.x),y=n(v.y);return Math.abs(x-mx)<=HX*1.3&&Math.abs(y-my)<=HY*1.3}).length;bmode=inn/it.length>=0.8}add(s1)}
if(!s0&&!s1){blockUntil=Date.now()+60000;blocked=true;recalc();info();sel=null;draw(true);q('list').innerHTML='<div class=emp>네이버에서 목록을 못 받았어요<br>1분쯤 뒤 ⟳ 눌러주세요<br><small>'+esc(diag)+'</small></div>';hideLoad();return}
const jobs=[],jobs2=[];
if(bmode){for(let a=-2;a<=2;a++)for(let b2=-2;b2<=2;b2++){const cx=mx+b2*2*HX,cy=my+a*2*HY,bx=box(cx,cy);['음식점','술집'].forEach(qq=>jobs.push({x:cx.toFixed(6),y:cy.toFixed(6),qq,st:1,bx}))}
[['카페',1],['카페',71],['맛집',1]].forEach(([qq,st])=>jobs.push({x:mx.toFixed(6),y:my.toFixed(6),qq,st}));
const SX=0.00185,SY=0.0015;for(let i=0;i<6;i++)for(let j=0;j<6;j++){const cx=mx+(j-2.5)*2*SX,cy=my+(i-2.5)*2*SY;jobs2.push({x:cx.toFixed(6),y:cy.toFixed(6),qq:'음식점',st:1,bx:[(cx-SX).toFixed(6),(cy-SY).toFixed(6),(cx+SX).toFixed(6),(cy+SY).toFixed(6)]})}
jobs2.sort((p,r)=>hv(my,mx,n(p.y),n(p.x))-hv(my,mx,n(r.y),n(r.x)))}
else{const C=[[0,0]],J=(c,qq,st)=>jobs.push({x:(mx+C[c][1]).toFixed(6),y:(my+C[c][0]).toFixed(6),qq,st});
[['음식점',1],['음식점',71],['음식점',141],['맛집',1],['맛집',71],['술집',1],['술집',71],['분식',1],['분식',71],['카페',1],['카페',71],['식당',1],['식당',71]].forEach(([qq,st])=>J(0,qq,st));
[[0.012,0],[-0.012,0],[0,0.015],[0,-0.015],[0.009,0.011],[0.009,-0.011],[-0.009,0.011],[-0.009,-0.011]].forEach(o=>{C.push(o);J(C.length-1,'술집',1)});
for(let a=-2;a<=2;a++)for(let b2=-2;b2<=2;b2++){if(!a&&!b2)continue;C.push([a*0.0054,b2*0.0066]);J(C.length-1,'음식점',1)}}
TOT=jobs.length;DONE=0;const ui=()=>showLoad('근처 맛집 찾는 중',DONE+' / '+TOT+' · '+M.size+'곳 발견');ui();
await run(g,jobs,220,3,ui);if(g!==GEN)return;
syncP();recalc();info();sel=null;draw(true);hideLoad();
if(!P.length){q('list').innerHTML='<div class=emp>가게를 못 찾았어요<br><small>'+esc(diag)+'</small></div>'}
if(!jobs2.length)return;
if(Date.now()<blockUntil){pend.push(...jobs2);info();autoR(g);return}
bgRun=true;TOT=jobs2.length;DONE=0;let lastD=Date.now();const bp=P.length;
const ui2=()=>{bgTxt=' · 작은 가게 찾는 중 '+DONE+'/'+TOT;if(Date.now()-lastD>3000&&Date.now()-lastTouch>1500){lastD=Date.now();if(syncP()){recalc();draw(false)}else setCnt()}else setCnt()};ui2();
await run(g,jobs2,700,1,ui2);if(g!==GEN)return;bgRun=false;bgTxt='';
for(let t=0;t<10&&Date.now()-lastTouch<1500;t++)await sleep(500);if(g!==GEN)return;
syncP();recalc();info();draw(false);const a=P.length-bp;if(a>0)toast('작은 가게 '+a+'곳 더 찾았어요');
if(pend.length&&blocked)autoR(g);else if(map)vsearch();
};
let arT=null;const autoR=g=>{clearTimeout(arT);arT=setTimeout(()=>{if(g===GEN&&pend.length&&!term&&Date.now()>=blockUntil)resume(true)},Math.max(0,blockUntil-Date.now())+2000)};
const resume=async quiet=>{clearTimeout(arT);const g=++GEN;const list=pend.splice(0);FR={};diag='';blocked=false;cf=0;TOT=list.length;DONE=0;const bp=P.length;
const ui=quiet?()=>{bgTxt=' · 이어서 찾는 중 '+DONE+'/'+TOT;setCnt()}:()=>showLoad('놓친 검색 다시 하는 중',DONE+' / '+TOT+' · '+M.size+'곳');if(quiet)bgRun=true;info();ui();
await run(g,list,quiet?700:400,quiet?1:2,ui);if(g!==GEN)return;bgRun=false;bgTxt='';syncP();recalc();info();draw(false);hideLoad();
toast(blocked?'네이버가 또 막았어요 · 1분쯤 뒤 다시':pend.length?'아직 '+pend.length+'개 실패 · 잠시 뒤 다시 ⟳':'다시 찾기 완료 · '+(P.length-bp)+'곳 추가')};

// ===== 앱: 뒤에서 네이버 목록을 끝까지 받아 저장해 두고 보여주기 =====
const APPC=!!(APP&&W.MatjipApp&&W.MatjipApp.collect);
const CK='nvcache3',CQ='음식점,술집,카페';
let colRun=false,colT=0,cx0=null,cy0=null,colSt={},colErr=false,colDirty=false,colShown=false,colTimer=null,colKill=null,colSeen=new Set();
let ST={v:3,areas:[],items:[]};
const toArr=o=>[o.id,o.name,o.cat,o.x,o.y,o.rc,o.sc,o.ad?1:0];
const fromArr=a=>({id:a[0],name:a[1],cat:a[2],x:a[3],y:a[4],rc:a[5],sc:a[6],ad:!!a[7]});
const cacheSave=()=>{ST.items=P.map(toArr);try{localStorage.setItem(CK,JSON.stringify(ST))}catch(_){try{ST.areas=ST.areas.slice(-20);localStorage.setItem(CK,JSON.stringify(ST))}catch(__){}}};
const cacheLoad=()=>{try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.v===3&&Array.isArray(c.items)&&Array.isArray(c.areas))return c}catch(_){}
 try{const o=JSON.parse(localStorage.getItem('nvcache2')||'null');if(o&&Array.isArray(o.items)&&o.items.length)return{v:3,areas:[{x:o.x,y:o.y,t:o.t,err:o.err?1:0}],items:o.items}}catch(_){}return{v:3,areas:[],items:[]}};
ST=cacheLoad();P=ST.items.map(fromArr);
const nearArea=(x,y)=>ST.areas.filter(a=>hv(y,x,a.y,a.x)<1000).sort((a,b)=>b.t-a.t)[0];
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'방금':m<60?m+'분 전':m<2880?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전'};
const colPaint=first=>{colDirty=false;recalc();if(first){colShown=true;hideLoad();sel=null;draw(true)}else draw(false)};
W.__nvColPush=(qq,js)=>{if(!colRun)return;let arr;try{arr=JSON.parse(js)}catch(_){return}const ix=new Map(P.map(o=>[o.id,o]));
 for(const v of arr){colSeen.add(v.id);const o=ix.get(v.id);if(o){o.rc=v.rc;if(v.sc!=null)o.sc=v.sc;o.ad=!!(o.ad&&v.ad);if(!o.cat)o.cat=v.cat}else{const nw={id:v.id,name:v.name,cat:v.cat,x:v.x,y:v.y,rc:v.rc,sc:v.sc,ad:!!v.ad};P.push(nw);ix.set(v.id,nw)}}
 colDirty=true;if(!colShown&&P.length>=30)colPaint(true)};
W.__nvColStat=(qq,pages,nn,err)=>{if(!colRun)return;const o=colSt[qq]||{};if(pages>=0)o.p=pages;if(nn>=0)o.n=nn;if(err)o.e=err;if(pages===-1&&!err)o.e='실패';colSt[qq]=o;if(o.e)colErr=true;
 if(!colShown)showLoad('맛집 목록 받는 중',qq+' '+(o.n||0)+'곳 받음');info()};
W.__nvColDone=()=>{if(!colRun)return;setTimeout(()=>{try{wBar()}catch(_){}},0);colRun=false;clearInterval(colTimer);clearTimeout(colKill);bgTxt='';
 if(colSeen.size){colT=Date.now();ST.areas=ST.areas.filter(a=>hv(cy0,cx0,a.y,a.x)>=500);ST.areas.push({x:cx0,y:cy0,t:colT,err:colErr?1:0});ST.areas=ST.areas.slice(-60);cacheSave()}
 recalc();info();if(!colShown){colShown=true;hideLoad();sel=null;draw(true)}else draw(false);
 if(!P.length)q('list').innerHTML='<div class=emp>네이버 목록을 못 받았어요<br>잠시 뒤 ⟳ 눌러주세요</div>';
 toast(!colSeen.size?'목록을 못 받았어요 · ⟳ 다시':(colErr?colSeen.size+'곳 받음 · 일부는 못 받았어요':'이 지역 '+colSeen.size+'곳 받았어요'))};
const loadC=force=>{GEN++;term='';q('si').value='';bmode=false;VB=[];
 const a=nearArea(mx,my);
 if(!force&&a&&!a.err){colT=a.t;cx0=a.x;cy0=a.y;colSt={};colErr=false;recalc();info();sel=null;draw(true);hideLoad();return}
 cx0=mx;cy0=my;colSt={};colErr=false;colSeen=new Set();colDirty=false;colRun=true;bgTxt=' · 받는 중';
 const haveNear=P.some(o=>hv(my,mx,o.y,o.x)<1500);
 if(haveNear){colShown=true;recalc();sel=null;draw(true);hideLoad();toast('이 지역 새로 받는 중...')}else{colShown=false;showLoad('맛집 목록 받는 중','네이버 목록 여는 중...')}
 clearInterval(colTimer);colTimer=setInterval(()=>{if(!colRun){clearInterval(colTimer);return}if(colDirty&&colShown&&Date.now()-lastTouch>1500)colPaint(false);else if(colShown)setCnt()},3000);
 clearTimeout(colKill);colKill=setTimeout(()=>{if(colRun){try{W.MatjipApp.stop()}catch(_){}colErr=true;W.__nvColDone()}},270000);
 info();
 try{W.MatjipApp.collect(mx.toFixed(6),my.toFixed(6),CQ)}catch(e){colErr=true;colSt.앱={e:e.message};W.__nvColDone()}};
// ===== 넓게: 칸마다 유명한 집(첫 화면)만 받기 =====
const WC=3,WKX=1/90.2,WKY=1/111.0;
ST.wide=ST.wide||{};
let wRun=false,wStop=false,wDone=0,wTot=0,wAdd=0,wErr=0;
const wCells=r=>{const ci=Math.floor(mx/(WC*WKX)),cj=Math.floor(my/(WC*WKY)),nn=Math.ceil(r/1000/WC)+1,out=[];
 for(let a=-nn;a<=nn;a++)for(let c=-nn;c<=nn;c++){const i=ci+c,j=cj+a,x0=i*WC*WKX,y0=j*WC*WKY,x1=x0+WC*WKX,y1=y0+WC*WKY;
  const nx=Math.min(Math.max(mx,x0),x1),ny=Math.min(Math.max(my,y0),y1);if(hv(my,mx,ny,nx)>r)continue;out.push({k:i+'_'+j,b:[x0,y0,x1,y1]})}return out};
const wTodo=r=>wCells(r).filter(c=>!(ST.wide[c.k]&&Date.now()-ST.wide[c.k]<7*86400000));
const wBar=()=>{const e=q('wb');if(!APPC){e.style.display='none';return}
 if(wRun){e.style.display='flex';q('wt').textContent='유명한 집 받는 중 '+wDone+'/'+wTot+(wAdd?' · '+wAdd+'곳 추가':'');q('wbb').textContent=wStop?'멈추는 중':'멈추기';return}
 if(S.r>=5000&&S.r<99999){const t=wTodo(S.r);if(t.length){e.style.display='flex';q('wt').textContent=(wErr?'일부 못 받음 · ':'')+(S.r/1000)+'km 유명한 집 '+t.length+'칸 남음';q('wbb').textContent='받기';return}}
 e.style.display='none'};
const wAddItems=it=>{const ix=new Map(P.map(o=>[o.id,o]));let a=0;for(const v of it){const id=String(v.id),o=ix.get(id),rc=n(v.visitorReviewCount),sc=v.visitorReviewScore?n(v.visitorReviewScore):null;
  if(o){if(rc>o.rc)o.rc=rc;if(sc!=null)o.sc=sc}else{const nw={id,name:v.name,cat:v.category||'',x:n(v.x),y:n(v.y),rc,sc,ad:/Ad/.test(v.__typename||'')};P.push(nw);ix.set(id,nw);a++}}return a};
const wBox=async(bx,depth)=>{if(wStop)return false;let s0=null;
 try{s0=await fetchS(((bx[0]+bx[2])/2).toFixed(6),((bx[1]+bx[3])/2).toFixed(6),'음식점',1,bx.map(v=>v.toFixed(6)),900)}catch(e){fr(e.why||'오류');return false}
 const it=cnt(s0);wAdd+=wAddItems(it);
 if(it.length>=36&&depth<2){const hx=(bx[0]+bx[2])/2,hy=(bx[1]+bx[3])/2;for(const sb of [[bx[0],bx[1],hx,hy],[hx,bx[1],bx[2],hy],[bx[0],hy,hx,bx[3]],[hx,hy,bx[2],bx[3]]]){if(!(await wBox(sb,depth+1)))return false}}
 return true};
const wStart=async()=>{if(wRun||!APPC)return;const todo=wTodo(S.r);if(!todo.length){wBar();return}
 wRun=true;wStop=false;wDone=0;wTot=todo.length;wAdd=0;wErr=0;let fl=0;wBar();
 for(const c of todo){if(wStop)break;const ok=await wBox(c.b,0);if(ok){ST.wide[c.k]=Date.now();fl=0}else if(!wStop){wErr++;fl++;if(fl>=3)break}
  wDone++;wBar();recalc();if(Date.now()-lastTouch>1500)draw(false);if(wDone%5===0)cacheSave()}
 wRun=false;cacheSave();recalc();info();draw(false);wBar();
 toast(wStop?'멈췄어요 · '+wAdd+'곳 추가':wErr?'일부 못 받았어요 · '+wAdd+'곳 추가':'유명한 집 '+wAdd+'곳 추가했어요')};
q('wbb').onclick=()=>{if(wRun){wStop=true;wBar();return}wStart()};
try{const c=await geo();mx=gx=c.longitude;my=gy=c.latitude;acc=c.accuracy;src='현재 위치'}catch(e){const u=new URLSearchParams(location.search);mx=n(u.get('x'));my=n(u.get('y'));acc=null;src='위치 못 잡음('+e.message+')'}
if(!mx||!my){showLoad('내 위치를 알 수 없어요','위치 권한을 켜고 다시 열어주세요');return}
info();
const initMap=()=>{try{ML=W.maplibregl;if(!ML||!ML.Map)throw new Error('지도 라이브러리 로딩 안 됨');
map=new ML.Map({container:q('mapc'),style:'https://tiles.openfreemap.org/styles/liberty',center:[mx,my],zoom:15,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false});
map.touchZoomRotate.disableRotation();
const dot=D.createElement('div');dot.style.cssText='width:18px;height:18px;border-radius:50%;background:#3b82f6;border:3px solid #fff;box-shadow:0 0 0 6px rgba(59,130,246,.25),0 1px 4px rgba(0,0,0,.3)';
me=new ML.Marker({element:dot}).setLngLat([gx||mx,gy||my]).addTo(map);
const attrFold=()=>{const e=b.querySelector('.maplibregl-ctrl-attrib');if(!e||e.__nvo)return;e.__nvo=1;let tap=0;e.addEventListener('click',()=>{tap=Date.now()},true);const f=()=>{if(Date.now()-tap<5000)return;if(e.classList.contains('maplibregl-compact-show')||e.hasAttribute('open')){e.classList.remove('maplibregl-compact-show');e.removeAttribute('open')}};f();new MutationObserver(f).observe(e,{attributes:true,attributeFilter:['class','open']})};attrFold();map.on('load',()=>{attrFold();try{map.getStyle().layers.forEach(l=>{if(l.type==='symbol'&&l.layout&&l.layout['text-field'])map.setLayoutProperty(l.id,'text-field',['coalesce',['get','name:ko'],['get','name']])})}catch(_){}});

let vsT=null;map.on('movestart',e=>{if(e&&e.originalEvent)uMove=true});map.on('moveend',()=>{clearTimeout(vsT);vsT=setTimeout(()=>{markers();vsearch()},500);if(APPC&&uMove){uMove=false;const c=map.getCenter();q('arb').style.display=(!colRun&&hv(my,mx,c.lat,c.lng)>400)?'block':'none'}});
const addRad=()=>{try{if(map.getSource('rad'))return;map.addSource('rad',{type:'geojson',data:{type:'FeatureCollection',features:[]}});map.addLayer({id:'radf',type:'fill',source:'rad',paint:{'fill-color':'#ff6b35','fill-opacity':0.05}});map.addLayer({id:'radl',type:'line',source:'rad',paint:{'line-color':'#ff6b35','line-width':1.5,'line-opacity':0.6,'line-dasharray':[2,2]}});radCircle()}catch(_){}};
if(map.isStyleLoaded())addRad();map.on('load',addRad);map.on('styledata',()=>{if(!map.getSource('rad')&&map.isStyleLoaded())addRad()});
ready=true;draw(true)}catch(e){q('mapc').innerHTML='<div style="padding:20px;font-size:14px;color:#888">지도 오류: '+esc(e.message)+'</div>'}};
if(W.maplibregl&&W.maplibregl.Map)initMap();else{const sv={define:W.define,module:W.module,exports:W.exports};try{W.define=undefined;W.module=undefined;W.exports=undefined}catch(_){}const restore=()=>{try{W.define=sv.define;W.module=sv.module;W.exports=sv.exports}catch(_){}};const js=D.createElement('script');js.src='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';js.onload=()=>{restore();initMap()};js.onerror=()=>{restore();q('mapc').innerHTML='<div style="padding:20px;font-size:14px;color:#888">지도 로딩 실패 (목록은 정상)</div>'};D.head.appendChild(js)}
const toObj=v=>({id:v.id,name:v.name,cat:v.category||'',sc:v.visitorReviewScore?n(v.visitorReviewScore):null,rc:n(v.visitorReviewCount),x:n(v.x),y:n(v.y),ad:/Ad/.test(v.__typename)});
q('sr').addEventListener('submit',async e=>{e.preventDefault();const t=q('si').value.trim();q('si').blur();term=t;if(!t){draw(true);return}
showLoad('"'+t+'" 찾는 중','내 근처에서 검색해요');
try{const tx=await(await fetch(LU(mx.toFixed(6),my.toFixed(6),t,1),{credentials:'include'})).text();const st=parse(tx);const have=new Set(P.map(o=>o.id));
for(const v of Object.values(st||{})){if(!(v&&v.name&&v.id&&v.x&&v.y&&'visitorReviewScore' in v))continue;if(have.has(v.id)){const o=P.find(z=>z.id===v.id);if(o&&o.sc==null&&v.visitorReviewScore)o.sc=n(v.visitorReviewScore);continue}have.add(v.id);P.push(toObj(v))}}catch(_){}
recalc();sel=null;draw(true);hideLoad()});
q('si').addEventListener('input',()=>{if(!q('si').value.trim()&&term){term='';draw(true)}});
q('arb').onclick=()=>{if(!map)return;if(colRun){toast('지금 받는 중이에요');return}const c=map.getCenter();manual=true;autoRad=true;mx=c.lng;my=c.lat;acc=null;src='선택한 위치';q('arb').style.display='none';recalc();info();loadC(false);wBar();setTimeout(()=>{if(!colRun)toast('이 지역 기준 · ◎ 누르면 내 위치로')},300)};
q('meb').onclick=async()=>{manual=false;autoRad=true;q('arb').style.display='none';if(gx){mx=gx;my=gy;src='현재 위치'}else{toast('내 위치 찾는 중...',true);try{const c=await geo();mx=gx=c.longitude;my=gy=c.latitude;acc=c.accuracy;src='현재 위치'}catch(_){}}recalc();info();draw(true);wBar();if(APPC&&!colRun){const a=nearArea(mx,my);if(!a||a.err)setTimeout(()=>loadC(false),600)}toast('내 위치로 이동했어요')};
q('rf').onclick=()=>{if(APPC){term='';q('si').value='';if(colRun){toast('지금 받는 중이에요 · '+P.length+'곳');return}
if(colT&&Date.now()-colT<120000&&cx0!=null&&hv(my,mx,cy0,cx0)<300){recalc();info();draw(false);toast('방금 받았어요 · 거리만 새로 계산했어요');return}
loadC(true);return}
term='';q('si').value='';const near=lx!=null&&P.length&&hv(my,mx,ly,lx)<200&&Date.now()-lT<1800000;
if(Date.now()<blockUntil){if(near){recalc();draw(false)}toast('네이버가 잠시 막았어요 · '+Math.ceil((blockUntil-Date.now())/1000)+'초 뒤 다시 눌러주세요');return}
if(near&&bgRun){recalc();info();draw(false);toast('작은 가게 아직 찾는 중 · 거리만 새로 계산했어요');return}
if(near&&pend.length){resume();return}
if(near){recalc();info();draw(false);toast('같은 자리라 목록은 그대로 · 거리만 새로 계산했어요');return}
load()};
W.addEventListener('touchstart',e=>{if(!(e.target&&e.target.closest&&e.target.closest('.mapw')))lastTouch=Date.now()},{passive:true,capture:true});W.addEventListener('scroll',()=>{lastTouch=Date.now()},{passive:true,capture:true});
const xb=q('x');if(xb)xb.onclick=()=>{b.remove();W.__nvw!=null&&G&&G.clearWatch(W.__nvw)};
if(G)W.__nvw=G.watchPosition(p=>{const c=p.coords;gx=c.longitude;gy=c.latitude;if(manual){if(me)me.setLngLat([gx,gy]);return}if(hv(my,mx,c.latitude,c.longitude)<10&&Math.abs((acc||0)-c.accuracy)<10)return;mx=c.longitude;my=c.latitude;acc=c.accuracy;src='현재 위치';recalc();info();draw()},()=>{},{enableHighAccuracy:true,maximumAge:0});
if(APPC){loadC(false);wBar()}else await load();
})()
