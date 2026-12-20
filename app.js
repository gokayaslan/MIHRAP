const $=s=>document.querySelector(s),m=$('#m');
const get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const json=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return (await r.json()).data};
const fail=el=>el.innerHTML='<div class="c">Yüklenemedi. İnternet bağlantını kontrol edip sekmeye tekrar dokun.</div>';
let timer,heading,raf,H,off=0,AU=[],PA=null,PI=0;
const vib=ms=>{try{if(get('vib',true)&&navigator.vibrate)navigator.vibrate(ms)}catch{}};
const API=ds=>{const p=get('pos');return p?`https://api.aladhan.com/v1/timings/${ds}?latitude=${p[0]}&longitude=${p[1]}&method=13`:`https://api.aladhan.com/v1/timingsByCity/${ds}?city=${encodeURIComponent(get('city','Samsun'))}&country=Turkey&method=13`};
async function vakit(){
 clearInterval(timer);
 const city=get('city','Samsun'),pos=get('pos'),ker=get('ker',true);
 m.innerHTML=`<div style="display:flex;gap:8px"><select id="il" style="flex:1">${pos?'<option selected disabled>Konumum (veya il seç)</option>':''}${ILLER.map(i=>`<option ${!pos&&i==city?'selected':''}>${i}</option>`).join('')}</select><button id="loc" style="width:auto">📍</button></div><div style="display:flex;gap:8px"><input id="ilce" placeholder="İlçe ara (örn. Atakum)" style="flex:1"><button id="ara" style="width:auto">Ara</button></div><div id="sn"></div><div id="t"><div class="c">Yükleniyor…</div></div>`;
 $('#il').onchange=e=>{set('city',e.target.value);set('pos',null);set('yer',null);plan();show(0)};
 $('#loc').onclick=()=>navigator.geolocation.getCurrentPosition(p=>{set('pos',[p.coords.latitude,p.coords.longitude]);set('yer',null);plan();show(0)},()=>alert('Konum alınamadı. Konum iznini açıp tekrar dene.'));
 $('#ara').onclick=araIlce;$('#ilce').onkeydown=e=>{if(e.key==='Enter')araIlce()};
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
  const ram=!off&&(hj.month.number==9||get('ram',false)),s0=now(),nx0=nxOf(s0),ni=nx0<0?0:nx0,cur=off?-1:V.reduce((a,v,i)=>v*60<=s0?i:a,-1);
  const labels=N.map((n,i)=>{const[x,y]=P(T[i]),dx=(x-180)/130,dy=(y-210)/150,lx=x+dx*30,ly=y+dy*34-10,nx=!off&&i==ni,c=nx?'#ffa94d':i<=cur?'#7fb89a':'#a9c1e0';
   return `<circle cx="${x}" cy="${y}" r="${nx?8:6}" fill="${c}"/><text x="${lx}" y="${ly}" fill="${c}" font-size="14" text-anchor="middle">${n}</text><text x="${lx}" y="${ly+15}" fill="${c}" fill-opacity=".8" font-size="12" text-anchor="middle">${raw[i]}</text>`}).join('');
  const mosque='<g transform="translate(180 210) scale(.85) translate(-180 -210)"><ellipse cx="180" cy="200" rx="115" ry="60" fill="url(#gl)"/><g fill="#0d2a52" stroke="#e0b46e" stroke-opacity=".5"><path d="M142 172a38 36 0 0 1 76 0z"/><rect x="118" y="172" width="124" height="38"/><rect x="104" y="126" width="9" height="84"/><rect x="247" y="126" width="9" height="84"/><path d="M103 126l5.5-16 5.5 16zM246 126l5.5-16 5.5 16z"/></g><g fill="#f0b45a"><rect x="130" y="184" width="6" height="12" rx="3"/><rect x="146" y="184" width="6" height="12" rx="3"/><rect x="174" y="180" width="12" height="30" rx="6"/><rect x="208" y="184" width="6" height="12" rx="3"/><rect x="224" y="184" width="6" height="12" rx="3"/></g></g>';
  const kr=[[V[1],V[1]+45],[V[2]-45,V[2]],[V[4]-45,V[4]]],kv=a=>`${hh(a[0])} – ${hh(a[1])}`,kn=a=>!off&&s0>=a[0]*60&&s0<a[1]*60?' now':'';
  const vr=i=>`<div class="row ${i==cur?'cur':!off&&i==ni?'next':!off&&i<cur?'past':''}"><span>${IC[i]} ${N[i]}</span><b>${raw[i]}</b></div>`,kk=a=>ker?`<div class="row k${kn(a)}"><span>🚫 Kerahat</span><b>${kv(a)}</b></div>`:'';
  el.innerHTML=`<div class="c" style="padding:8px 8px 12px;--gold:#e0b46e;--ink:#efe6d2;--card:#0a1d3a;--line:#e0b46e55;background:#0a1d3a;color:#efe6d2"><svg viewBox="0 0 360 240" style="width:100%"><defs><radialGradient id="gl"><stop offset="0" stop-color="#f08a2e" stop-opacity=".45"/><stop offset="1" stop-color="#f08a2e" stop-opacity="0"/></radialGradient></defs>${mosque}<path d="${path(0,1)}" fill="none" stroke="#6f86a8" stroke-width="3"/><path id="gold" d="" fill="none" stroke="#e0b46e" stroke-width="4" stroke-linecap="round"/>${labels}<line id="ln" x1="180" y1="204" x2="180" y2="204" stroke="#f3d9a0" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/><circle cx="180" cy="204" r="4" fill="#e0b46e"/><circle class="dt" r="13" fill="#fff" fill-opacity=".3" cx="-20" cy="-20"/><circle class="dt" r="8" fill="#fff" cx="-20" cy="-20"/></svg>
  <div style="display:flex;justify-content:center;gap:14px;font-size:12px;margin:2px 0 8px"><span style="color:#7fb89a">● Geçen</span><span style="color:#ffa94d">● Yaklaşan</span><span style="color:#a9c1e0">● Sonraki</span></div>
  <div style="display:flex;align-items:center;justify-content:space-between"><button class="nv" id="pv">‹</button><div style="text-align:center"><b style="font-size:19px">${pos?(get('yer')||'Konumum'):city+', Türkiye'}</b><div style="color:var(--gold);font-size:18px">${dt.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})}</div><small style="opacity:.7">Hicri ${hj.day} ${HM[hj.month.number-1]} ${hj.year}</small></div><button class="nv" id="nx">›</button></div></div>
  ${off?'':`<div class="c" style="text-align:center"><div style="color:var(--gold)" id="cl"></div><div id="cd" style="font:700 46px ui-monospace,system-ui;letter-spacing:2px;margin:6px 0">--:--:--</div><div>🕒 Ezan vakti: ${raw[ni]}</div></div>`}
  ${ram?'<div class="c" style="text-align:center"><div id="rl" style="color:var(--gold)"></div><div id="rd" style="font:700 32px ui-monospace,system-ui">--:--:--</div></div>':''}
  <div class="row" style="align-items:center"><span>Kerahat vakitlerini göster</span><div class="sw ${ker?'':'off'}" id="sw"><i></i></div></div>
  ${vr(0)}${vr(1)}${kk(kr[0])}${kk(kr[1])}${vr(2)}${vr(3)}${kk(kr[2])}${vr(4)}${vr(5)}<div id="gun"></div>`;
  $('#pv').onclick=()=>{off--;vakit()};$('#nx').onclick=()=>{off++;vakit()};$('#sw').onclick=()=>{set('ker',!ker);vakit()};
  gun();if(off)return;
  const tick=()=>{const s=now(),nx=nxOf(s);if(nx!==nx0)return vakit();
   const left=nx<0?V[0]*60+86400-s:V[nx]*60-s;$('#cl').textContent=TX[ni]+' kalan süre:';$('#cd').textContent=p2(Math.floor(left/3600))+':'+p2(Math.floor(left/60)%60)+':'+p2(left%60);
   {const rd=$('#rd');if(rd){const g=s<V[0]*60?V[0]*60-s:s<V[4]*60?V[4]*60-s:V[0]*60+86400-s;$('#rl').textContent=s>=V[0]*60&&s<V[4]*60?'🌅 İftara kalan süre':'🌙 Sahura (imsak) kalan süre';rd.textContent=p2(Math.floor(g/3600))+':'+p2(Math.floor(g/60)%60)+':'+p2(g%60)}}
   const tc=Math.min(1,Math.max(0,(s/60-V[0])/(V[5]-V[0]))),[x,y]=P(tc);$('#gold').setAttribute('d',path(0,tc));{const dx=P(tc)[0]-180,dy=P(tc)[1]-204,L=Math.hypot(dx,dy)||1,k=Math.max(0,L-14)/L,ln=$('#ln');ln.setAttribute('x2',180+dx*k);ln.setAttribute('y2',204+dy*k)}document.querySelectorAll('.dt').forEach(c=>{c.setAttribute('cx',x);c.setAttribute('cy',y)})};
  tick();timer=setInterval(tick,1000);
 }catch{fail(el)}
}
function kible(){
 const tk=Array.from({length:72},(_,i)=>{const a=i*5,M=a%30==0;return `<line x1="150" y1="16" x2="150" y2="${M?30:a%10==0?25:21}" transform="rotate(${a} 150 150)" stroke="#e0b46e" stroke-opacity="${M?.95:.45}" stroke-width="${M?2:1}"/>`}).join('');
 const dr=[['K',0,'#ff8a75'],['D',90],['G',180],['B',270]].map(([t,a,c])=>`<text x="150" y="90" transform="rotate(${a} 150 150)" fill="${c||'#dfe9f2'}" font-size="16" font-weight="600" font-family="system-ui,sans-serif" text-anchor="middle">${t}</text>`).join('');
 m.innerHTML=`<style>#cmp{transition:filter .4s}#cmp.ok{filter:drop-shadow(0 0 18px #4be3a0)}#cmp .bz{transition:stroke .3s}#cmp.ok .bz{stroke:#4be3a0}#cmp.ok .bg{fill:#4be3a0}</style><div class="c" style="text-align:center"><svg id="cmp" viewBox="0 -16 300 316" style="width:100%;max-width:340px"><defs><radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#1d4f78"/><stop offset=".7" stop-color="#0a2238"/><stop offset="1" stop-color="#050f19"/></radialGradient><linearGradient id="bzg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc9b"/><stop offset="1" stop-color="#9a6a24"/></linearGradient></defs>
 <polygon points="140,-14 160,-14 150,6" fill="#e0b46e"/><circle class="bz" cx="150" cy="150" r="142" fill="none" stroke="url(#bzg)" stroke-width="5"/>
 <g id="dial"><circle cx="150" cy="150" r="138" fill="url(#g)"/><circle cx="150" cy="150" r="118" fill="none" stroke="#fff" stroke-opacity=".08"/>${tk}${dr}
 <g id="kb"><line x1="150" y1="150" x2="150" y2="66" stroke="#e0b46e" stroke-opacity=".6" stroke-dasharray="3 5" stroke-width="2"/><circle class="bg" cx="150" cy="44" r="19" fill="#e0b46e"/><rect x="139" y="33" width="22" height="22" rx="3" fill="#0b0b0f"/><rect x="139" y="39" width="22" height="4" fill="#e0b46e"/><rect x="147" y="46" width="6" height="9" rx="1.5" fill="#e0b46e"/></g></g>
 <circle cx="150" cy="150" r="46" fill="#071a2b" stroke="#e0b46e" stroke-opacity=".5"/><text id="hd" x="150" y="158" fill="#fff" font-size="26" font-weight="700" font-family="system-ui,sans-serif" text-anchor="middle">--°</text><text x="150" y="178" fill="#e0b46e" font-size="10" text-anchor="middle" letter-spacing="2">PUSULA</text></svg>
 <p id="info" style="font-size:18px">Konum ve pusula izni bekleniyor…</p><button id="go" style="display:none">Tekrar dene</button></div>`;
 let started=0;
 const go=(lat,lon)=>{if(started)return;started=1;
  const R=Math.PI/180,a=lat*R,dl=(39.8262-lon)*R,k=21.4225*R;
  const q=(Math.atan2(Math.sin(dl),Math.cos(a)*Math.tan(k)-Math.sin(a)*Math.cos(dl))/R+360)%360;
  $('#kb').setAttribute('transform',`rotate(${q} 150 150)`);
  let cur=0,was=false;const t0=Date.now(),svg=$('#cmp');H=null;
  heading=e=>{const h=e.webkitCompassHeading!=null?e.webkitCompassHeading:(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h==null)return;if(H==null)cur=h;H=h};
  addEventListener('deviceorientationabsolute',heading);addEventListener('deviceorientation',heading);
  const loop=()=>{const dial=$('#dial');if(!dial)return;
   if(H!=null)cur=(cur+(((H-cur+540)%360)-180)*.12+360)%360;
   dial.setAttribute('transform',`rotate(${-cur} 150 150)`);$('#hd').textContent=H==null?'--°':Math.round(cur)+'°';
   const dq=((q-cur+540)%360)-180,ok=H!=null&&Math.abs(dq)<4;svg.classList.toggle('ok',ok);if(ok&&!was)vib(40);was=ok;
   if(H==null&&Date.now()-t0>3000)$('#go').style.display='block';
   $('#info').textContent=H==null?(Date.now()-t0>3000?`Pusula izni verilmedi ya da sensör yok. Kıble, kuzeyden saat yönünde ${Math.round(q)}° yönünde.`:'Pusula bekleniyor…'):ok?'✓ Kıble yönündesin':`Kıble ${Math.round(q)}° · telefonu ${dq>0?'sağa':'sola'} çevir`;
   raf=requestAnimationFrame(loop)};loop()};
 const perm=()=>{try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{})}catch{}};
 const start=()=>{perm();$('#go').style.display='none';
  navigator.geolocation.getCurrentPosition(p=>go(p.coords.latitude,p.coords.longitude),()=>{$('#info').textContent='Konum alınamadı. Konum iznini açıp tekrar dene.';$('#go').style.display='block'},{maximumAge:600000,timeout:15000})};
 $('#go').onclick=()=>{perm();if(!started)start()};
 start();
}
let CN=1;
async function sure(n,at){CN=n;
 m.innerHTML='<div class="c">Yükleniyor…</div>';
 try{const [ar,o,t,au]=await json(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,tr.transliteration,tr.yazir,ar.alafasy`);
  set('last',n);stopA();AU=(au?au.ayahs:[]).map(x=>x.audio);scrollTo(0,0);const bm=get('bm',[]),fs=get('ar',26),so=get('so',true),sm=get('sm',true);
  m.innerHTML=`<button onclick="show(2)">Sure listesine dön</button><h2>${n}. ${SURELER[n-1]}</h2><div class="seg"><button onclick="fz(-2)">A−</button><button onclick="fz(2)">A+</button><button class="${so?'on':''}" onclick="tg2('so')">Okunuş</button><button class="${sm?'on':''}" onclick="tg2('sm')">Meal</button></div><div class="seg"><button id="pl" onclick="playS()">▶ Dinle</button></div>`+ar.ayahs.map((x,i)=>`<div class="c" id="a${i+1}"><div style="display:flex;justify-content:space-between;align-items:center"><small>${n}:${i+1} <button style="width:auto;display:inline;border:0;background:none;margin:0;padding:0 6px;color:var(--gold)" onclick="playS(${i+1})">▶</button></small><button id="b${i+1}" style="width:auto;border:0;background:none;margin:0;font-size:22px;color:var(--gold)" onclick="bmk(${n},${i+1})">${bm.includes(n+':'+(i+1))?'★':'☆'}</button></div><div class="ar" style="font-size:${fs}px">${x.text}</div>${so?`<i>${o.ayahs[i].text}</i>`:''}${sm?`<p>${i+1}. ${t.ayahs[i].text}</p>`:''}</div>`).join('');
  if(at){const e=document.getElementById('a'+at);if(e)e.scrollIntoView({block:'center'})}
 }catch{fail(m)}
}
function fz(d){set('ar',Math.min(44,Math.max(18,get('ar',26)+d)));sure(CN)}
function tg2(k){set(k,!get(k,true));sure(CN)}
function bmk(n,a){let b=get('bm',[]);const k=n+':'+a;b=b.includes(k)?b.filter(x=>x!==k):[...b,k];set('bm',b);$('#b'+a).textContent=b.includes(k)?'★':'☆';vib(15)}
let kq='';
const SL=()=>{const f=x=>x.toLocaleLowerCase('tr').replace(/[âîû’'-]/g,c=>({'â':'a','î':'i','û':'u'}[c]||'')),q=f(kq);return SURELER.map((s,i)=>[s,i+1]).filter(x=>!q||f(x[0]).includes(q)||String(x[1])==q).map(x=>`<button onclick="sure(${x[1]})">${x[1]}. ${x[0]}</button>`).join('')||'<p>Sure bulunamadı.</p>'};
function kqs(v){kq=v;$('#sl').innerHTML=SL()}
async function mealAra(){const q=kq.trim();if(q.length<3)return;const o=$('#sl');o.innerHTML='Aranıyor…';
 try{const r=await json(`https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/tr.yazir`);o.innerHTML=r.matches.slice(0,25).map(x=>`<button onclick="sure(${x.surah.number},${x.numberInSurah})"><b>${SURELER[x.surah.number-1]} ${x.numberInSurah}</b><br><small>${x.text}</small></button>`).join('')||'<p>Sonuç bulunamadı.</p>'}catch{o.innerHTML='<p>Arama yapılamadı.</p>'}}
const bmList=()=>{const b=get('bm',[]);return b.length?b.map(x=>{const[n,a]=x.split(':');return `<button onclick="sure(${n},${a})">★ ${SURELER[n-1]}, ${a}. ayet</button>`}).join(''):'<p>Henüz yer imi yok. Sure içinde ayetin yanındaki ☆ işaretine dokun.</p>'};
function kd(t){set('kd',t);show(2)}
function kuran(){const k=get('kd',0),l=get('last');
 m.innerHTML=`<div class="seg">${['Kur’an','Dualar','Yer imleri'].map((x,i)=>`<button class="${k==i?'on':''}" onclick="kd(${i})">${x}</button>`).join('')}</div>`+(k==1?duaBody():k==2?bmList():`<input id="kqi" placeholder="Sure adı ya da mealde kelime ara" oninput="kqs(this.value)" value="${kq}"><button onclick="mealAra()">Mealde ara</button>`+(l?`<button onclick="sure(${l})"><b>Kaldığın sure: ${SURELER[l-1]}</b></button>`:'')+`<div id="sl">${SL()}</div>`)}
function namaz(){
 m.innerHTML=`<div class="c"><table><tr><th>Vakit<th>İlk sünnet<th>Farz<th>Son sünnet<th>Toplam</tr>${REKAT.map(r=>`<tr>${r.map(x=>`<td>${x}`).join('')}</tr>`).join('')}</table><p>Yatsıdan sonra ayrıca 3 rekat vitir (vacip) kılınır.</p></div>
 <div class="c"><b>Başlamadan önce:</b> Abdestli ol, temiz bir yerde ve temiz elbiseyle, vaktin girdiğinden emin olarak kıbleye dön. Kerahat vakitlerinde namaz kılınmaz. Aşağıdaki anlatım Hanefi mezhebine göredir; kadınlarda ellerin ve secdenin duruşunda bazı farklar vardır. Ayrıntı için bir ilmihale bak.</div>`
 +NAMAZ.map(n=>`<details class="c"><summary><b>${n[0]}</b></summary>${n[1].map(b=>`<h4>${b[0]}</h4><ol>${b[1].map(x=>`<li>${x}`).join('')}</ol>`).join('')}</details>`).join('');
}
function duaBody(){return DUALAR.map(d=>`<details class="c"><summary><b>${d[0]}</b></summary><p>${d[1]}</p><div class="ar">${d[2]}</div><i>${d[3]}</i><p>${d[4]}</p></details>`).join('')+'<h3>Günlük dualar</h3>'+GUNDUA.map(d=>`<details class="c"><summary><b>${d[0]}</b></summary><p>${d[1]}</p><div class="ar">${d[2]}</div><i>${d[3]}</i><p>${d[4]}</p></details>`).join('')+'<h3>Namaz sureleri</h3>'+[1,105,106,107,108,109,110,111,112,113,114].map(n=>`<button onclick="sure(${n})">${SURELER[n-1]}</button>`).join('')+'<button onclick="sure(2,255)">Âyetel Kürsî (Bakara 255)</button>'}
const TI=['İmsak vakti','Güneş doğdu','Öğle ezanı vakti','İkindi ezanı vakti','Akşam ezanı vakti','Yatsı ezanı vakti'],BO=['Sabah namazı vakti girdi','Güneş doğdu, sabah namazının vakti çıktı','Öğle namazı vakti girdi','İkindi namazı vakti girdi','Akşam namazı vakti girdi','Yatsı namazı vakti girdi'];
let nt=[];
const notif=(t,b,v)=>navigator.serviceWorker.ready.then(r=>r.showNotification(t,{body:b,icon:'icon-192.png',badge:'icon-192.png',tag:'v'+t,renotify:true,vibrate:get('vib',true)?[200,100,200]:[]})).catch(()=>{});
async function plan(){pushSync();nt.forEach(clearTimeout);nt=[];if(get('push',false)&&PS().url)return;
 if(!get('bil',false)||!('Notification' in window)||Notification.permission!=='granted')return;
 try{const n=new Date(),p=x=>String(x).padStart(2,'0'),j=await json(API(`${p(n.getDate())}-${p(n.getMonth()+1)}-${n.getFullYear()}`));
  ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].forEach((k,i)=>{const t=j.timings[k].slice(0,5),at=new Date();at.setHours(+t.slice(0,2),+t.slice(3,5),0,0);const w=at-Date.now();if(w>0)nt.push(setTimeout(()=>notif(TI[i],`${BO[i]} (${t}).`),w))});
  const md=new Date();md.setHours(24,0,5,0);nt.push(setTimeout(plan,md-Date.now()))}catch{}}
function ayar(){
 const sw=(id,t,on)=>`<div class="row" style="align-items:center"><span>${t}</span><div class="sw ${on?'':'off'}" id="${id}"><i></i></div></div>`;
 m.innerHTML=TEMA()+IKON()+sw('s1','Vakit bildirimleri',get('bil',false))+sw('s2','Titreşim',get('vib',true))+sw('s3','Ramazan modu (sahur ve iftar sayacı)',get('ram',false))+sw('s4','Uygulama kapalıyken bildirim (sunucu)',get('push',false))+'<p style="opacity:.75;font-size:14px">Bildirim, vakit girdiğinde “Akşam ezanı vakti” gibi bir uyarı gösterir. Uygulama açıkken ya da arka planda canlıyken çalışır; telefon uygulamayı tamamen kapatırsa gelmeyebilir. Titreşim; tesbih, kıble ve bildirimde kullanılır (iPhone web uygulamalarında titreşimi desteklemez).</p><button id="tn">Test bildirimi gönder</button><p id="st"></p><p style="opacity:.5;font-size:12px">Sürüm 12</p>';
 $('#s1').onclick=async()=>{if(!get('bil',false)){if(!('Notification' in window)){$('#st').textContent='Bu tarayıcı bildirimleri desteklemiyor. iPhone’da önce uygulamayı ana ekrana ekle.';return}
  if(await Notification.requestPermission()!=='granted'){$('#st').textContent='Bildirim izni verilmedi. Telefon ayarlarından izin ver.';return}set('bil',true)}else set('bil',false);plan();ayar()};
 $('#s2').onclick=()=>{set('vib',!get('vib',true));vib(60);ayar()};
 $('#s3').onclick=()=>{set('ram',!get('ram',false));ayar()};
 $('#s4').onclick=async()=>{if(!PS().url){$('#st').textContent='Bildirim sunucusu henüz kurulmadı. bildirim-sunucusu/KURULUM.md dosyasına bak.';return}
  if(!get('push',false)){if(!('Notification' in window)||await Notification.requestPermission()!=='granted'){$('#st').textContent='Bildirim izni gerekli.';return}set('push',true);pushSync()}else{set('push',false);pushOff()}ayar()};
 $('#tn').onclick=()=>{if(window.Notification&&Notification.permission==='granted')notif('Mihrap','Bildirimler çalışıyor ✓');else $('#st').textContent='Önce vakit bildirimlerini aç.'};
}
async function imsakiye(){
 m.innerHTML='<div class="c">Yükleniyor…</div>';
 const pos=get('pos'),city=get('city','Samsun'),n=new Date(),MS=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],MN=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],G={Mon:'Pzt',Tue:'Sal',Wed:'Çar',Thu:'Per',Fri:'Cum',Sat:'Cmt',Sun:'Paz'},K=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
 try{const ms=[0,1,2].map(i=>new Date(n.getFullYear(),n.getMonth()+i,1));
  const R=await Promise.all(ms.map(async d=>{const y=d.getFullYear(),mo=d.getMonth()+1,k='im'+(pos?pos.join(','):city)+y+'-'+mo;let c=get(k);
   if(!c){const r=await json(pos?`https://api.aladhan.com/v1/calendar/${y}/${mo}?latitude=${pos[0]}&longitude=${pos[1]}&method=13`:`https://api.aladhan.com/v1/calendarByCity/${y}/${mo}?city=${encodeURIComponent(city)}&country=Turkey&method=13`);
    c=r.map(x=>[+x.date.gregorian.day,G[x.date.gregorian.weekday.en],...K.map(q=>x.timings[q].slice(0,5))]);set(k,c)}return c}));
  m.innerHTML=`<div class="c" style="text-align:center">${pos?(get('yer')||'Konumum'):city+', Türkiye'} · İmsakiye</div>`+R.map((c,i)=>`<h3>${MN[ms[i].getMonth()]} ${ms[i].getFullYear()}</h3><div class="ir hd"><span>Tarih</span><span>İmsak</span><span>Güneş</span><span>Öğle</span><span>İkindi</span><span>Akşam</span><span>Yatsı</span></div>`+c.map(r=>{const t=i==0&&r[0]==n.getDate();return `<div class="ir ${t?'today':''}" ${t?'id="bugun"':''}><span>${r[0]} ${MS[ms[i].getMonth()]} ${r[1]}</span>${r.slice(2).map(x=>`<span>${x}</span>`).join('')}</div>`}).join('')).join('');
  const b=$('#bugun');if(b)b.scrollIntoView({block:'center'});
 }catch{fail(m)}}
