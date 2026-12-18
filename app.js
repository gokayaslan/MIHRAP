const $=s=>document.querySelector(s),m=$('#m');
const get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const json=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return (await r.json()).data};
const fail=el=>el.innerHTML='<div class="c">Yüklenemedi. İnternet bağlantını kontrol edip sekmeye tekrar dokun.</div>';
let timer,heading,raf,H,off=0;
const vib=ms=>{try{if(get('vib',true)&&navigator.vibrate)navigator.vibrate(ms)}catch{}};
const API=ds=>{const p=get('pos');return p?`https://api.aladhan.com/v1/timings/${ds}?latitude=${p[0]}&longitude=${p[1]}&method=13`:`https://api.aladhan.com/v1/timingsByCity/${ds}?city=${encodeURIComponent(get('city','Samsun'))}&country=Turkey&method=13`};
async function vakit(){
 clearInterval(timer);
 const city=get('city','Samsun'),pos=get('pos'),ker=get('ker',true);
 m.innerHTML=`<div style="display:flex;gap:8px"><select id="il" style="flex:1">${pos?'<option selected disabled>Konumum (veya il seç)</option>':''}${ILLER.map(i=>`<option ${!pos&&i==city?'selected':''}>${i}</option>`).join('')}</select><button id="loc" style="width:auto">📍</button></div><div id="t"><div class="c">Yükleniyor…</div></div>`;
 $('#il').onchange=e=>{set('city',e.target.value);set('pos',null);plan();show(0)};
 $('#loc').onclick=()=>navigator.geolocation.getCurrentPosition(p=>{set('pos',[p.coords.latitude,p.coords.longitude]);plan();show(0)},()=>alert('Konum alınamadı. Konum iznini açıp tekrar dene.'));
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
  const labels=N.map((n,i)=>{const[x,y]=P(T[i]),dx=(x-180)/130,dy=(y-210)/150,lx=x+dx*30,ly=y+dy*34-10,nx=!off&&i==ni,c=nx?'#ffa94d':i<=cur?'#7fb89a':'#a9c1e0';
   return `<circle cx="${x}" cy="${y}" r="${nx?8:6}" fill="${c}"/><text x="${lx}" y="${ly}" fill="${c}" font-size="14" text-anchor="middle">${n}</text><text x="${lx}" y="${ly+15}" fill="${c}" fill-opacity=".8" font-size="12" text-anchor="middle">${raw[i]}</text>`}).join('');
  const mosque='<g transform="translate(180 210) scale(.85) translate(-180 -210)"><ellipse cx="180" cy="200" rx="115" ry="60" fill="url(#gl)"/><g fill="#0d2a52" stroke="#e0b46e" stroke-opacity=".5"><path d="M142 172a38 36 0 0 1 76 0z"/><rect x="118" y="172" width="124" height="38"/><rect x="104" y="126" width="9" height="84"/><rect x="247" y="126" width="9" height="84"/><path d="M103 126l5.5-16 5.5 16zM246 126l5.5-16 5.5 16z"/></g><g fill="#f0b45a"><rect x="130" y="184" width="6" height="12" rx="3"/><rect x="146" y="184" width="6" height="12" rx="3"/><rect x="174" y="180" width="12" height="30" rx="6"/><rect x="208" y="184" width="6" height="12" rx="3"/><rect x="224" y="184" width="6" height="12" rx="3"/></g></g>';
  const kr=[[V[1],V[1]+45],[V[2]-45,V[2]],[V[4]-45,V[4]]],kv=a=>`${hh(a[0])} – ${hh(a[1])}`,kn=a=>!off&&s0>=a[0]*60&&s0<a[1]*60?' now':'';
  const vr=i=>`<div class="row ${i==cur?'cur':!off&&i==ni?'next':!off&&i<cur?'past':''}"><span>${IC[i]} ${N[i]}</span><b>${raw[i]}</b></div>`,kk=a=>ker?`<div class="row k${kn(a)}"><span>🚫 Kerahat</span><b>${kv(a)}</b></div>`:'';
  el.innerHTML=`<div class="c" style="padding:8px 8px 12px"><svg viewBox="0 0 360 240" style="width:100%"><defs><radialGradient id="gl"><stop offset="0" stop-color="#f08a2e" stop-opacity=".45"/><stop offset="1" stop-color="#f08a2e" stop-opacity="0"/></radialGradient></defs>${mosque}<path d="${path(0,1)}" fill="none" stroke="#6f86a8" stroke-width="3"/><path id="gold" d="" fill="none" stroke="#e0b46e" stroke-width="4" stroke-linecap="round"/>${labels}<line id="ln" x1="180" y1="204" x2="180" y2="204" stroke="#f3d9a0" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/><circle cx="180" cy="204" r="4" fill="#e0b46e"/><circle class="dt" r="13" fill="#fff" fill-opacity=".3" cx="-20" cy="-20"/><circle class="dt" r="8" fill="#fff" cx="-20" cy="-20"/></svg>
  <div style="display:flex;justify-content:center;gap:14px;font-size:12px;margin:2px 0 8px"><span style="color:#7fb89a">● Geçen</span><span style="color:#ffa94d">● Yaklaşan</span><span style="color:#a9c1e0">● Sonraki</span></div>
  <div style="display:flex;align-items:center;justify-content:space-between"><button class="nv" id="pv">‹</button><div style="text-align:center"><b style="font-size:19px">${pos?'Konumum':city+', Türkiye'}</b><div style="color:var(--gold);font-size:18px">${dt.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})}</div><small style="opacity:.7">Hicri ${hj.day} ${HM[hj.month.number-1]} ${hj.year}</small></div><button class="nv" id="nx">›</button></div></div>
  ${off?'':`<div class="c" style="text-align:center"><div style="color:var(--gold)" id="cl"></div><div id="cd" style="font:700 46px ui-monospace,system-ui;letter-spacing:2px;margin:6px 0">--:--:--</div><div>🕒 Ezan vakti: ${raw[ni]}</div></div>`}
  <div class="row" style="align-items:center"><span>Kerahat vakitlerini göster</span><div class="sw ${ker?'':'off'}" id="sw"><i></i></div></div>
  ${vr(0)}${vr(1)}${kk(kr[0])}${kk(kr[1])}${vr(2)}${vr(3)}${kk(kr[2])}${vr(4)}${vr(5)}<div id="gun"></div>`;
  $('#pv').onclick=()=>{off--;vakit()};$('#nx').onclick=()=>{off++;vakit()};$('#sw').onclick=()=>{set('ker',!ker);vakit()};
  gun();if(off)return;
  const tick=()=>{const s=now(),nx=nxOf(s);if(nx!==nx0)return vakit();
   const left=nx<0?V[0]*60+86400-s:V[nx]*60-s;$('#cl').textContent=TX[ni]+' kalan süre:';$('#cd').textContent=p2(Math.floor(left/3600))+':'+p2(Math.floor(left/60)%60)+':'+p2(left%60);
   const tc=Math.min(1,Math.max(0,(s/60-V[0])/(V[5]-V[0]))),[x,y]=P(tc);$('#gold').setAttribute('d',path(0,tc));{const dx=P(tc)[0]-180,dy=P(tc)[1]-204,L=Math.hypot(dx,dy)||1,k=Math.max(0,L-14)/L,ln=$('#ln');ln.setAttribute('x2',180+dx*k);ln.setAttribute('y2',204+dy*k)}document.querySelectorAll('.dt').forEach(c=>{c.setAttribute('cx',x);c.setAttribute('cy',y)})};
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
    const dq=((q-cur+540)%360)-180,ok=H!=null&&Math.abs(dq)<4;svg.classList.toggle('ok',ok);if(ok&&!was)vib(40);was=ok;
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
function kd(t){set('kd',t);show(2)}
function kuran(){const k=get('kd',0),l=get('last');
 m.innerHTML=`<div class="seg"><button class="${k?'':'on'}" onclick="kd(0)">Kur’an</button><button class="${k?'on':''}" onclick="kd(1)">Dualar</button></div>`+(k?duaBody():(l?`<button onclick="sure(${l})"><b>Kaldığın sure: ${SURELER[l-1]}</b></button>`:'')+SURELER.map((s,i)=>`<button onclick="sure(${i+1})">${i+1}. ${s}</button>`).join(''))}
function namaz(){
 m.innerHTML=`<div class="c"><table><tr><th>Vakit<th>İlk sünnet<th>Farz<th>Son sünnet<th>Toplam</tr>${REKAT.map(r=>`<tr>${r.map(x=>`<td>${x}`).join('')}</tr>`).join('')}</table><p>Yatsıdan sonra ayrıca 3 rekat vitir (vacip) kılınır.</p></div>
 <div class="c"><b>Başlamadan önce:</b> Abdestli ol, temiz bir yerde ve temiz elbiseyle, vaktin girdiğinden emin olarak kıbleye dön. Kerahat vakitlerinde namaz kılınmaz. Aşağıdaki anlatım Hanefi mezhebine göredir; kadınlarda ellerin ve secdenin duruşunda bazı farklar vardır. Ayrıntı için bir ilmihale bak.</div>`
 +NAMAZ.map(n=>`<details class="c"><summary><b>${n[0]}</b></summary>${n[1].map(b=>`<h4>${b[0]}</h4><ol>${b[1].map(x=>`<li>${x}`).join('')}</ol>`).join('')}</details>`).join('');
}
function duaBody(){return DUALAR.map(d=>`<details class="c"><summary><b>${d[0]}</b></summary><p>${d[1]}</p><div class="ar">${d[2]}</div><i>${d[3]}</i><p>${d[4]}</p></details>`).join('')+'<h3>Namaz sureleri</h3>'+[1,105,106,107,108,109,110,111,112,113,114].map(n=>`<button onclick="sure(${n})">${SURELER[n-1]}</button>`).join('')}
const TI=['İmsak vakti','Güneş doğdu','Öğle ezanı vakti','İkindi ezanı vakti','Akşam ezanı vakti','Yatsı ezanı vakti'],BO=['Sabah namazı vakti girdi','Güneş doğdu, sabah namazının vakti çıktı','Öğle namazı vakti girdi','İkindi namazı vakti girdi','Akşam namazı vakti girdi','Yatsı namazı vakti girdi'];
let nt=[];
const notif=(t,b,v)=>navigator.serviceWorker.ready.then(r=>r.showNotification(t,{body:b,icon:'icon-192.png',badge:'icon-192.png',tag:'v'+t,renotify:true,vibrate:get('vib',true)?[200,100,200]:[]})).catch(()=>{});
async function plan(){nt.forEach(clearTimeout);nt=[];
 if(!get('bil',false)||!('Notification' in window)||Notification.permission!=='granted')return;
 try{const n=new Date(),p=x=>String(x).padStart(2,'0'),j=await json(API(`${p(n.getDate())}-${p(n.getMonth()+1)}-${n.getFullYear()}`));
  ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].forEach((k,i)=>{const t=j.timings[k].slice(0,5),at=new Date();at.setHours(+t.slice(0,2),+t.slice(3,5),0,0);const w=at-Date.now();if(w>0)nt.push(setTimeout(()=>notif(TI[i],`${BO[i]} (${t}).`),w))});
  const md=new Date();md.setHours(24,0,5,0);nt.push(setTimeout(plan,md-Date.now()))}catch{}}
