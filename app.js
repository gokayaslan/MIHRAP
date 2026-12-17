const $=s=>document.querySelector(s),m=$('#m');
const get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const json=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return (await r.json()).data};
const fail=el=>el.innerHTML='<div class="c">Yüklenemedi. İnternet bağlantını kontrol edip sekmeye tekrar dokun.</div>';
let timer,heading;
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
 m.innerHTML='<div class="c"><button id="go">Konumu ve pusulayı aç</button><div id="dial"><div id="needle">🕋</div></div><p id="info">Telefonu yere paralel tut. Metal eşyalardan uzak dur.</p></div>';
 $('#go').onclick=async()=>{
  try{if(window.DeviceOrientationEvent?.requestPermission)await DeviceOrientationEvent.requestPermission()}catch{}
  navigator.geolocation.getCurrentPosition(p=>{
   const R=Math.PI/180,a=p.coords.latitude*R,dl=(39.8262-p.coords.longitude)*R,k=21.4225*R;
   const q=(Math.atan2(Math.sin(dl),Math.cos(a)*Math.tan(k)-Math.sin(a)*Math.cos(dl))/R+360)%360;
   $('#info').textContent=`Kıble kuzeyden saat yönünde ${q.toFixed(0)}°. Kâbe işareti en üste gelene kadar dön.`;
   const turn=h=>{const n=$('#needle');if(!n)return;const r=(q-h+360)%360;n.style.transform=`rotate(${r}deg)`;n.parentNode.style.borderColor=r<5||r>355?'var(--red)':''};
   turn(0);
   heading=e=>{if(e.webkitCompassHeading!=null)turn(e.webkitCompassHeading);else if(e.absolute&&e.alpha!=null)turn(360-e.alpha)};
   addEventListener('deviceorientationabsolute',heading);addEventListener('deviceorientation',heading);
  },()=>$('#info').textContent='Konum alınamadı. Ayarlardan konum iznini açıp tekrar dene.');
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
 m.innerHTML=`<div class="c"><table><tr><th>Vakit<th>İlk sünnet<th>Farz<th>Son sünnet<th>Toplam</tr>${REKAT.map(r=>`<tr>${r.map(x=>`<td>${x}`).join('')}</tr>`).join('')}</table><p>Yatsıdan sonra ayrıca 3 rekat vitir (vacip) kılınır.</p></div><div class="c"><h3>İki rekatlık namaz (Hanefi)</h3><ol>${ADIM.map(a=>`<li>${a}`).join('')}</ol><p>Üç ve dört rekatlılarda ayrıntılar değişir; kadınlarda duruş biçiminde bazı farklar vardır.</p></div>`;
}
function dua(){
 m.innerHTML=DUALAR.map(d=>`<details class="c"><summary><b>${d[0]}</b></summary><p>${d[1]}</p><div class="ar">${d[2]}</div><i>${d[3]}</i><p>${d[4]}</p></details>`).join('')+'<h3>Namaz sureleri</h3>'+[1,105,106,107,108,109,110,111,112,113,114].map(n=>`<button onclick="sure(${n})">${SURELER[n-1]}</button>`).join('');
}
const TABS=[['Vakitler',vakit],['Kıble',kible],['Kur’an',kuran],['Namaz',namaz],['Dualar',dua]];
function show(i){clearInterval(timer);removeEventListener('deviceorientation',heading);removeEventListener('deviceorientationabsolute',heading);
 $('#nav').innerHTML=TABS.map((t,j)=>`<button class="${i==j?'on':''}" onclick="show(${j})">${t[0]}</button>`).join('');$('#sub').textContent=TABS[i][0];scrollTo(0,0);TABS[i][1]()}
show(0);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