const AY=['2:286','94:5','94:6','65:3','13:28','2:153','39:53','3:139','2:152','49:10','16:128','3:159','31:17','2:186'];
const GD=[['رَبِّ زِدْنِي عِلْمًا','Rabbi zidnî ilmâ.','Rabbim, ilmimi artır. (Tâhâ, 114)'],['رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي','Rabbişrahlî sadrî ve yessirlî emrî.','Rabbim, gönlümü ferahlat ve işimi kolaylaştır. (Tâhâ, 25-26)'],['حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ','Hasbünallâhü ve ni’mel vekîl.','Allah bize yeter, O ne güzel vekildir. (Âl-i İmrân, 173)'],['رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ','Rabbenâ zalemnâ enfüsenâ ve in lem tağfir lenâ ve terhamnâ lenekûnenne minel hâsirîn.','Rabbimiz, kendimize zulmettik. Bizi bağışlamaz ve bize acımazsan kaybedenlerden oluruz. (A’râf, 23)'],['اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ','Allâhümme innî es’elüke’l-afve vel-âfiye.','Allah’ım, senden af ve afiyet dilerim. (Hadis duası)'],['رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ','Rabbenâ lâ tüziğ kulûbenâ ba’de iz hedeytenâ ve heb lenâ min ledünke rahmeh, inneke entel vehhâb.','Rabbimiz, bizi doğru yola ilettikten sonra kalplerimizi eğriltme; bize katından rahmet bağışla. (Âl-i İmrân, 8)']];
async function gun(){const dy=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5),du=GD[dy%GD.length],ref=AY[dy%AY.length];let s='';
 try{const r=await json(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,tr.yazir`),q=ref.split(':');window.GUN={a:r[0].text,m:r[1].text,ref:SURELER[q[0]-1]+' suresi, '+q[1]+'. ayet'};s=`<h3>Günün ayeti</h3><div class="ar">${r[0].text}</div><p>${r[1].text}</p><small>${SURELER[q[0]-1]} suresi, ${q[1]}. ayet</small>`}catch{}
 const el=$('#gun');if(el)el.innerHTML=`<div class="c">${s}${window.GUN?'<button onclick="paylas()">📤 Görsel olarak paylaş</button>':''}<h3>Günün duası</h3><div class="ar">${du[0]}</div><i>${du[1]}</i><p>${du[2]}</p></div>`}
function diger(){m.innerHTML='<div id="gun"></div>'+[['📿 Tesbih','Tesbih',tesbih],['📜 Hadisler','Hadisler',hadis],['🌙 Dini günler ve geceler','Dini Günler',gunler],['✅ Namaz takibi','Namaz Takibi',takip],['✨ Esmaül Hüsna','Esmaül Hüsna',esma],['🚿 Abdest, gusül, teyemmüm','Abdest Rehberi',rehber],['🧮 Kaza hesaplayıcı','Kaza Hesaplayıcı',kazaH],['🕌 Yakındaki camiler','Yakındaki Camiler',camiler],['💰 Zekat ve fitre','Zekat ve Fitre',zekat],['💾 Yedekle ve geri yükle','Yedek',yedek]].map((x,i)=>`<button class="row" onclick="page('${x[1]}',${x[2].name})"><span>${x[0]}</span><span>›</span></button>`).join('');gun()}
const ZM=[['Serbest (33’lük tur)',[['','',0]]],['Namaz sonrası tesbihat',[['سُبْحَانَ اللَّهِ','Sübhânallâh',33],['الْحَمْدُ لِلَّهِ','Elhamdülillâh',33],['اللَّهُ أَكْبَرُ','Allâhü ekber',33],['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ','Lâ ilâhe illallâhü vahdehû lâ şerîke leh, lehül mülkü ve lehül hamdü ve hüve alâ külli şey’in kadîr.',1]]],['Salavat (100)',[['اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ','Allâhümme salli alâ seyyidinâ Muhammed',100]]],['İstiğfar (100)',[['أَسْتَغْفِرُ اللَّهَ','Estağfirullâh',100]]]];
function tesbih(){let S=get('ts',{m:0,s:0,c:0,a:0});
 const BD=Array.from({length:33},(_,k)=>{const sp=k%11==10;return `<circle cx="150" cy="42" r="${sp?11:10}" fill="url(#${sp?'bi':'bb'})" transform="rotate(${k*360/33} 150 150)"/>`}).join('');
 m.innerHTML=`<select id="zm">${ZM.map((x,i)=>`<option value="${i}" ${i==S.m?'selected':''}>${x[0]}</option>`).join('')}</select><div class="c" id="tp" style="text-align:center;user-select:none;-webkit-user-select:none"><div class="ar" id="za" style="min-height:10px"></div><div id="zt" style="opacity:.85"></div><div id="zs" style="color:var(--gold);font-size:14px"></div>
 <svg viewBox="0 0 300 370" style="width:100%;max-width:340px"><defs><radialGradient id="bb" cx=".35" cy=".3"><stop offset="0" stop-color="#6fd6cf"/><stop offset="1" stop-color="#0b3b4a"/></radialGradient><radialGradient id="bi" cx=".35" cy=".3"><stop offset="0" stop-color="#f6dc9b"/><stop offset="1" stop-color="#9a6a24"/></radialGradient><linearGradient id="tl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4574a"/><stop offset="1" stop-color="#7d1d18"/></linearGradient></defs>
 <circle cx="150" cy="150" r="108" fill="none" stroke="#e0b46e" stroke-opacity=".6" stroke-width="2"/><g id="rg" style="transform-origin:150px 150px;transition:transform .25s;transform:rotate(${-S.a*360/33}deg)">${BD}</g>
 <polygon points="140,10 160,10 150,26" fill="#e0b46e"/><line x1="150" y1="258" x2="150" y2="266" stroke="#e0b46e" stroke-width="2"/><ellipse cx="150" cy="284" rx="10" ry="20" fill="url(#bi)"/><circle cx="150" cy="308" r="5" fill="#e0b46e"/><path d="M150 312 L132 362 L168 362 Z" fill="url(#tl)"/><path d="M141 330 L141 362M150 322 L150 362M159 330 L159 362" stroke="#00000033" stroke-width="1"/>
 <text id="tn" x="150" y="162" text-anchor="middle" font-size="56" font-weight="700" fill="currentColor" font-family="ui-monospace,system-ui"></text><text id="tt" x="150" y="190" text-anchor="middle" font-size="16" fill="currentColor" fill-opacity=".7"></text></svg>
 <p style="opacity:.6;font-size:14px">Boncuğu kaydırmak için ekrana dokun</p><button id="rs">Sıfırla</button></div>`;
 const L=()=>ZM[S.m][1],lb=()=>{const z=L()[S.s];$('#za').textContent=z[0];$('#zt').textContent=z[1];$('#tn').textContent=S.c;$('#tt').textContent=z[2]?'/ '+z[2]:Math.floor(S.c/33)+' tur';$('#zs').textContent=L().length>1?`Adım ${S.s+1}/${L().length}`:''};lb();
 $('#zm').onchange=e=>{S={m:+e.target.value,s:0,c:0,a:S.a};set('ts',S);tesbih()};
 $('#tp').onclick=()=>{const z=L()[S.s];S.c++;S.a++;vib(15);$('#rg').style.transform=`rotate(${-S.a*360/33}deg)`;
  if(z[2]&&S.c>=z[2]){vib(150);S.c=0;S.s++;if(S.s>=L().length){S.s=0;set('ts',S);lb();$('#zs').textContent='✓ Tesbihat tamamlandı';return}}else if(!z[2]&&S.c%33==0)vib(150);
  set('ts',S);lb()};
 $('#rs').onclick=e=>{e.stopPropagation();S={m:S.m,s:0,c:0,a:S.a};set('ts',S);tesbih()}}
const HAD=[['Ameller niyetlere göredir. Herkes için yalnızca niyet ettiği vardır.','Buhârî, Müslim'],['Sizden biriniz, kendisi için istediğini kardeşi için de istemedikçe gerçek anlamda iman etmiş olmaz.','Buhârî, Müslim'],['Müslüman, diğer Müslümanların elinden ve dilinden güvende olduğu kimsedir.','Buhârî, Müslim'],['Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin.','Buhârî, Müslim'],['Temizlik imanın yarısıdır.','Müslim'],['Allah’a ve ahiret gününe inanan, ya hayır söylesin ya da sussun.','Buhârî, Müslim'],['Gerçek güçlü kişi, güreşte rakibini yenen değil, öfkelendiğinde kendine hâkim olandır.','Buhârî, Müslim'],['Merhamet etmeyene merhamet edilmez.','Buhârî, Müslim'],['Kardeşine gülümsemen sadakadır.','Tirmizî'],['Din, samimiyet ve öğüt vermektir.','Müslim'],['Güzel söz sadakadır.','Buhârî, Müslim'],['Sadaka malı eksiltmez.','Müslim']];
function hadis(){const d=Math.floor(Date.now()/864e5)%HAD.length,c=(h,x)=>`<div class="c"><p style="font-size:18px;margin:0 0 6px">“${h[0]}”</p><small style="color:var(--gold)">${h[1]}</small></div>`;
 m.innerHTML='<h3>Günün hadisi</h3>'+c(HAD[d])+'<h3>Hadisler</h3>'+HAD.map(c).join('')+'<p style="opacity:.7;font-size:13px">Hadisler mealen aktarılmıştır; yaymadan önce kaynağından doğrula.</p>'}
const DG=[['2026-12-10','Üç aylar başlangıcı ve Regaib Kandili'],['2027-01-04','Miraç Kandili'],['2027-01-22','Berat Kandili'],['2027-02-08','Ramazan başlangıcı'],['2027-03-05','Kadir Gecesi'],['2027-03-08','Ramazan Bayramı arefesi'],['2027-03-09','Ramazan Bayramı (9–11 Mart)'],['2027-05-15','Kurban Bayramı arefesi'],['2027-05-16','Kurban Bayramı (16–19 Mayıs)'],['2027-08-13','Mevlid Kandili'],['2027-11-29','Üç aylar başlangıcı'],['2027-12-02','Regaib Kandili'],['2027-12-24','Miraç Kandili']];
function gunler(){const t=new Date();t.setHours(0,0,0,0);const L=DG.map(x=>[Math.round((new Date(x[0]+'T00:00')-t)/864e5),x]).filter(x=>x[0]>=0);
 m.innerHTML=L.map((x,i)=>`<div class="row ${i?'':'cur'}" style="display:block"><b>${x[1][1]}</b><div style="opacity:.85;font-size:15px">${new Date(x[1][0]+'T00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})} · ${x[0]?x[0]+' gün kaldı':'Bugün'}</div></div>`).join('')+'<p style="opacity:.7;font-size:13px">Kaynak: Diyanet İşleri Başkanlığı dini günler takvimi. Kandil geceleri, listedeki günün akşamı başlar.</p>'}

let SR=[];
async function araIlce(){const q=($('#ilce').value||'').trim();if(!q)return;const o=$('#sn');o.innerHTML='<p>Aranıyor…</p>';
 try{SR=await (await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q+', Türkiye')}&format=json&limit=6&countrycodes=tr&accept-language=tr`)).json();
  o.innerHTML=SR.length?SR.map((x,i)=>`<button onclick="pickIlce(${i})">${x.display_name.split(', ').slice(0,3).join(', ')}</button>`).join(''):'<p>Sonuç bulunamadı.</p>'}catch{o.innerHTML='<p>Arama yapılamadı. İnternet bağlantını kontrol et.</p>'}}
function pickIlce(i){const x=SR[i];set('pos',[+x.lat,+x.lon]);set('yer',x.display_name.split(', ').slice(0,2).join(', '));plan();show(0)}
const PS=()=>window.PUSH||{url:'',key:''};
const u8=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pushSync(){const c=PS();if(!c.url||!get('push',false))return;
 try{const r=await navigator.serviceWorker.ready;const s=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(c.key)}),p=get('pos');
  await fetch(c.url+'/subscribe',{method:'POST',body:JSON.stringify({sub:s.toJSON(),lat:p?p[0]:null,lon:p?p[1]:null,city:get('city','Samsun')})})}catch{}}
async function pushOff(){try{const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();if(s){await fetch(PS().url+'/unsubscribe',{method:'POST',body:JSON.stringify({endpoint:s.endpoint})});await s.unsubscribe()}}catch{}}
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dago=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
const NP=['Sabah','Öğle','İkindi','Akşam','Yatsı'],NK=[...NP,'Vitir'];
function takip(){const T=get('nt',{}),kz=get('kaza',[0,0,0,0,0,0]),r=n=>T[dkey(dago(n))]||[0,0,0,0,0],W=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
 let st=0;for(let n=0;n<400;n++){if(r(n).every(x=>x))st++;else if(n>0)break}
 let wk=0;for(let n=0;n<7;n++)wk+=r(n).reduce((a,b)=>a+b,0);
 const dot=(x)=>`<span style="display:inline-block;width:14px;height:14px;border-radius:50%;margin:0 3px;background:${x?'var(--gold)':'#8884'}"></span>`;
 m.innerHTML=`<h3>Bugün</h3><div class="c" style="display:flex;justify-content:space-between">${NP.map((p,i)=>`<button onclick="tg(${i})" style="width:auto;flex:1;margin:0 3px;padding:10px 0;text-align:center;border-radius:14px;${r(0)[i]?'background:var(--gold);color:#06142b;font-weight:700':''}">${r(0)[i]?'✓ ':''}${p}</button>`).join('')}</div>
 <div class="c" style="text-align:center"><b style="font-size:20px">🔥 ${st} gün seri</b><div>Bu hafta: ${wk}/35 vakit</div></div>
 <h3>Son 7 gün</h3><div class="c">${[6,5,4,3,2,1,0].map(n=>`<div style="display:flex;justify-content:space-between;padding:4px 0"><span>${W[dago(n).getDay()]} ${dago(n).getDate()}</span><span>${r(n).map(dot).join('')}</span></div>`).join('')}</div>
 <h3>Kaza borcu</h3>${NK.map((p,i)=>`<div class="row" style="align-items:center"><span>${p}</span><span><button style="width:40px;display:inline-block;margin:0" onclick="kzd(${i},-1)">−</button> <b>${kz[i]||0}</b> <button style="width:40px;display:inline-block;margin:0" onclick="kzd(${i},1)">+</button></span></div>`).join('')}`}
function tg(i){const T=get('nt',{}),k=dkey(new Date());T[k]=T[k]||[0,0,0,0,0];T[k][i]^=1;set('nt',T);vib(20);takip()}
function kzd(i,d){const a=get('kaza',[0,0,0,0,0,0]);a[i]=Math.max(0,(a[i]||0)+d);set('kaza',a);takip()}
const ES="Allah|Tek ilah, bütün kemal sıfatları kendinde toplayan;Er-Rahmân|Dünyada bütün yaratılmışlara merhamet eden;Er-Rahîm|Ahirette müminlere merhamet eden;El-Melik|Mülkün gerçek sahibi;El-Kuddûs|Her türlü eksiklikten uzak;Es-Selâm|Selamet veren;El-Mü’min|Güven veren;El-Müheymin|Her şeyi gözetip koruyan;El-Azîz|İzzet sahibi, her şeye galip;El-Cebbâr|Dilediğini yaptıran;El-Mütekebbir|Büyüklükte eşi olmayan;El-Hâlık|Yaratan;El-Bâri’|Yoktan var eden;El-Musavvir|Şekil ve suret veren;El-Gaffâr|Günahları çokça örten;El-Kahhâr|Her şeye galip gelen;El-Vehhâb|Karşılıksız çokça veren;Er-Rezzâk|Rızık veren;El-Fettâh|Hayır kapılarını açan;El-Alîm|Her şeyi bilen;El-Kâbıd|Daraltan;El-Bâsıt|Genişleten, bolluk veren;El-Hâfıd|Alçaltan;Er-Râfi’|Yükselten;El-Mu’izz|İzzet veren;El-Müzil|Zillete düşüren;Es-Semî’|Her şeyi işiten;El-Basîr|Her şeyi gören;El-Hakem|Hüküm veren;El-Adl|Adaletli;El-Latîf|Lütuf sahibi;El-Habîr|Her şeyden haberdar;El-Halîm|Yumuşak davranan;El-Azîm|Pek yüce;El-Gafûr|Çok bağışlayan;Eş-Şekûr|Az amele çok sevap veren;El-Aliyy|Yüceler yücesi;El-Kebîr|Büyük;El-Hafîz|Koruyan;El-Mukît|Rızık veren, gözeten;El-Hasîb|Hesaba çeken;El-Celîl|Celal sahibi;El-Kerîm|Çok cömert;Er-Rakîb|Gözeten;El-Mücîb|Duaları kabul eden;El-Vâsi’|Rahmeti ve ilmi geniş;El-Hakîm|Hikmet sahibi;El-Vedûd|Seven ve sevilen;El-Mecîd|Şanı büyük;El-Bâis|Öldükten sonra dirilten;Eş-Şehîd|Her şeye şahit;El-Hak|Gerçek, varlığı değişmeyen;El-Vekîl|Güvenilip dayanılan;El-Kaviyy|Çok kuvvetli;El-Metîn|Çok sağlam;El-Veliyy|Dost, yardım eden;El-Hamîd|Övülmeye layık;El-Muhsî|Her şeyi sayan;El-Mübdi’|Yoktan ilk defa yaratan;El-Mu’îd|Yeniden iade eden;El-Muhyî|Hayat veren;El-Mümît|Öldüren;El-Hayy|Diri;El-Kayyûm|Her şeyi ayakta tutan;El-Vâcid|Her istediğini bulan;El-Mâcid|Şerefli;El-Vâhid|Tek;El-Ahad|Eşsiz;Es-Samed|Hiçbir şeye muhtaç olmayan;El-Kâdir|Gücü yeten;El-Muktedir|Kudret sahibi;El-Mukaddim|Öne alan;El-Muahhir|Geri bırakan;El-Evvel|Başlangıcı olmayan ilk;El-Âhir|Sonu olmayan son;Ez-Zâhir|Varlığı açık;El-Bâtın|Zatı gizli;El-Vâlî|Kâinatı yöneten;El-Müteâlî|Çok yüce;El-Berr|İyiliği bol;Et-Tevvâb|Tövbeleri kabul eden;El-Müntakım|Zalimlere cezasını veren;El-Afüvv|Affeden;Er-Raûf|Çok şefkatli;Mâlikü’l-Mülk|Mülkün sahibi;Zü’l-Celâli ve’l-İkrâm|Celal ve ikram sahibi;El-Muksit|Adaletle hükmeden;El-Câmi’|Toplayan;El-Ganiyy|Hiçbir şeye ihtiyacı olmayan;El-Muğnî|Zengin eden;El-Mâni’|Engelleyen;Ed-Dârr|Dilediğinde zarar verebilen;En-Nâfi’|Fayda veren;En-Nûr|Nur, aydınlatan;El-Hâdî|Hidayet veren;El-Bedî’|Eşsiz yaratan;El-Bâkî|Ebedi;El-Vâris|Her şeyin asıl sahibi;Er-Reşîd|Doğru yolu gösteren;Es-Sabûr|Çok sabırlı".split(';').map(x=>x.split('|'));
function esma(){m.innerHTML='<div class="c" style="text-align:center"><b style="font-size:22px">'+ES[0][0]+'</b><div>'+ES[0][1]+'</div></div><h3>99 isim</h3>'+ES.slice(1).map((x,i)=>`<div class="row"><span><b>${i+1}. ${x[0]}</b><br><small style="opacity:.8">${x[1]}</small></span></div>`).join('')}

function rehber(){m.innerHTML=REHBER.map(r=>`<details class="c"><summary><b>${r[0]}</b></summary><ol>${r[1].map(x=>`<li>${x}`).join('')}</ol><p>${r[2]||''}</p></details>`).join('')}
function kazaH(){const k=get('kz',{}),lab=t=>`<label style="display:block;margin:6px 0 2px">${t}</label>`;
 m.innerHTML=`<div class="c"><p>Doğum tarihini ve bülûğ yaşını girip düzenli namaza başladığın tarihi seç. Aradaki gün sayısı tahmini kaza borcunu verir.</p>${lab('Doğum tarihi')}<input type="date" id="k1" value="${k.d||''}">${lab('Bülûğ yaşı')}<select id="k2">${[9,10,11,12,13,14,15].map(x=>`<option ${x==(k.y||15)?'selected':''}>${x}</option>`).join('')}</select>${lab('Düzenli namaza başladığın tarih')}<input type="date" id="k3" value="${k.s||dkey(new Date())}">${lab('Düşülecek gün (hayız, nifas, hastalık vb.)')}<input type="number" id="k4" value="${k.x||0}"><button id="kh">Hesapla</button></div><div id="kr"></div><p style="opacity:.7;font-size:13px">Bülûğ yaşını bilmiyorsan erkeklerde genelde 12–15, kızlarda 9–15 aralığı kabul edilir. Kesin bilgi için ilmihale ya da müftülüğe danış.</p>`;
 $('#kh').onclick=()=>{const d=$('#k1').value,y=+$('#k2').value,s=$('#k3').value,x=+$('#k4').value||0;set('kz',{d,y,s,x});
  if(!d||!s){$('#kr').innerHTML='<div class="c">Tarihleri gir.</div>';return}
  const b=new Date(d);b.setFullYear(b.getFullYear()+y);const g=Math.max(0,Math.floor((new Date(s)-b)/864e5)-x);
  $('#kr').innerHTML=g?`<div class="c"><b style="font-size:20px">≈ ${g} gün</b> (yaklaşık ${(g/365.25).toFixed(1)} yıl)<p>Her biri için tahmini kaza: ${g} sabah, ${g} öğle, ${g} ikindi, ${g} akşam, ${g} yatsı, ${g} vitir.</p><button id="ka">Kaza sayacına aktar</button></div>`:'<div class="c">Bu tarihlerde kaza borcu çıkmıyor.</div>';
  if(g)$('#ka').onclick=()=>{set('kaza',[g,g,g,g,g,g]);page('Namaz Takibi',takip)}}}
async function camiler(){m.innerHTML='<div class="c">Konum alınıyor…</div>';
 navigator.geolocation.getCurrentPosition(async p=>{const la=p.coords.latitude,lo=p.coords.longitude,mp=`https://www.google.com/maps/search/cami/@${la},${lo},15z`;
  try{const q=`[out:json][timeout:20];nwr(around:2500,${la},${lo})["amenity"="place_of_worship"]["religion"="muslim"];out center 30;`,r=await (await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(q))).json();
   const D=(a,b,c,d)=>{const R=Math.PI/180,x=Math.sin((c-a)*R/2)**2+Math.cos(a*R)*Math.cos(c*R)*Math.sin((d-b)*R/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
   const Ls=r.elements.map(e=>{const y=e.lat!=null?e.lat:e.center&&e.center.lat,x=e.lon!=null?e.lon:e.center&&e.center.lon;return{n:(e.tags&&e.tags.name)||'Cami / mescit',y,x,d:D(la,lo,y,x)}}).filter(e=>e.y!=null).sort((a,b)=>a.d-b.d).slice(0,15);
   m.innerHTML=(Ls.length?Ls.map(e=>`<a class="row" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${e.y},${e.x}&travelmode=walking"><span>🕌 ${e.n}</span><b>${e.d<1000?Math.round(e.d)+' m':(e.d/1000).toFixed(1)+' km'}</b></a>`).join(''):'<div class="c">2,5 km çevrede kayıtlı cami bulunamadı.</div>')+`<a class="row" target="_blank" rel="noopener" href="${mp}"><span>🗺️ Haritada ara</span><b>›</b></a>`;
  }catch{m.innerHTML=`<div class="c">Liste alınamadı.</div><a class="row" target="_blank" rel="noopener" href="${mp}"><span>🗺️ Haritada cami ara</span><b>›</b></a>`}
 },()=>{m.innerHTML='<div class="c">Konum alınamadı. Konum iznini açıp tekrar dene.</div>'},{maximumAge:600000,timeout:15000})}
function zekat(){const z=get('zk',{}),lab=t=>`<label style="display:block;margin:6px 0 2px">${t}</label>`,f=(id,t)=>lab(t)+`<input id="${id}" type="number" inputmode="decimal" value="${z[id]==null?'':z[id]}">`;
 m.innerHTML=`<div class="c"><h3>Zekat</h3>${f('z1','Altının gram fiyatı (₺)')}${f('z2','Nakit ve banka (₺)')}${f('z3','Altın (gram)')}${f('z4','Gümüş ve diğer değerler (₺)')}${f('z5','Ticari mal (₺)')}${f('z6','Alacaklar (₺)')}${f('z7','Borçlar (₺)')}<button id="zh">Hesapla</button><div id="zr"></div></div><div class="c"><h3>Fitre</h3>${f('f1','Kişi başı fitre (₺), Diyanet açıklayınca gir')}${f('f2','Kişi sayısı')}<button id="fh">Hesapla</button><div id="fr"></div></div><p style="opacity:.7;font-size:13px">Nisap 80,18 gram altın alınmıştır. Zekat, üzerinden bir yıl geçmiş ve temel ihtiyaçlar ile borçlar düşüldükten sonra kalan mal üzerinden kırkta bir (%2,5) hesaplanır. Bu yalnızca tahmini bir hesaptır; kesin bilgi için müftülüğe danış.</p>`;
 const v=id=>+$('#'+id).value||0,tl=x=>x.toLocaleString('tr-TR',{maximumFractionDigits:2})+' ₺',sv=()=>set('zk',Object.fromEntries(['z1','z2','z3','z4','z5','z6','z7','f1','f2'].map(i=>[i,$('#'+i).value])));
 $('#zh').onclick=()=>{sv();const g=v('z1');if(g<=0){$('#zr').innerHTML='<p>Altının gram fiyatını gir.</p>';return}
  const net=v('z2')+v('z3')*g+v('z4')+v('z5')+v('z6')-v('z7'),nis=80.18*g;
  $('#zr').innerHTML=`<p>Net varlık: <b>${tl(net)}</b><br>Nisap: <b>${tl(nis)}</b></p>`+(net>=nis?`<p style="font-size:20px">Zekat: <b>${tl(net*0.025)}</b></p>`:'<p>Net varlığın nisaba ulaşmıyor; zekat düşmüyor görünüyor.</p>')};
 $('#fh').onclick=()=>{sv();$('#fr').innerHTML=`<p style="font-size:20px">Toplam fitre: <b>${tl(v('f1')*v('f2'))}</b></p>`}}
const BK=['city','pos','yer','ker','bil','vib','ram','push','tema','ikon','ts','last','kd','bm','ar','so','sm','nt','kaza','kz','zk'];
function yedek(){const ta='style="width:100%;box-sizing:border-box;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:10px;font:inherit;margin-bottom:8px"';
 m.innerHTML=`<div class="c"><p>Namaz takibin, yer imlerin ve ayarların bu telefonda saklanır; önbellek silinirse kaybolur. Yedeği dosyaya kaydet ya da metin olarak kopyala.</p><button id="y1">📁 Dosya olarak kaydet</button><button id="y2">📋 Panoya kopyala</button></div><div class="c"><h3>Geri yükle</h3><input type="file" id="yf" accept=".json,application/json"><textarea id="yt" rows="4" ${ta} placeholder="Ya da yedek metnini buraya yapıştır"></textarea><button id="y3">Geri yükle</button><p id="yp"></p></div>`;
 const dump=()=>{const o={};BK.forEach(k=>{const v=localStorage[k];if(v!=null)o[k]=v});return JSON.stringify({mihrap:1,d:o})};
 $('#y1').onclick=()=>{const u=URL.createObjectURL(new Blob([dump()],{type:'application/json'})),x=document.createElement('a');x.href=u;x.download='mihrap-yedek.json';x.click()};
 $('#y2').onclick=async()=>{try{await navigator.clipboard.writeText(dump());$('#yp').textContent='Kopyalandı.'}catch{$('#yp').textContent='Kopyalanamadı; dosya olarak kaydet.'}};
 $('#yf').onchange=async e=>{$('#yt').value=await e.target.files[0].text()};
 $('#y3').onclick=()=>{try{const j=JSON.parse($('#yt').value);if(!j.mihrap||!j.d)throw 0;BK.forEach(k=>{if(j.d[k]!=null){JSON.parse(j.d[k]);localStorage[k]=j.d[k]}});$('#yp').textContent='Geri yüklendi. Uygulama yenileniyor…';setTimeout(()=>location.reload(),800)}catch{$('#yp').textContent='Yedek okunamadı. Dosyayı ya da metni kontrol et.'}}}
function playS(i){if(i){PI=i;playA();return}if(PA&&!PA.paused){PA.pause();const b=$('#pl');if(b)b.textContent='▶ Devam';return}PI=PI||1;playA()}
function playA(){if(!AU[PI-1]){stopA();return}if(!PA)PA=new Audio();PA.src=AU[PI-1];PA.onended=()=>{PI++;playA()};PA.play().catch(()=>{});
 const b=$('#pl');if(b)b.textContent='⏸ Durdur';document.querySelectorAll('.cur-a').forEach(e=>e.classList.remove('cur-a'));const e=document.getElementById('a'+PI);if(e){e.classList.add('cur-a');e.scrollIntoView({block:'center',behavior:'smooth'})}}
function stopA(){if(PA){PA.pause();PA.onended=null}PI=0;const b=$('#pl');if(b)b.textContent='▶ Dinle';document.querySelectorAll('.cur-a').forEach(e=>e.classList.remove('cur-a'))}
async function paylas(){const g=window.GUN;if(!g)return;const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 const gr=x.createLinearGradient(0,0,0,1350);gr.addColorStop(0,'#10305c');gr.addColorStop(1,'#06142b');x.fillStyle=gr;x.fillRect(0,0,1080,1350);x.strokeStyle='#e0b46e';x.lineWidth=4;x.strokeRect(40,40,1000,1270);
 const wr=(t,f)=>{x.font=f;const L=[];let l='';t.split(' ').forEach(w=>{const k=l?l+' '+w:w;if(x.measureText(k).width>860&&l){L.push(l);l=w}else l=k});if(l)L.push(l);return L};
 let s=1,A,M;for(;s>.4;s-=.1){A=wr(g.a,`${56*s}px "Amiri","Geeza Pro",serif`);M=wr(g.m,`${38*s}px Georgia,serif`);if(A.length*110*s+M.length*56*s<860)break}
 x.textAlign='center';x.fillStyle='#e0b46e';x.font='bold 46px Georgia,serif';x.fillText('Günün Ayeti',540,150);
 let y=250;x.direction='rtl';x.fillStyle='#fff';x.font=`${56*s}px "Amiri","Geeza Pro",serif`;A.forEach(l=>{x.fillText(l,540,y);y+=110*s});
 x.direction='ltr';y+=30;x.fillStyle='#efe6d2';x.font=`${38*s}px Georgia,serif`;M.forEach(l=>{x.fillText(l,540,y);y+=56*s});
 x.fillStyle='#e0b46e';x.font='34px Georgia,serif';x.fillText(g.ref,540,1220);x.font='28px Georgia,serif';x.fillStyle='#e0b46eaa';x.fillText('Mihrap',540,1270);
 c.toBlob(async b=>{const f=new File([b],'gunun-ayeti.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Günün ayeti'});return}catch{}}const u=URL.createObjectURL(b),k=document.createElement('a');k.href=u;k.download='gunun-ayeti.png';k.click()})}

