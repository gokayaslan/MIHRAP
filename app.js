const $=s=>document.querySelector(s),m=$('#m');
const get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const json=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return (await r.json()).data};
const fail=el=>el.innerHTML='<div class="c">Yüklenemedi. İnternet bağlantını kontrol edip sekmeye tekrar dokun.</div>';
let timer,heading,raf,H,off=0;
async function vakit(){
 clearInterval(timer);
 const city=get('city','Samsun'),pos=get('pos'),ker=get('ker',true);
 m.innerHTML=`<div style="display:flex;gap:8px"><select id="il" style="flex:1">${pos?'<option selected disabled>Konumum (veya il seç)</option>':''}${ILLER.map(i=>`<option ${!pos&&i==city?'selected':''}>${i}</option>`).join('')}</select><button id="loc" style="width:auto">📍</button></div><div id="t"><div class="c">Yükleniyor…</div></div>`;
 $('#il').onchange=e=>{set('city',e.target.value);set('pos',null);show(0)};
 $('#loc').onclick=()=>navigator.geolocation.getCurrentPosition(p=>{set('pos',[p.coords.latitude,p.coords.longitude]);show(0)},()=>alert('Konum alınamadı. Konum iznini açıp tekrar dene.'));
 const el=$('#t'),p2=x=>String(x).padStart(2,'0'),dt=new Date();dt.setDate(dt.getDate()+off);
 const ds=`${p2(dt.getDate())}-${p2(dt.getMonth()+1)}-${dt.getFullYear()}`;
 try{
  const d=await json(pos?`https://api.aladhan.com/v1/timings/${ds}?latitude=${pos[0]}&longitude=${pos[1]}&method=13`:`https://api.aladhan.com/v1/timingsByCity/${ds}?city=${encodeURIComponent(city)}&country=Turkey&method=13`);
  if(!el.isConnected)return;
  const N=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'],K=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'],IC=['🌙','🌅','☀️','🌤️','🌇','🌌'];
  const TX=['İmsak vaktine','Güneşin doğmasına','Öğle namazına','İkindi namazına','Akşam namazına','Yatsı namazına'];
  const raw=K.map(k=>d.timings[k].slice(0,5)),V=raw.map(t=>+t.slice(0,2)*60+ +t.slice(3,5)),T=V.map(v=>(v-V[0])/(V[5]-V[0]));
  const hh=x=>p2(Math.floor(x/60))+':'+p2(x%60),P=t=>{const f=Math.PI*t;return[180-130*Math.cos(f),210-150*Math.sin(f)]};
  const path=(a,b)=>{let s='';for(let k=0;k<=60;k++){const[x,y]=P(a+(b-a)*k/60);s+=(k?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return s};
  const now=()=>{const n=new Date();return n.getHours()*3600+n.getMinutes()*60+n.getSeconds()};
  const nxOf=s=>V.findIndex(v=>v*60>s),HM=['Muharrem','Safer','Rebiülevvel','Rebiülahir','Cemaziyelevvel','Cemaziyelahir','Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'],hj=d.date.hijri;
  const s0=now(),nx0=nxOf(s0),ni=nx0<0?0:nx0,cur=off?-1:V.reduce((a,v,i)=>v*60<=s0?i:a,-1);
  const labels=N.map((n,i)=>{const[x,y]=P(T[i]),dx=(x-180)/130,dy=(y-210)/150,lx=x+dx*30,ly=y+dy*34-10,c=i<=cur?'#e0b46e':'#a9c1e0';
   return `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/><text x="${lx}" y="${ly}" fill="${c}" font-size="14" text-anchor="middle">${n}</text><text x="${lx}" y="${ly+15}" fill="${c}" fill-opacity=".8" font-size="12" text-anchor="middle">${raw[i]}</text>`}).join('');
  const mosque='<ellipse cx="180" cy="200" rx="115" ry="60" fill="url(#gl)"/><g fill="#0d2a52" stroke="#e0b46e" stroke-opacity=".5"><path d="M142 172a38 36 0 0 1 76 0z"/><rect x="118" y="172" width="124" height="38"/><rect x="104" y="126" width="9" height="84"/><rect x="247" y="126" width="9" height="84"/><path d="M103 126l5.5-16 5.5 16zM246 126l5.5-16 5.5 16z"/></g><g fill="#f0b45a"><rect x="130" y="184" width="6" height="12" rx="3"/><rect x="146" y="184" width="6" height="12" rx="3"/><rect x="174" y="180" width="12" height="30" rx="6"/><rect x="208" y="184" width="6" height="12" rx="3"/><rect x="224" y="184" width="6" height="12" rx="3"/></g>';
  const kr=[[V[1],V[1]+45],[V[2]-45,V[2]],[V[4]-45,V[4]]],kv=a=>`${hh(a[0])} – ${hh(a[1])}`,kn=a=>!off&&s0>=a[0]*60&&s0<a[1]*60?' now':'';
  const vr=i=>`<div class="row ${i==cur?'cur':''}"><span>${IC[i]} ${N[i]}</span><b>${raw[i]}</b></div>`,kk=a=>ker?`<div class="row k${kn(a)}"><span>🚫 Kerahat</span><b>${kv(a)}</b></div>`:'';
  el.innerHTML=`<div class="c" style="padding:8px 8px 12px"><svg viewBox="0 0 360 240" style="width:100%"><defs><radialGradient id="gl"><stop offset="0" stop-color="#f08a2e" stop-opacity=".45"/><stop offset="1" stop-color="#f08a2e" stop-opacity="0"/></radialGradient></defs>${mosque}<path d="${path(0,1)}" fill="none" stroke="#6f86a8" stroke-width="3"/><path id="gold" d="" fill="none" stroke="#e0b46e" stroke-width="4" stroke-linecap="round"/>${labels}<circle class="dt" r="13" fill="#fff" fill-opacity=".3" cx="-20" cy="-20"/><circle class="dt" r="8" fill="#fff" cx="-20" cy="-20"/></svg>
  <div style="display:flex;align-items:center;justify-content:space-between"><button class="nv" id="pv">‹</button><div style="text-align:center"><b style="font-size:19px">${pos?'Konumum':city+', Türkiye'}</b><div style="color:var(--gold);font-size:18px">${dt.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})}</div><small style="opacity:.7">Hicri ${hj.day} ${HM[hj.month.number-1]} ${hj.year}</small></div><button class="nv" id="nx">›</button></div></div>
  ${off?'':`<div class="c" style="text-align:center"><div style="color:var(--gold)" id="cl"></div><div id="cd" style="font:700 46px ui-monospace,system-ui;letter-spacing:2px;margin:6px 0">--:--:--</div><div>🕒 Ezan vakti: ${raw[ni]}</div></div>`}
  <div class="row" style="align-items:center"><span>Kerahat vakitlerini göster</span><div class="sw ${ker?'':'off'}" id="sw"><i></i></div></div>
  ${vr(0)}${vr(1)}${kk(kr[0])}${kk(kr[1])}${vr(2)}${vr(3)}${kk(kr[2])}${vr(4)}${vr(5)}`;
  $('#pv').onclick=()=>{off--;vakit()};$('#nx').onclick=()=>{off++;vakit()};$('#sw').onclick=()=>{set('ker',!ker);vakit()};
  if(off)return;
  const tick=()=>{const s=now(),nx=nxOf(s);if(nx!==nx0)return vakit();
   const left=nx<0?V[0]*60+86400-s:V[nx]*60-s;$('#cl').textContent=TX[ni]+' kalan süre:';$('#cd').textContent=p2(Math.floor(left/3600))+':'+p2(Math.floor(left/60)%60)+':'+p2(left%60);
   const tc=Math.min(1,Math.max(0,(s/60-V[0])/(V[5]-V[0]))),[x,y]=P(tc);$('#gold').setAttribute('d',path(0,tc));document.querySelectorAll('.dt').forEach(c=>{c.setAttribute('cx',x);c.setAttribute('cy',y)})};
  tick();timer=setInterval(tick,1000);
 }catch{fail(el)}
}
function kible(){
 const tk=Array.from({length:72},(_,i)=>{const a=i*5,M=a%30==0;return `<line x1="150" y1="14" x2="150" y2="${M?28:a%10==0?23:19}" transform="rotate(${a} 150 150)" stroke="#d8b45a" stroke-opacity="${M?1:.55}" stroke-width="${M?2:1}"/>`}).join('');
 const dr=[['K',0,'#ef7a65'],['D',90],['G',180],['B',270]].map(([t,a,c])=>`<text x="150" y="86" transform="rotate(${a} 150 150)" fill="${c||'#e6f0ef'}" font-size="17" font-family="Georgia,serif" text-anchor="middle">${t}</text>`).join('');
 m.innerHTML=`<style>#cmp{transition:filter .3s}#cmp.ok{filter:drop-shadow(0 0 16px #d8b45a)}</style><div class="c" style="text-align:center"><button id="go">Pusulayı başlat</button>
 <svg id="cmp" viewBox="0 -14 300 314" style="width:100%;max-width:340px"><defs><radialGradient id="g" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#1a4a6e"/><stop offset="1" stop-color="#06141f"/></radialGradient></defs>
 <polygon points="139,-12 161,-12 150,8" fill="#d8b45a"/>
 <g id="dial"><circle cx="150" cy="150" r="140" fill="url(#g)" stroke="#d8b45a" stroke-width="3"/>${tk}${dr}<circle cx="150" cy="150" r="64" fill="none" stroke="#d8b45a" stroke-opacity=".3"/>
 <g id="kb"><rect x="138" y="32" width="24" height="24" rx="3" fill="#111" stroke="#d8b45a" stroke-width="2"/><rect x="138" y="38" width="24" height="5" fill="#d8b45a"/></g></g>
 <circle cx="150" cy="150" r="5" fill="#d8b45a"/></svg><p id="info" style="font-size:18px">Başlatmak için düğmeye dokun. Telefonu yere paralel tut.</p></div>`;
 $('#go').onclick=async()=>{
  try{if(window.DeviceOrientationEvent?.requestPermission)await DeviceOrientationEvent.requestPermission()}catch{}
  navigator.geolocation.getCurrentPosition(p=>{
   $('#go').style.display='none';
   const R=Math.PI/180,a=p.coords.latitude*R,dl=(39.8262-p.coords.longitude)*R,k=21.4225*R;
   const q=(Math.atan2(Math.sin(dl),Math.cos(a)*Math.tan(k)-Math.sin(a)*Math.cos(dl))/R+360)%360;
   $('#kb').setAttribute('transform',`rotate(${q} 150 150)`);
   let cur=0,was=false;const t0=Date.now(),svg=$('#cmp');H=null;
   heading=e=>{const h=e.webkitCompassHeading!=null?e.webkitCompassHeading:(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h==null)return;if(H==null)cur=h;H=h};
   addEventListener('deviceorientationabsolute',heading);addEventListener('deviceorientation',heading);
   const loop=()=>{const dial=$('#dial');if(!dial)return;
    if(H!=null)cur=(cur+(((H-cur+540)%360)-180)*.12+360)%360;
    dial.setAttribute('transform',`rotate(${-cur} 150 150)`);
    const dq=((q-cur+540)%360)-180,ok=H!=null&&Math.abs(dq)<4;svg.classList.toggle('ok',ok);if(ok&&!was&&navigator.vibrate)navigator.vibrate(40);was=ok;
    $('#info').textContent=H==null?(Date.now()-t0>3000?`Pusula sensörü bulunamadı. Kıble, kuzeyden saat yönünde ${Math.round(q)}° yönünde.`:'Pusula bekleniyor…'):ok?'✓ Kıble yönündesin':`Kıble ${Math.round(q)}° · telefonu ${dq>0?'sağa':'sola'} çevir`;
    raf=requestAnimationFrame(loop)};loop();
  },()=>$('#info').textContent='Konum alınamadı. Konum iznini açıp tekrar dene.');
 };
}
async function sure(n){
 m.innerHTML='<div class="c">Yükleniyor…</div>';
 try{const [a,o,t]=await json(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,tr.transliteration,tr.yazir`);
  set('last',n);scrollTo(0,0);
  m.innerHTML=`<button onclick="show(2)">Sure listesine dön</button><h2>${n}. ${SURELER[n-1]}</h2>`+a.ayahs.map((x,i)=>`<div class="c"><div class="ar">${x.text}</div><i>${o.ayahs[i].text}</i><p>${i+1}. ${t.ayahs[i].text}</p></div>`).join('');
 }catch{fail(m)}
}
function kuran(){
 const l=get('last');
 m.innerHTML=(l?`<button onclick="sure(${l})"><b>Kaldığın sure: ${SURELER[l-1]}</b></button>`:'')+SURELER.map((s,i)=>`<button onclick="sure(${i+1})">${i+1}. ${s}</button>`).join('');
}
function namaz(){
 m.innerHTML=`<div class="c"><table><tr><th>Vakit<th>İlk sünnet<th>Farz<th>Son sünnet<th>Toplam</tr>${REKAT.map(r=>`<tr>${r.map(x=>`<td>${x}`).join('')}</tr>`).join('')}</table><p>Yatsıdan sonra ayrıca 3 rekat vitir (vacip) kılınır.</p></div>
 <div class="c"><b>Başlamadan önce:</b> Abdestli ol, temiz bir yerde ve temiz elbiseyle, vaktin girdiğinden emin olarak kıbleye dön. Kerahat vakitlerinde namaz kılınmaz. Aşağıdaki anlatım Hanefi mezhebine göredir; kadınlarda ellerin ve secdenin duruşunda bazı farklar vardır. Ayrıntı için bir ilmihale bak.</div>`
 +NAMAZ.map(n=>`<details class="c"><summary><b>${n[0]}</b></summary>${n[1].map(b=>`<h4>${b[0]}</h4><ol>${b[1].map(x=>`<li>${x}`).join('')}</ol>`).join('')}</details>`).join('');
}
function dua(){
 m.innerHTML=DUALAR.map(d=>`<details class="c"><summary><b>${d[0]}</b></summary><p>${d[1]}</p><div class="ar">${d[2]}</div><i>${d[3]}</i><p>${d[4]}</p></details>`).join('')+'<h3>Namaz sureleri</h3>'+[1,105,106,107,108,109,110,111,112,113,114].map(n=>`<button onclick="sure(${n})">${SURELER[n-1]}</button>`).join('');
}
const TABS=[['Vakitler',vakit,'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M5 4 3 6M19 4l2 2"/>'],['Kıble',kible,'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/>'],['Kur’an',kuran,'<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>'],['Namaz',namaz,'<path d="M5 20v-6a7 7 0 0 1 14 0v6M3 20h18M12 4V2"/>'],['Dualar',dua,'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>']];
function show(i){clearInterval(timer);cancelAnimationFrame(raf);H=null;off=0;removeEventListener('deviceorientation',heading);removeEventListener('deviceorientationabsolute',heading);
 $('#nav').innerHTML=TABS.map((t,j)=>`<button class="${i==j?'on':''}" onclick="show(${j})"><svg viewBox="0 0 24 24">${t[2]}</svg>${t[0]}</button>`).join('');$('#sub').textContent=TABS[i][0];scrollTo(0,0);TABS[i][1]()}
show(0);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
