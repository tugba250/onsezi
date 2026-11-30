{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL=[{k:'grn',n:'Yeşil'},{k:'yel',n:'Sarı'},{k:'red',n:'Kırmızı'}];

/* ---------- model ---------- */
const VIT=[
 {id:'spo2',n:'SpO₂',u:'%',d:98,f:v=>v>=96?0:v>=94?.6:v>=92?1.3:v>=88?2.3:3.3,lab:'Oksijen satürasyonu',norm:97},
 {id:'rr',n:'Solunum',u:'/dk',d:16,f:v=>v<=8?2.5:v<=11?.6:v<=20?0:v<=24?1:2,lab:'Solunum sayısı',norm:16},
 {id:'hr',n:'Nabız',u:'/dk',d:78,f:v=>v<=40?2.2:v<=50?.5:v<=90?0:v<=110?.5:v<=130?1.2:2,lab:'Nabız',norm:75},
 {id:'sbp',n:'Sistolik KB',u:'mmHg',d:125,f:v=>v<=90?2.4:v<=100?1.2:v<=110?.6:v<220?0:1.5,lab:'Tansiyon',norm:125},
 {id:'temp',n:'Ateş',u:'°C',d:36.7,f:v=>v<=35?1.4:v<=36?.4:v<=38?0:v<=39?.4:.8,lab:'Vücut ısısı',norm:36.8},
 {id:'age',n:'Yaş',u:'yıl',d:30,f:v=>v<40?0:v<65?.4:v<80?.9:1.4,lab:'Yaş',norm:30}];
const AVPU=[['Uyanık',0],['Sese yanıt',1.8],['Ağrıya yanıt',2.8],['Yanıtsız',3.8]];
const COMO=[['Kalp hastalığı',.4],['Diyabet',.3],['KOAH',.4],['Böbrek yetmezliği',.4],['Bağışıklık baskılanması',.5],['Kan sulandırıcı',.3],['Son 24 saatte acile geldi',.8]];
const TXT=[
 {n:'Göğüs ağrısı',w:1.0,re:/(göğs|göğüs)[a-zçğıöşü]*\s*(?:[a-zçğıöşü]+\s){0,2}(ağrı|baskı|sıkış|yan|ezil)[a-zçğıöşü]*/g},
 {n:'Kol/çeneye yayılım',w:.6,re:/(kol|çene|sırt)[a-zçğıöşü]*\s*(?:[a-zçğıöşü]+\s){0,1}(vur|yayıl)[a-zçğıöşü]*/g},
 {n:'Nefes darlığı',w:1.0,re:/(nefes\s*(alamı|darl|almakta)|soluk\s*soluğa|boğuluyor)[a-zçğıöşü]*/g},
 {n:'İnme belirtisi',w:2.2,re:/(konuşam|yüz[a-zçğıöşü]*\s*kay|ağz[a-zçğıöşü]*\s*kay|kol[a-zçğıöşü]*\s*tutm|felç|dil[a-zçğıöşü]*\s*dolaş|uyuşt?u)[a-zçğıöşü]*/g},
 {n:'Bayılma',w:1.0,re:/(bayıl|kendimi\s*kaybet|bilincimi)[a-zçğıöşü]*/g},
 {n:'Ateş ve titreme',w:.5,re:/(ateş|titre|üşü)[a-zçğıöşü]*/g},
 {n:'Halsizlik/bilinç bulanıklığı',w:.5,re:/(halsiz|bitkin|bulanık|saçmalı|uykuya\s*meyil)[a-zçğıöşü]*/g},
 {n:'Kanama',w:1.4,re:/(kan\s*kus|kanlı\s*kus|kanama\s*durm|siyah\s*dışkı|katran)[a-zçğıöşü]*/g},
 {n:'Soğuk terleme',w:.8,re:/soğuk\s*ter[a-zçğıöşü]*/g},
 {n:'Dayanılmaz ağrı',w:.6,re:/(dayanılmaz|çok\s*şiddetli|şiddetli)\s*(ağrı)?[a-zçğıöşü]*/g},
 {n:'Yürüyemiyor',w:.6,re:/yürüyemi[a-zçğıöşü]*/g},
 {n:'Hafif/rutin başvuru',w:-.6,re:/(reçete|ilaç\s*yazdır|rapor\s*için|kontrol\s*için|boğaz[a-zçğıöşü]*\s*ağrı|nezle|burun\s*akı)[a-zçğıöşü]*/g}];
const B0=-4.2,TH=[.08,.30];
const sig=x=>1/(1+Math.exp(-x));
const catOf=p=>p>=TH[1]?2:p>=TH[0]?1:0;

function textSignals(t){
 const low=t.toLocaleLowerCase('tr');const hits=[],ranges=[];
 for(const s of TXT){s.re.lastIndex=0;let m,any=false;while((m=s.re.exec(low))){any=true;ranges.push([m.index,m.index+m[0].length,s.w>0])}if(any)hits.push(s)}
 return{hits,ranges}}
function score(P){
 const parts=[];
 for(const v of VIT){const c=v.f(P[v.id]);if(c)parts.push({n:v.lab,c,id:v.id})}
 if(AVPU[P.avpu][1])parts.push({n:'Bilinç: '+AVPU[P.avpu][0].toLocaleLowerCase('tr'),c:AVPU[P.avpu][1],id:'avpu'});
 P.como.forEach(i=>parts.push({n:COMO[i][0],c:COMO[i][1],id:'como'+i}));
 if(P.pain)parts.push({n:'Ağrı skoru '+P.pain,c:+(P.pain*.08).toFixed(2),id:'pain'});
 const ts=textSignals(P.txt);const tn=ts.hits.map(h=>h.n);
 ts.hits.forEach(h=>parts.push({n:'Şikâyet: '+h.n.toLocaleLowerCase('tr'),c:h.w,id:'t'}));
 if(tn.includes('Göğüs ağrısı')&&P.age>=40)parts.push({n:'Etkileşim: yaş × göğüs ağrısı',c:.5,id:'x1'});
 if(P.age>=65&&P.temp>=38&&P.hr>100)parts.push({n:'Etkileşim: yaş × ateş × nabız (sepsis)',c:.8,id:'x2'});
 const z=B0+parts.reduce((a,b)=>a+b.c,0);const p=sig(z);
 return{p,cat:catOf(p),parts:parts.sort((a,b)=>Math.abs(b.c)-Math.abs(a.c)),ranges:ts.ranges}}

/* ---------- presets ---------- */
const PRE=[
 {n:'Göğüs ağrısı, kola yayılıyor',spo2:97,rr:18,hr:102,sbp:138,temp:36.8,age:52,avpu:0,pain:6,como:[1],txt:'Yarım saattir göğsümde baskı var, sol koluma vuruyor, biraz terledim.',nurse:1},
 {n:'Yaşlı hastada sepsis',spo2:94,rr:22,hr:116,sbp:104,temp:38.7,age:78,avpu:0,pain:2,como:[1],txt:'İki gündür ateşim var, titriyorum, çok halsizim.',nurse:1},
 {n:'İnme şüphesi',spo2:96,rr:17,hr:88,sbp:182,temp:36.6,age:67,avpu:0,pain:1,como:[0],txt:'Babamın bir saat önce konuşması bozuldu, ağzı kaydı.',nurse:2},
 {n:'Aynı gün ikinci başvuru',spo2:97,rr:22,hr:108,sbp:104,temp:36.4,age:65,avpu:0,pain:10,como:[6],txt:'Sabah geldik, mide ilacı verilip gönderildik. Ağrı dayanılmaz oldu, soğuk terliyor, yürüyemiyor.',nurse:0},
 {n:'Burun kırığı, kanama durmuyor',spo2:98,rr:18,hr:104,sbp:118,temp:36.7,age:31,avpu:0,pain:7,como:[],txt:'Düştüm, burnum kırıldı, kanama durmuyor.',nurse:0},
 {n:'Boğaz ağrısı',spo2:99,rr:15,hr:76,sbp:118,temp:37.4,age:24,avpu:0,pain:3,como:[],txt:'Üç gündür boğaz ağrısı ve burun akıntısı var, ilaç yazdırmak için geldim.',nurse:0}];
let P={...PRE[0],como:[...PRE[0].como]};

/* ---------- triage UI ---------- */
$('#presets').innerHTML=PRE.map((p,i)=>`<button class="chip" data-p="${i}" aria-pressed="${i===0}">${esc(p.n)}</button>`).join('');
$('#vitals').innerHTML=VIT.map(v=>`<label class="v"><span>${esc(v.n)}</span><input class="num" type="number" step="${v.id==='temp'?0.1:1}" id="in-${v.id}" inputmode="decimal"><small>${esc(v.u)}</small></label>`).join('');
$('#avpu').innerHTML=AVPU.map((a,i)=>`<button class="chip" data-a="${i}">${esc(a[0])}</button>`).join('');
$('#como').innerHTML=COMO.map((c,i)=>`<button class="chip" data-c="${i}">${esc(c[0])}</button>`).join('');
$('#nurse').innerHTML=COL.map((c,i)=>`<button class="chip" data-n="${i}">${c.n}</button>`).join('');

function fill(){
 VIT.forEach(v=>$('#in-'+v.id).value=P[v.id]);
 document.querySelectorAll('#avpu .chip').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.a===P.avpu));
 document.querySelectorAll('#como .chip').forEach(b=>b.setAttribute('aria-pressed',P.como.includes(+b.dataset.c)));
 $('#pain').value=P.pain;$('#painV').textContent=P.pain;$('#txt').value=P.txt;render()}