function ayar(){
 const sw=(id,t,on)=>`<div class="row" style="align-items:center"><span>${t}</span><div class="sw ${on?'':'off'}" id="${id}"><i></i></div></div>`;
 m.innerHTML=sw('s1','Vakit bildirimleri',get('bil',false))+sw('s2','Titreşim',get('vib',true))+'<p style="opacity:.75;font-size:14px">Bildirim, vakit girdiğinde “Akşam ezanı vakti” gibi bir uyarı gösterir. Uygulama açıkken ya da arka planda canlıyken çalışır; telefon uygulamayı tamamen kapatırsa gelmeyebilir. Titreşim; tesbih, kıble ve bildirimde kullanılır (iPhone web uygulamalarında titreşimi desteklemez).</p><button id="tn">Test bildirimi gönder</button><p id="st"></p>';
 $('#s1').onclick=async()=>{if(!get('bil',false)){if(!('Notification' in window)){$('#st').textContent='Bu tarayıcı bildirimleri desteklemiyor. iPhone’da önce uygulamayı ana ekrana ekle.';return}
  if(await Notification.requestPermission()!=='granted'){$('#st').textContent='Bildirim izni verilmedi. Telefon ayarlarından izin ver.';return}set('bil',true)}else set('bil',false);plan();ayar()};
 $('#s2').onclick=()=>{set('vib',!get('vib',true));vib(60);ayar()};
 $('#tn').onclick=()=>{if(window.Notification&&Notification.permission==='granted')notif('Mihrap','Bildirimler çalışıyor ✓');else $('#st').textContent='Önce vakit bildirimlerini aç.'};
}
async function imsakiye(){
 m.innerHTML='<div class="c">Yükleniyor…</div>';
 const pos=get('pos'),city=get('city','Samsun'),n=new Date(),MS=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],MN=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],G={Mon:'Pzt',Tue:'Sal',Wed:'Çar',Thu:'Per',Fri:'Cum',Sat:'Cmt',Sun:'Paz'},K=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
 try{const ms=[0,1,2].map(i=>new Date(n.getFullYear(),n.getMonth()+i,1));
  const R=await Promise.all(ms.map(async d=>{const y=d.getFullYear(),mo=d.getMonth()+1,k='im'+(pos?pos.join(','):city)+y+'-'+mo;let c=get(k);
   if(!c){const r=await json(pos?`https://api.aladhan.com/v1/calendar/${y}/${mo}?latitude=${pos[0]}&longitude=${pos[1]}&method=13`:`https://api.aladhan.com/v1/calendarByCity/${y}/${mo}?city=${encodeURIComponent(city)}&country=Turkey&method=13`);
    c=r.map(x=>[+x.date.gregorian.day,G[x.date.gregorian.weekday.en],...K.map(q=>x.timings[q].slice(0,5))]);set(k,c)}return c}));
  m.innerHTML=`<div class="c" style="text-align:center">${pos?'Konumum':city+', Türkiye'} · İmsakiye</div>`+R.map((c,i)=>`<h3>${MN[ms[i].getMonth()]} ${ms[i].getFullYear()}</h3><div class="ir hd"><span>Tarih</span><span>İmsak</span><span>Güneş</span><span>Öğle</span><span>İkindi</span><span>Akşam</span><span>Yatsı</span></div>`+c.map(r=>{const t=i==0&&r[0]==n.getDate();return `<div class="ir ${t?'today':''}" ${t?'id="bugun"':''}><span>${r[0]} ${MS[ms[i].getMonth()]} ${r[1]}</span>${r.slice(2).map(x=>`<span>${x}</span>`).join('')}</div>`}).join('')).join('');
  const b=$('#bugun');if(b)b.scrollIntoView({block:'center'});
 }catch{fail(m)}}
