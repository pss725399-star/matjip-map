(async()=>{
const D=document,W=window,H=location.hostname,G=navigator.geolocation;
const geo=()=>new Promise((ok,no)=>{if(!G)return no(new Error('위치 사용 불가'));G.getCurrentPosition(p=>ok(p.coords),no,{enableHighAccuracy:true,timeout:15000,maximumAge:0})});
const PL=/(^|\.)place\.naver\.com$/.test(H);const LU=(x,y,qq,st)=>(PL?location.origin:'https://pcmap.place.naver.com')+'/restaurant/list?query='+encodeURIComponent(qq||'음식점')+'&x='+x+'&y='+y+'&start='+(st||1)+'&display=70';
if(!PL){try{const c=await geo();location.href=LU(c.longitude.toFixed(6),c.latitude.toFixed(6))}catch(e){alert('위치 권한을 허용해주세요: '+e.message)}return}
const n=t=>parseFloat(String(t||'').replace(/,/g,''))||0;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const parse=t=>{const i=t.indexOf('__APOLLO_STATE__');if(i<0)return null;const j=t.indexOf('{',i);let d=0,qs=0,es=0,k=j;for(;k<t.length;k++){const c=t[k];if(qs){if(es)es=0;else if(c==='\\')es=1;else if(c==='"')qs=0}else if(c==='"')qs=1;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}return JSON.parse(t.slice(j,k+1))};
const hv=(a,bb,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-bb)*r/2)**2;return 12742000*Math.asin(Math.sqrt(h))};
const fd=d=>d>=1000?(d/1000).toFixed(1)+'km':Math.round(d)+'m';
const col=sc=>sc==null?'gray':sc>=4.8?'crimson':sc>=4.5?'darkorange':'steelblue';
const old=D.getElementById('nvrate');if(old){old.remove();W.__nvw!=null&&G&&G.clearWatch(W.__nvw)}
const b=D.createElement('div');b.id='nvrate';
b.style.cssText='position:fixed;inset:0;z-index:2147483647;background:white;display:flex;flex-direction:column;font:15px sans-serif;color:black';
b.innerHTML='<div style="padding:8px;border-bottom:1px solid gainsboro"><b class=t>내 위치 찾는 중...</b> <select class=k><option value=sc>평점순</option><option value=d>가까운순</option><option value=rc>리뷰많은순</option></select> 최소리뷰 <input class=m type=number value=10 style="width:50px"> 반경 <select class=r><option value=99999>전체</option><option value=500>500m</option><option value=1000>1km</option><option value=2000>2km</option><option value=3000>3km</option></select> <button class=g>여기서 다시 찾기</button> <button class=x>닫기</button><div class=s style="font-size:12px;color:gray;margin-top:4px"></div></div><iframe class=f style="display:block;width:100vw;height:42vh;border:0;flex:none"></iframe><div class=l style="flex:1;overflow:auto;padding:0 10px"></div>';
D.body.appendChild(b);
const q=c=>b.querySelector('.'+c);
let mx=0,my=0,acc=null,src='',P=[],diag='',ML,map,lay,me,ring,manual=false;
const info=()=>{q('s').innerHTML='내 위치: '+src+(acc!=null?' (오차 ±'+Math.round(acc)+'m)':'')+' · 위치가 틀리면 지도에서 내 위치를 클릭 · 도보시간은 직선거리 기준 추정 · 회색 번호는 별점 비공개·없음'+(diag?' · 일부실패:'+esc(diag):'')};
const recalc=()=>{P.forEach(o=>{o.d=hv(my,mx,o.y,o.x);o.w=Math.max(1,Math.round(o.d*1.3/70))})};
const pop=o=>'<b>'+esc(o.name)+'</b><br>★ '+(o.sc??'-')+' · 리뷰 '+o.rc.toLocaleString()+'<br>'+fd(o.d)+' · 도보 약 '+o.w+'분<br><a href="https://m.place.naver.com/restaurant/'+o.id+'/home" target=_blank>네이버에서 보기</a>';
const draw=()=>{
if(P.length)q('t').textContent='근처 '+P.length+'곳 (별점 공개 '+P.filter(o=>o.sc!=null).length+'곳)';
const k=q('k').value,mn=+q('m').value||0,rr=+q('r').value;
const a=P.filter(o=>o.rc>=mn&&o.d<=rr).sort((p,r)=>k==='d'?p.d-r.d:k==='rc'?(r.rc-p.rc)||(p.d-r.d):((r.sc??-1)-(p.sc??-1))||(r.rc-p.rc)||(p.d-r.d));
q('l').innerHTML=a.map((o,i)=>'<div data-i="'+i+'" style="padding:9px 0;border-bottom:1px solid gainsboro;cursor:pointer"><span style="display:inline-block;width:22px;height:22px;line-height:22px;border-radius:99px;text-align:center;color:white;font-size:12px;background:'+col(o.sc)+'">'+(i+1)+'</span> <b>'+esc(o.name)+'</b>'+(o.ad?' <small style="color:red">광고</small>':'')+'<br><span style="color:darkorange">★ '+(o.sc??'-')+'</span> · 리뷰 '+o.rc.toLocaleString()+' · <b>'+fd(o.d)+' · 도보 약 '+o.w+'분</b> · '+esc(o.cat)+'</div>').join('')||(P.length?'조건에 맞는 곳 없음 (최소리뷰나 반경을 바꿔보세요)':'불러오는 중...');
q('l').querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{if(!map)return;const o=a[+el.dataset.i];map.setView([o.y,o.x],17);o.mk&&o.mk.openPopup()});
if(!map)return;
me.setLatLng([my,mx]);ring.setLatLng([my,mx]).setRadius(acc||0);
lay.clearLayers();
a.forEach((o,i)=>{o.mk=ML.marker([o.y,o.x],{icon:ML.divIcon({className:'',html:'<div style="background:'+col(o.sc)+';color:white;border-radius:99px;width:24px;height:24px;line-height:24px;text-align:center;font:bold 12px sans-serif;border:2px solid white;box-shadow:0 0 3px gray">'+(i+1)+'</div>',iconSize:[24,24],iconAnchor:[12,12]})}).bindPopup(pop(o));lay.addLayer(o.mk)});
};
const load=async()=>{
const M=new Map();diag='';P=[];draw();
const add=s=>{for(const v of Object.values(s||{})){if(!(v&&v.name&&v.id&&v.x&&v.y&&'visitorReviewScore' in v))continue;const o=M.get(v.id);if(!o||(o.visitorReviewScore==null&&v.visitorReviewScore!=null)||(n(v.visitorReviewCount)>n(o.visitorReviewCount)&&v.visitorReviewScore!=null))M.set(v.id,v)}};
const C=[[0,0],[0.012,0],[-0.012,0],[0,0.015],[0,-0.015],[0.009,0.011],[0.009,-0.011],[-0.009,0.011],[-0.009,-0.011]];
const jobs=[[0,'음식점',1],[0,'음식점',71],[0,'음식점',141],[0,'맛집',1],[0,'맛집',71]];for(let c=1;c<C.length;c++)jobs.push([c,'음식점',1]);
let done=0;const one=async([c,qq,st])=>{const x=(mx+C[c][1]).toFixed(6),y=(my+C[c][0]).toFixed(6);try{const t=await(await fetch(LU(x,y,qq,st),{credentials:'include'})).text();const s=parse(t);if(s)add(s);else diag+=' '+qq+st+':데이터없음'}catch(e){diag+=' '+qq+st+':'+e.message}done++;q('t').textContent='불러오는 중... '+done+'/'+jobs.length+' ('+M.size+'곳)'};
for(let i=0;i<jobs.length;i+=3)await Promise.all(jobs.slice(i,i+3).map(one));
P=[...M.values()].map(v=>({id:v.id,name:v.name,cat:v.category||'',sc:v.visitorReviewScore?n(v.visitorReviewScore):null,rc:n(v.visitorReviewCount),x:n(v.x),y:n(v.y),ad:/Ad/.test(v.__typename)}));
recalc();info();draw();
if(!P.length)q('l').textContent='가게를 못 찾았어요. 이 화면을 캡처해서 보내주세요. '+diag;
if(map)map.setView([my,mx],16);
};
try{const c=await geo();mx=c.longitude;my=c.latitude;acc=c.accuracy;src='실시간 GPS/와이파이'}catch(e){const u=new URLSearchParams(location.search);mx=n(u.get('x'));my=n(u.get('y'));acc=null;src='위치 못 잡음('+e.message+'), 페이지 좌표 사용'}
if(!mx||!my){q('l').textContent='내 위치를 알 수 없어요. 위치 권한을 확인해주세요.';return}
info();
const f=q('f');
f.onload=()=>{try{const fw=f.contentWindow;ML=fw.L;if(!ML||!ML.map)throw new Error('지도 라이브러리 로딩 안 됨');
map=ML.map(fw.document.getElementById('m')).setView([my,mx],16);
ML.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'OpenStreetMap'}).addTo(map);
ring=ML.circle([my,mx],{radius:acc||0,color:'dodgerblue',weight:1,fillOpacity:0.08}).addTo(map);
me=ML.circleMarker([my,mx],{radius:9,color:'white',weight:3,fillColor:'dodgerblue',fillOpacity:1}).addTo(map).bindTooltip('내 위치',{permanent:true,direction:'top'});
lay=ML.layerGroup().addTo(map);
map.on('click',e=>{manual=true;mx=e.latlng.lng;my=e.latlng.lat;acc=null;src='지도에서 직접 지정 (다시 찾기를 누르면 이 위치 기준으로 검색)';recalc();info();draw()});
draw()}catch(e){try{f.contentDocument.body.innerHTML='<div style="padding:20px;font:14px sans-serif">지도 오류: '+esc(e.message)+'</div>'}catch(_){}}};
f.srcdoc='<html><head><link rel=stylesheet href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"><style>html,body{margin:0;padding:0}</style></head><body><div id=m style="width:100vw;height:100vh"></div><script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></'+'script></body></html>';
q('k').onchange=draw;q('m').oninput=draw;q('r').onchange=draw;
q('g').onclick=()=>load();
q('x').onclick=()=>{b.remove();W.__nvw!=null&&G&&G.clearWatch(W.__nvw)};
if(G)W.__nvw=G.watchPosition(p=>{if(manual)return;const c=p.coords;if(hv(my,mx,c.latitude,c.longitude)<10&&Math.abs((acc||0)-c.accuracy)<10)return;mx=c.longitude;my=c.latitude;acc=c.accuracy;src='실시간 GPS/와이파이';recalc();info();draw()},()=>{},{enableHighAccuracy:true,maximumAge:0});
await load();
})()