function highlight(t,ranges){
 if(!ranges.length)return'<span>Şikâyette risk ifadesi bulunamadı.</span>';
 ranges.sort((a,b)=>a[0]-b[0]);let out='',i=0;
 for(const[s,e,up]of ranges){if(s<i)continue;out+=esc(t.slice(i,s))+`<mark class="${up?'up':'dn'}">${esc(t.slice(s,e))}</mark>`;i=e}
 return out+esc(t.slice(i))}
const LBL=['Yeşil alan önerisi','Sarı alan önerisi','Kırmızı alan önerisi'];
const DSC=['Kritik durum riski düşük. Sırasıyla muayene.','Orta risk. Yakın izlem ve öncelikli muayene.','Yüksek risk. Hemen hekim değerlendirmesi.'];
function render(){
 const r=score(P);
 const card=$('#card');card.className='decide c-'+COL[r.cat].k;
 $('#riskP').textContent=Math.round(r.p*100)+'%';$('#riskL').textContent=LBL[r.cat];
 $('#riskD').textContent='Kritik durum (yoğun bakım, acil girişim, yatış) olasılığı. '+DSC[r.cat];
 document.querySelectorAll('#nurse .chip').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===P.nurse));
 const al=$('#alert');
 if(r.cat>P.nurse){al.className='alert on';al.innerHTML=`<b>Yükseltme önerisi:</b> hemşire ${COL[P.nurse].n.toLocaleLowerCase('tr')} verdi, model ${COL[r.cat].n.toLocaleLowerCase('tr')} öneriyor. En güçlü gerekçe: ${esc(r.parts[0]?.n||'')}.`}
 else if(r.cat<P.nurse){al.className='alert on';al.style.borderColor='var(--blue)';al.innerHTML=`Model daha düşük risk görüyor, ancak güvenlik kuralı gereği hemşirenin ${COL[P.nurse].n.toLocaleLowerCase('tr')} kararı korunur.`}
 else{al.className='alert';al.style.borderColor=''}
 const mx=Math.max(1,...r.parts.map(p=>Math.abs(p.c)));
 $('#bars').innerHTML='<h3 style="font-size:16px;margin:0 0 6px">Neden bu öneri? (her bulgunun riske katkısı)</h3>'+(r.parts.length?r.parts.slice(0,8).map(p=>`<div class="bar"><span>${esc(p.n)}</span><i class="${p.c<0?'neg':''}" style="width:${Math.abs(p.c)/mx*100}%"></i><em>${p.c>0?'+':''}${p.c.toFixed(1)}</em></div>`).join(''):'<p class="sub">Tüm bulgular normal aralıkta.</p>');
 // counterfactuals
 const cf=[];
 for(const v of VIT){if(v.id==='age'||!v.f(P[v.id]))continue;const q={...P,[v.id]:v.norm};const c=score(q).cat;if(c<r.cat)cf.push(`${v.lab} normal olsaydı (${v.norm} ${v.u}) öneri <b>${COL[c].n.toLocaleLowerCase('tr')}</b> olurdu.`)}
 if(P.avpu){const c=score({...P,avpu:0}).cat;if(c<r.cat)cf.push(`Hasta tam uyanık olsaydı öneri <b>${COL[c].n.toLocaleLowerCase('tr')}</b> olurdu.`)}
 if(r.ranges.some(x=>x[2])){const c=score({...P,txt:''}).cat;if(c<r.cat)cf.push(`Şikâyet metni olmasaydı öneri <b>${COL[c].n.toLocaleLowerCase('tr')}</b> olurdu; metin bu hastada belirleyici.`)}
 $('#cf').innerHTML=cf.length?cf.map(x=>`<li>${x}</li>`).join(''):'<li>Tek bir bulgu kararı değiştirmiyor; öneri birden çok bulgunun birleşiminden geliyor.</li>';
 // watch thresholds
 const w=[];
 if(r.cat<2){
  const probe=[['spo2',-1,80,'SpO₂','%'],['hr',1,180,'Nabız','/dk'],['rr',1,40,'Solunum','/dk'],['sbp',-1,70,'Sistolik KB','mmHg']];
  for(const[id,dir,lim,n,u]of probe){let x=P[id];for(let k=0;k<200;k++){x+=dir;if((dir<0&&x<lim)||(dir>0&&x>lim))break;if(score({...P,[id]:x}).cat>r.cat){w.push(`${n} ${x} ${u} ${dir<0?'altına inerse':'üstüne çıkarsa'} → ${COL[r.cat+1].n.toLocaleLowerCase('tr')}`);break}}}
 }
 $('#watch').innerHTML=r.cat===2?'<li>Hasta zaten en yüksek öncelikte.</li>':w.length?w.map(x=>`<li>${x}. Bekleme sırasında bu değere ulaşırsa sistem otomatik uyarır.</li>`).join(''):'<li>Tek bir bulgudaki değişim rengi yükseltmiyor.</li>';
 $('#hl').innerHTML=highlight(P.txt,r.ranges);
}
$('#presets').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PRE[+b.dataset.p];P={...p,como:[...p.como]};document.querySelectorAll('#presets .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));fill()});
$('#vitals').addEventListener('input',e=>{const id=e.target.id.slice(3);const v=parseFloat(e.target.value);if(!isNaN(v)){P[id]=v;render()}});
$('#avpu').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){P.avpu=+b.dataset.a;fill()}});
$('#como').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const i=+b.dataset.c;P.como=P.como.includes(i)?P.como.filter(x=>x!==i):[...P.como,i];fill()});
$('#nurse').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){P.nurse=+b.dataset.n;render()}});
$('#pain').addEventListener('input',e=>{P.pain=+e.target.value;$('#painV').textContent=P.pain;render()});
$('#txt').addEventListener('input',e=>{P.txt=e.target.value;render()});