const AY=['2:286','94:5','94:6','65:3','13:28','2:153','39:53','3:139','2:152','49:10','16:128','3:159','31:17','2:186'];
const GD=[['رَبِّ زِدْنِي عِلْمًا','Rabbi zidnî ilmâ.','Rabbim, ilmimi artır. (Tâhâ, 114)'],['رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي','Rabbişrahlî sadrî ve yessirlî emrî.','Rabbim, gönlümü ferahlat ve işimi kolaylaştır. (Tâhâ, 25-26)'],['حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ','Hasbünallâhü ve ni’mel vekîl.','Allah bize yeter, O ne güzel vekildir. (Âl-i İmrân, 173)'],['رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ','Rabbenâ zalemnâ enfüsenâ ve in lem tağfir lenâ ve terhamnâ lenekûnenne minel hâsirîn.','Rabbimiz, kendimize zulmettik. Bizi bağışlamaz ve bize acımazsan kaybedenlerden oluruz. (A’râf, 23)'],['اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ','Allâhümme innî es’elüke’l-afve vel-âfiye.','Allah’ım, senden af ve afiyet dilerim. (Hadis duası)'],['رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ','Rabbenâ lâ tüziğ kulûbenâ ba’de iz hedeytenâ ve heb lenâ min ledünke rahmeh, inneke entel vehhâb.','Rabbimiz, bizi doğru yola ilettikten sonra kalplerimizi eğriltme; bize katından rahmet bağışla. (Âl-i İmrân, 8)']];
async function gun(){const dy=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5),du=GD[dy%GD.length],ref=AY[dy%AY.length];let s='';
 try{const r=await json(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,tr.yazir`),q=ref.split(':');s=`<h3>Günün ayeti</h3><div class="ar">${r[0].text}</div><p>${r[1].text}</p><small>${SURELER[q[0]-1]} suresi, ${q[1]}. ayet</small>`}catch{}
 const el=$('#gun');if(el)el.innerHTML=`<div class="c">${s}<h3>Günün duası</h3><div class="ar">${du[0]}</div><i>${du[1]}</i><p>${du[2]}</p></div>`}
function diger(){m.innerHTML='<div id="gun"></div>'+[['📿 Tesbih','Tesbih',tesbih],['📜 Hadisler','Hadisler',hadis],['🌙 Dini günler ve geceler','Dini Günler',gunler]].map((x,i)=>`<button class="row" onclick="page('${x[1]}',${x[2].name})"><span>${x[0]}</span><span>›</span></button>`).join('');gun()}
function tesbih(){let c=get('tc',0);
 const B=Array.from({length:46},(_,k)=>{const i=k%33==0;return `<circle cx="${70+k*50}" cy="110" r="${i?24:19}" fill="url(#${i?'bi':'bb'})"/>`}).join('');
 m.innerHTML=`<div class="c" id="tp" style="text-align:center;user-select:none;-webkit-user-select:none"><svg viewBox="0 0 400 190" style="width:100%"><defs><radialGradient id="bb" cx=".35" cy=".3"><stop offset="0" stop-color="#5fc9c6"/><stop offset="1" stop-color="#0b3b4a"/></radialGradient><radialGradient id="bi" cx=".35" cy=".3"><stop offset="0" stop-color="#f6dc9b"/><stop offset="1" stop-color="#9a6a24"/></radialGradient></defs><line x1="0" y1="110" x2="400" y2="110" stroke="#e0b46e" stroke-width="3"/><g id="bd" style="transform:translateX(${-(c%33)*50}px);transition:transform .25s">${B}</g><polygon points="58,150 82,150 70,136" fill="#e0b46e"/></svg>
 <div id="tn" style="font:700 56px ui-monospace,system-ui"></div><div id="tt" style="opacity:.8"></div><p style="opacity:.6;font-size:14px">Boncuğu kaydırmak için ekrana dokun</p><button id="rs">Sıfırla</button></div>`;
 const lb=()=>{$('#tn').textContent=c%33||(c?33:0);$('#tt').textContent=`Toplam ${c} · ${Math.floor(c/33)} tur (33’lük)`};lb();
 $('#tp').onclick=()=>{c++;set('tc',c);vib(c%33?15:150);const g=$('#bd'),r=c%33;g.style.transform=`translateX(${-(r||33)*50}px)`;lb();
  if(!r)setTimeout(()=>{g.style.transition='none';g.style.transform='translateX(0)';requestAnimationFrame(()=>requestAnimationFrame(()=>g.style.transition='transform .25s'))},280)};
 $('#rs').onclick=e=>{e.stopPropagation();set('tc',0);tesbih()}}
const HAD=[['Ameller niyetlere göredir. Herkes için yalnızca niyet ettiği vardır.','Buhârî, Müslim'],['Sizden biriniz, kendisi için istediğini kardeşi için de istemedikçe gerçek anlamda iman etmiş olmaz.','Buhârî, Müslim'],['Müslüman, diğer Müslümanların elinden ve dilinden güvende olduğu kimsedir.','Buhârî, Müslim'],['Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin.','Buhârî, Müslim'],['Temizlik imanın yarısıdır.','Müslim'],['Allah’a ve ahiret gününe inanan, ya hayır söylesin ya da sussun.','Buhârî, Müslim'],['Gerçek güçlü kişi, güreşte rakibini yenen değil, öfkelendiğinde kendine hâkim olandır.','Buhârî, Müslim'],['Merhamet etmeyene merhamet edilmez.','Buhârî, Müslim'],['Kardeşine gülümsemen sadakadır.','Tirmizî'],['Din, samimiyet ve öğüt vermektir.','Müslim'],['Güzel söz sadakadır.','Buhârî, Müslim'],['Sadaka malı eksiltmez.','Müslim']];
function hadis(){const d=Math.floor(Date.now()/864e5)%HAD.length,c=(h,x)=>`<div class="c"><p style="font-size:18px;margin:0 0 6px">“${h[0]}”</p><small style="color:var(--gold)">${h[1]}</small></div>`;
 m.innerHTML='<h3>Günün hadisi</h3>'+c(HAD[d])+'<h3>Hadisler</h3>'+HAD.map(c).join('')+'<p style="opacity:.7;font-size:13px">Hadisler mealen aktarılmıştır; yaymadan önce kaynağından doğrula.</p>'}
const DG=[['2026-12-10','Üç aylar başlangıcı ve Regaib Kandili'],['2027-01-04','Miraç Kandili'],['2027-01-22','Berat Kandili'],['2027-02-08','Ramazan başlangıcı'],['2027-03-05','Kadir Gecesi'],['2027-03-08','Ramazan Bayramı arefesi'],['2027-03-09','Ramazan Bayramı (9–11 Mart)'],['2027-05-15','Kurban Bayramı arefesi'],['2027-05-16','Kurban Bayramı (16–19 Mayıs)'],['2027-08-13','Mevlid Kandili'],['2027-11-29','Üç aylar başlangıcı'],['2027-12-02','Regaib Kandili'],['2027-12-24','Miraç Kandili']];
function gunler(){const t=new Date();t.setHours(0,0,0,0);const L=DG.map(x=>[Math.round((new Date(x[0]+'T00:00')-t)/864e5),x]).filter(x=>x[0]>=0);
 m.innerHTML=L.map((x,i)=>`<div class="row ${i?'':'cur'}" style="display:block"><b>${x[1][1]}</b><div style="opacity:.85;font-size:15px">${new Date(x[1][0]+'T00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})} · ${x[0]?x[0]+' gün kaldı':'Bugün'}</div></div>`).join('')+'<p style="opacity:.7;font-size:13px">Kaynak: Diyanet İşleri Başkanlığı dini günler takvimi. Kandil geceleri, listedeki günün akşamı başlar.</p>'}

const TABS=[['Vakitler',vakit,'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M5 4 3 6M19 4l2 2"/>'],['Kıble',kible,'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/>'],['Kur’an-Dua',kuran,'<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>'],['Namaz',namaz,'<path d="M5 20v-6a7 7 0 0 1 14 0v6M3 20h18M12 4V2"/>'],['Diğer',diger,'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>']];
function stop(){clearInterval(timer);cancelAnimationFrame(raf);H=null;off=0;removeEventListener('deviceorientation',heading);removeEventListener('deviceorientationabsolute',heading)}
function nv(i){$('#nav').innerHTML=TABS.map((t,j)=>`<button class="${i==j?'on':''}" onclick="show(${j})"><svg viewBox="0 0 24 24">${t[2]}</svg>${t[0]}</button>`).join('')}
function show(i){stop();nv(i);$('#sub').textContent=TABS[i][0];scrollTo(0,0);TABS[i][1]()}
function page(t,f){stop();nv(-1);$('#sub').textContent=t;scrollTo(0,0);f()}
show(0);plan();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
