const $=s=>document.querySelector(s),m=$('#m');
const get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const json=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return (await r.json()).data};
const fail=el=>el.innerHTML='<div class="c">Yüklenemedi. İnternet bağlantını kontrol edip sekmeye tekrar dokun.</div>';
let timer,heading,raf,H;
async function vakit(){
 const city=get('city','Samsun');
 const pos=get('pos');
 m.innerHTML=`<button id="loc">📍 ${pos?'Konumun kullanılıyor (güncellemek için dokun)':'Konumumu kullan'}</button><select id="il">${pos?'<option selected disabled>Konumum (veya il seç)</option>':''}${ILLER.map(i=>`<option ${!pos&&i==city?'selected':''}>${i}</option>`).join('')}</select><div id="t" class="c">Yükleniyor…</div>`;
 $('#il').onchange=e=>{set('city',e.target.value);set('pos',null);show(0)};
 $('#loc').onclick=()=>navigator.geolocation.getCurrentPosition(p=>{set('pos',[p.coords.latitude,p.coords.longitude]);show(0)},()=>alert('Konum alınamadı. Konum iznini açıp tekrar dene.'));
 const el=$('#t');
 try{
  const d=await json(pos?`https://api.aladhan.com/v1/timings?latitude=${pos[0]}&longitude=${pos[1]}&method=13`:`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Turkey&method=13`);
  if(!el.isConnected)return;
  const v=[['İmsak','Fajr'],['Güneş','Sunrise'],['Öğle','Dhuhr'],['İkindi','Asr'],['Akşam','Maghrib'],['Yatsı','Isha']].map(([n,k])=>[n,d.timings[k].slice(0,5)]);
  const dk=t=>t.split(':')[0]*60+ +t.split(':')[1],saat=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
  const G=dk(v[1][1]),O=dk(v[2][1]),A=dk(v[4][1]),ker=[['Güneş doğarken',G,G+45],['Öğleden önce (istiva)',O-45,O],['Güneş batarken',A-45,A]];
  const tick=()=>{const n=new Date(),s=n.getHours()*3600+n.getMinutes()*60+n.getSeconds(),sec=t=>t.split(':')[0]*3600+t.split(':')[1]*60;
   let i=v.findIndex(x=>sec(x[1])>s),next=i<0?0:i,left=(sec(v[next][1])-s+86400)%86400;
   el.innerHTML=`<b>${v[next][0]} vaktine ${Math.floor(left/3600)} sa ${Math.floor(left/60)%60} dk ${left%60} sn</b>`+v.map((x,j)=>`<div class="r ${j==next?'on':''}"><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')+'<h3>Kerahat vakitleri (yaklaşık)</h3>'+ker.map(k=>{const on=s>=k[1]*60&&s<k[2]*60;return `<div class="r ${on?'on':''}"><span>${k[0]}${on?' (şu an)':''}</span><span>${saat(k[1])} – ${saat(k[2])}</span></div>`}).join('')};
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
const TABS=[['Vakitler',vakit],['Kıble',kible],['Kur’an',kuran],['Namaz',namaz],['Dualar',dua]];
function show(i){clearInterval(timer);cancelAnimationFrame(raf);H=null;removeEventListener('deviceorientation',heading);removeEventListener('deviceorientationabsolute',heading);
 $('#nav').innerHTML=TABS.map((t,j)=>`<button class="${i==j?'on':''}" onclick="show(${j})">${t[0]}</button>`).join('');$('#sub').textContent=TABS[i][0];scrollTo(0,0);TABS[i][1]()}
show(0);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