/* ---------- queue ---------- */
const Q0=[
 {id:'AK',age:34,c:'Bilek burkulması',spo2:99,rr:15,hr:80,sbp:122,temp:36.6,avpu:0,pain:5,como:[],txt:'Merdivende bileğimi burktum.',nurse:0,arr:-55},
 {id:'MY',age:81,c:'Ateş, halsizlik',spo2:96,rr:19,hr:96,sbp:122,temp:37.9,avpu:0,pain:2,como:[1],txt:'Annem halsiz.',nurse:1,arr:-40,worse:[{at:30,spo2:92,hr:118,rr:24,sbp:98,temp:38.9,avpu:1,txt:'Annemde ateş var, şimdi bulanık konuşuyor, uykuya meyilli.'}]},
 {id:'ST',age:45,c:'Karın ağrısı',spo2:98,rr:18,hr:92,sbp:130,temp:37.6,avpu:0,pain:7,como:[],txt:'Sağ alt karnımda ağrı var.',nurse:1,arr:-30},
 {id:'EB',age:22,c:'Boğaz ağrısı',spo2:99,rr:14,hr:74,sbp:116,temp:37.3,avpu:0,pain:3,como:[],txt:'Boğaz ağrısı, ilaç yazdırmak için geldim.',nurse:0,arr:-25},
 {id:'HD',age:58,c:'Baş dönmesi',spo2:97,rr:16,hr:88,sbp:150,temp:36.7,avpu:0,pain:2,como:[1],txt:'Başım dönüyor.',nurse:0,arr:-18,worse:[{at:45,hr:96,sbp:176,txt:'Başım dönüyor, sol kolum uyuştu, konuşamıyorum gibi.'}]},
 {id:'ZÇ',age:30,c:'Kesik',spo2:99,rr:16,hr:84,sbp:120,temp:36.6,avpu:0,pain:4,como:[],txt:'Elimi bıçakla kestim.',nurse:0,arr:-10}];