const IK={mavi:'#123a5a',kirmizi:'#8f1d1d',siyah:'#0b0b0b',beyaz:'#f4f1ea',yesil:'#0f5a3a'},IN={mavi:'Mavi',kirmizi:'Kırmızı',siyah:'Siyah',beyaz:'Beyaz',yesil:'Yeşil'};
function applyTheme(){try{document.documentElement.dataset.t=get('tema','oto')}catch{}}
function setT(t){set('tema',t);applyTheme();ayar()}
function icon(c){try{const q=s=>document.querySelector(s);q('link[rel=apple-touch-icon]').href='icon-'+c+'-192.png';q('link[rel=manifest]').href='manifest-'+c+'.webmanifest';let l=q('link[rel=icon]');if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}l.href='icon-'+c+'-192.png'}catch{}}
function setIcon(c){set('ikon',c);icon(c);ayar()}
const TEMA=()=>{const t=get('tema','oto');return `<h3>Tema</h3><div class="seg">${[['oto','Otomatik'],['light','Gündüz'],['dark','Gece']].map(x=>`<button class="${t==x[0]?'on':''}" onclick="setT('${x[0]}')">${x[1]}</button>`).join('')}</div>`};
const IKON=()=>{const s=get('ikon','mavi');return `<h3>Uygulama simgesi</h3><img src="icon-${s}-192.png" width="72" height="72" style="border-radius:16px;display:block;margin:6px 0" alt=""><div style="display:flex;gap:12px;margin-bottom:6px">${Object.keys(IK).map(c=>`<button aria-label="${IN[c]}" onclick="setIcon('${c}')" style="width:46px;height:46px;border-radius:50%;padding:0;margin:0;background:${IK[c]};border:3px solid ${s==c?'var(--gold)':'#8886'}"></button>`).join('')}</div><p style="opacity:.75;font-size:13px">Seçili: ${IN[s]}. Telefon, ana ekrana eklenmiş simgeyi sonradan değiştirmeye izin vermez. Yeni simge için: 1) Ana ekrandaki Mihrap'ı sil. 2) Tarayıcıda siteyi aç, burada rengi seç. 3) iPhone'da Safari'de Paylaş > Ana Ekrana Ekle, Android'de Chrome menüsü > Uygulamayı yükle de. Ekleme ekranında seçtiğin simge görünür.</p>`};

const TABS=[['Vakitler',vakit,'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M5 4 3 6M19 4l2 2"/>'],['Kıble',kible,'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/>'],['Kur’an-Dua',kuran,'<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>'],['Namaz',namaz,'<path d="M5 20v-6a7 7 0 0 1 14 0v6M3 20h18M12 4V2"/>'],['Diğer',diger,'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>']];
function stop(){if(PA)PA.pause();clearInterval(timer);cancelAnimationFrame(raf);H=null;off=0;removeEventListener('deviceorientation',heading);removeEventListener('deviceorientationabsolute',heading)}
function nv(i){$('#nav').innerHTML=TABS.map((t,j)=>`<button class="${i==j?'on':''}" onclick="show(${j})"><svg viewBox="0 0 24 24">${t[2]}</svg>${t[0]}</button>`).join('')}
function show(i){stop();nv(i);$('#sub').textContent=TABS[i][0];scrollTo(0,0);TABS[i][1]()}
function page(t,f){stop();nv(-1);$('#sub').textContent=t;scrollTo(0,0);f()}
applyTheme();icon(get('ikon','mavi'));show(0);plan();
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').then(r=>r.update());let rl=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!rl){rl=1;location.reload()}})}