let Q,qt;
function qreset(){Q=Q0.map(p=>({...p,como:[...p.como],step:0,prev:null,last:p.arr}));qt=0;$('#qalert').className='alert';qrender()}
function prio(p){const r=score(p);const cat=Math.max(r.cat,p.nurse);const wait=qt-p.arr;return{r,cat,wait,pr:cat*1000+r.p*300+wait*(cat===0?1.2:.8)}}
function fmt(m){const t=14*60+m;return String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
const DRIFT={spo2:[-1,2,'SpO₂','%'],hr:[1,15,'Nabız','/dk']};
const OXI=3;
function nextMeasures(){
 const L=[];
 for(const p of Q){const pr=prio(p);if(pr.cat===2&&!p.mon)continue;let best=null;
  for(const[id,[dir,dr,n,u]]of Object.entries(DRIFT)){let x=p[id];for(let k=0;k<200;k++){x+=dir;if(score({...p,[id]:x}).cat>pr.cat){const d=Math.abs(x-p[id])/dr;if(!best||d<best.d)best={d,id,n,u,x};break}}}
  if(!best&&!p.mon)continue;const v=p.mon?99:pr.r.p/(1+(best?best.d:9));L.push({p,best,v,cat:pr.cat})}
 const S=L.sort((a,b)=>b.v-a.v).slice(0,OXI);Q.forEach(p=>p.mon=S.some(x=>x.p===p));return S}
function nrender(){const L=nextMeasures();$('#next').innerHTML=`<h3>Oksimetre takılan hastalar <span class="sub" style="font-weight:400">· ${OXI} cihaz, ÖNSEZİ en riskli hastalara dağıtır</span></h3><ol>${L.map(x=>`<li><b>${esc(x.p.id)} · ${x.p.age} yaş</b> · canlı: SpO₂ %${x.p.spo2}, nabız ${x.p.hr} <span class="sub">${x.best&&x.cat<2?`(alarm eşiği: ${x.best.n} ${x.best.id==='spo2'?'%'+x.best.x:x.best.x+' '+x.best.u} olursa ${COL[x.cat+1].n.toLocaleLowerCase('tr')})`:'(kırmızıya yükseldi, hekim bekleniyor)'}</span></li>`).join('')}</ol>`}
function qrender(flashId){
 $('#clock').textContent=fmt(qt);nextMeasures();
 const L=Q.map(p=>({p,...prio(p)})).sort((a,b)=>b.pr-a.pr);
 const ul=$('#queue');const old={};ul.querySelectorAll('li').forEach(li=>old[li.dataset.id]=li.getBoundingClientRect().top);
nrender();
 ul.innerHTML=L.map((x,i)=>`<li data-id="${esc(x.p.id)}" class="${x.p.id===flashId?'flash':''}"><div class="stripe c-${COL[x.cat].k}"></div><div class="rk">${i+1}</div><div class="who"><b>${esc(x.p.id)} · ${x.p.age} yaş · ${esc(x.p.c)}</b><span>${COL[x.cat].n}${x.cat>x.p.nurse?' (model yükseltti)':''}${x.p.mon?' · <span class="oxi">oksimetre takılı</span>':''}${x.p.prev!==null&&x.r.p>x.p.prev+.02?' · <span class="trend">kötüleşiyor ↑</span>':''}</span></div><div class="r">${Math.round(x.r.p*100)}%</div><div class="w">${x.wait} dk</div></li>`).join('');
 ul.querySelectorAll('li').forEach(li=>{const o=old[li.dataset.id];if(o===undefined)return;const d=o-li.getBoundingClientRect().top;if(d){li.style.transition='none';li.style.transform=`translateY(${d}px)`;requestAnimationFrame(()=>{li.style.transition='';li.style.transform=''})}});
}
function qtick(){
 qt+=15;let flash=null,msg='';
 for(const p of Q){p.prev=score(p).p;if(p.worse&&p.worse[p.step]&&qt>=p.worse[p.step].at){const before=prio(p).cat;const{at,...ch}=p.worse[p.step];const oxa=p.mon&&('spo2' in ch);Object.assign(p,ch);p.last=qt;p.step++;const a=prio(p);if(a.cat>before){flash=p.id;msg=`<b>${oxa?'Oksimetre alarmı':'Uyarı'} ${fmt(qt)}:</b> ${esc(p.id)} (${p.age} yaş) ${oxa?'SpO₂ %'+p.spo2+', nabız '+p.hr+'; hemşire ölçüm yapmadan':'yeni şikâyet ve ölçümlerle'} ${COL[a.cat].n.toLocaleLowerCase('tr')} alana yükseldi, risk %${Math.round(a.r.p*100)}. Liste yeniden sıralandı.`}}}
 if(msg){$('#qalert').className='alert on';$('#qalert').innerHTML=msg}
 qrender(flash)}
$('#tick').addEventListener('click',qtick);$('#qreset').addEventListener('click',qreset);

/* ---------- simulation ---------- */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ex=(r,m)=>-Math.log(1-r())*m;
function simOnce(lam,docs,mode,seed,M){
 // mode 0: tek seferlik triyaj · 1: oksimetre geliş sırasına göre · 2: ÖNSEZİ oksimetreyi riske göre dağıtır
 const r=rng(seed),pts=[];let t=ex(r,60/lam);
 while(t<480){const u=r();const ac=u<.08?0:u<.38?1:2;let col;const v=r();
  if(ac===0)col=v<.85?2:1;else if(ac===1)col=v<.85?1:v<.95?0:2;else col=v<.9?0:1;
  const det=ac===1?t+ex(r,180):Infinity;const sens=r(),fp=r(),svc=r(),q=r();
  const rk=ac===0?.7+.3*q:ac===1?.35+.5*q:.25*q;
  pts.push({arr:t,ac,col,det,critAt:ac===0?t:Infinity,miss:ac!==0||col<2,sens,fp,svc,rk,mon:false,up:null,seen:null});t+=ex(r,60/lam)}
 const free=Array(docs).fill(0);
 for(let m=0;m<900;m++){
  for(const p of pts){if(p.seen!==null||p.arr>m)continue;
   if(mode&&m===Math.ceil(p.arr)){if(p.ac===0&&p.col<2&&p.sens<.95){p.col=2;p.up=m}else if(p.ac===1&&p.fp<.03)p.col=2}
   if(p.det<=m&&p.critAt===Infinity){p.critAt=p.det;p.ac=0}
   if(p.mon&&p.critAt<=m-2&&p.col<2&&p.sens<.95){p.col=2;p.up=m}}
  if(mode){let used=pts.filter(p=>p.mon&&p.seen===null).length;
   if(used<M){const W=pts.filter(p=>!p.mon&&p.seen===null&&p.arr<=m&&p.col<2);W.sort(mode===1?(x,y)=>x.arr-y.arr:(x,y)=>y.rk-x.rk);W.slice(0,M-used).forEach(p=>p.mon=true)}}
  for(let d=0;d<docs;d++){if(free[d]>m)continue;let best=null,bk=-1e9;
   for(const p of pts){if(p.seen!==null||p.arr>m)continue;const k=p.col*1e5-p.arr;if(k>bk){bk=k;best=p}}
   if(!best)break;best.seen=m;best.mon=false;const mean=best.ac===0?30:best.ac===1?15:8;free[d]=m+Math.max(3,-Math.log(1-best.svc)*mean)}
  if(m>480&&pts.every(p=>p.seen!==null))break}
 const cw=p=>Math.max(0,(p.seen??900)-Math.max(p.arr,p.critAt));
 const missed=pts.filter(p=>p.critAt<Infinity&&p.miss).map(cw);
 const delay=pts.filter(p=>p.det<Infinity&&p.det<(p.seen??900)).map(p=>Math.min(p.up??1e9,p.seen??900)-p.det);
 const other=pts.filter(p=>p.critAt===Infinity).map(p=>(p.seen??900)-p.arr);
 return{missed,delay,other}}
const POL=['Tek seferlik triyaj','Oksimetre geliş sırasına göre','ÖNSEZİ: oksimetre riske göre'];
function runSim(){
 const lam=+$('#lam').value,docs=+$('#doc').value,K=+$('#kap').value;
 const res=[0,1,2].map(mode=>{let missed=[],delay=[],other=[];for(let s=1;s<=30;s++){const o=simOnce(lam,docs,mode,s*7919,K);missed=missed.concat(o.missed);delay=delay.concat(o.delay);other=other.concat(o.other)}return{missed,delay,other}});
 const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
 const long=a=>a.filter(x=>x>30).length/30;
 const k=[['Kötüleşen hastanın fark edilme süresi (ortalama)',x=>Math.round(mean(x.delay))+' dk'],['Vardiya başına 30 dk\'dan uzun bekleyen gözden kaçmış kritik hasta',x=>long(x.missed).toFixed(1).replace('.',',')],['Diğer hastaların ortalama beklemesi (bedel)',x=>Math.round(mean(x.other))+' dk']];
 $('#kpis').innerHTML=k.map(([n,f])=>`<div class="kpi"><span>${n}</span><div class="pair">${res.map((x,i)=>`<div class="${i===2?'d':''}"><b class="num">${f(x)}</b>${['tek seferlik','geliş sırası','ÖNSEZİ'][i]}</div>`).join('')}</div></div>`).join('');
 const B=[0,5,10,20,30,60,1e9];const h=res.map(x=>B.slice(0,-1).map((b,i)=>x.delay.filter(v=>v>=b&&v<B[i+1]).length/Math.max(1,x.delay.length)));
 const mx=Math.max(...h.flat(),.01);
 $('#hist').innerHTML=B.slice(0,-1).map((_,i)=>`<div class="hcol">${h.map((hh,j)=>`<i class="${['s','m','d'][j]}" style="height:${hh[i]/mx*100}%" title="${POL[j]}: %${Math.round(hh[i]*100)}"></i>`).join('')}</div>`).join('');
 $('#kpis').insertAdjacentHTML('beforeend',`<p class="sub" style="grid-column:1/-1;margin:0">İki stratejide de bekleme salonunda aynı sayıda (${K}) oksimetre var. Fark, cihazın kime takıldığı: biri ilk gelen hastalara, ÖNSEZİ kötüleşme riski en yüksek sarı hastalara takıyor. Takılı hastada kötüleşme 2 dakikada alarm veriyor.</p>`);
}
$('#lam').addEventListener('input',e=>$('#lamO').textContent=e.target.value);
$('#doc').addEventListener('input',e=>$('#docO').textContent=e.target.value);
$('#kap').addEventListener('input',e=>$('#kapO').textContent=e.target.value);
$('#run').addEventListener('click',runSim);

/* ---------- tabs ---------- */
function show(v){document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===v));document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));if(v==='que')qrender()}
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){show(b.dataset.v);try{history.replaceState(null,'','#'+b.dataset.v)}catch(_){}}});

/* ---------- scenario ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const cap=(t,s)=>{const c=$('#cap');c.innerHTML=esc(t)+(s?`<small>${esc(s)}</small>`:'');c.classList.add('on')};
let playing=false;
async function typeText(s){P.txt='';for(const ch of s){P.txt+=ch;$('#txt').value=P.txt;render();await wait(28)}}
async function scenario(){
 if(playing)return;playing=true;$('#playBtn').disabled=true;scrollTo(0,0);
 show('tri');
 cap('Gece 03:00, acil servis kalabalık.','52 yaşında bir hasta geliyor. Hemşire bulguları her zamanki ekrana giriyor.');
 P={spo2:98,rr:16,hr:78,sbp:125,temp:36.7,age:30,avpu:0,pain:0,como:[],txt:'',nurse:0};fill();await wait(2600);
 const seq=[['age',52],['hr',102],['sbp',138],['rr',18],['spo2',97],['temp',36.8]];
 for(const[k,v]of seq){P[k]=v;fill();await wait(380)}
 P.pain=6;P.como=[1];fill();await wait(600);
 cap('Hastanın şikâyeti kendi sözleriyle yazılıyor.','Türkçe dil modeli metindeki risk sinyallerini yakalıyor.');
 await typeText('Yarım saattir göğsümde baskı var, sol koluma vuruyor, biraz terledim.');await wait(1200);
 cap('Hemşire yoğunlukta sarı veriyor. Model itiraz ediyor.','Göğüs ağrısı + kola yayılım + yaş etkileşimi → kırmızı alan önerisi.');
 P.nurse=1;render();await wait(4200);
 cap('Öneri gerekçesiyle gelir: hangi bulgu ne kadar katkı yaptı.','Model hastayı asla düşüremez, yalnızca yükseltir. Son karar hemşirenin.');
 document.getElementById('bars').scrollIntoView({behavior:'smooth',block:'center'});await wait(4200);
 document.querySelector('.cf').scrollIntoView({behavior:'smooth',block:'center'});
 cap('“Bu kararı ne değiştirirdi?”','Karşı-olgusal açıklama: hemşire önerinin dayanağını tek bakışta denetler.');await wait(4000);
 scrollTo({top:0,behavior:'smooth'});show('que');qreset();await wait(400);
 cap('Bekleme listesi tek seferlik değil, canlı.','Her yeni ölçümde risk yeniden hesaplanır.');await wait(3400);
 cap('Hemşire herkesi sık sık ölçemez. ÖNSEZİ elindeki 3 oksimetreyi en riskli hastalara taktırıyor.','81 yaşındaki hastanın oksijeni ve nabzı artık sürekli izleniyor.');document.getElementById('next').scrollIntoView({behavior:'smooth',block:'center'});await wait(5200);
 qtick();cap('15 dakika sonra: yeni ölçümler geldi.','');await wait(2600);
 qtick();cap('Oksimetre alarmı: 81 yaşındaki hastanın oksijeni düştü.','Hemşire ölçüm yapmadan sistem fark etti, kırmızıya yükseltti ve en üste taşıdı.');await wait(4600);
 qtick();cap('Baş dönmesiyle gelen hastada yeni şikâyet: kol uyuşması, konuşma bozukluğu.','İnme şüphesi. Sıra anında güncellendi.');await wait(4800);
 show('sim');$('#lam').value=20;$('#lamO').textContent=20;
 cap('Etkisi ne? Aynı vardiyayı üç stratejiyle 30 kez oynatıyoruz.','Oksimetre sayısı aynı; fark, cihazın kime takıldığında.');await wait(2400);runSim();
 cap('Aynı sayıda cihazla kötüleşme çok daha erken fark ediliyor.','Geri satın alamadığımız tek şey zaman: ÖNSEZİ onu kritik hastaya ayırıyor.');await wait(5200);
 cap('ÖNSEZİ: hemşirenin yerine değil, yanında.','AI-TECH-427-2');await wait(4000);
 $('#cap').classList.remove('on');$('#playBtn').disabled=false;playing=false}
$('#playBtn').addEventListener('click',scenario);

fill();qreset();runSim();
const h=location.hash.slice(1);if(['tri','que','sim'].includes(h))show(h);
if(h==='play')setTimeout(scenario,600);
}
