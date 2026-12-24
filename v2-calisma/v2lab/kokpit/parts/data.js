/* SAHTE VERİ. Alan adları gerçek kayıtlarla aynı: exams, log, plan, defter, meta/config */
const TODAY="2026-12-24",YKS="2027-06-19";
const DB=(()=>{
  let s=20261224;const R=()=>(s=(s*16807)%2147483647)/2147483647,ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const wpk=o=>{const k=Object.keys(o);let t=0;for(const x of k)t+=o[x];let r=R()*t;for(const x of k)if((r-=o[x])<0)return x;return k[0]};
  const pk=a=>a[ri(0,a.length-1)];
  const T={TYT:{
    "Türkçe":{"Paragraf Ulaşılamaz":5,"Yazım Kuralları":4,"Paragraf Ana Düşünce":3,"Noktalama":3,"Cümlede Anlam":1},
    "Tarih":{"Osmanlı Kültür":2,"İlk Türk Devletleri":1},"Coğrafya":{"İklim":2,"Harita Bilgisi":1},"Felsefe":{"Bilgi Felsefesi":1},"Din Kültürü":{"İnanç":1},
    "Matematik":{"Sayı Problemleri":6,"Hız Problemleri":5,"Temel Kavramlar":3,"Yüzde Problemleri":2,"Olasılık":2,"Yaş Problemleri":1,"Fonksiyonlar":1},
    "Geometri":{"Üçgende Benzerlik":6,"Çember":3,"Çokgenler":2},"Fizik":{"Optik":5,"Elektrik":2,"Kuvvet ve Hareket":2},
    "Kimya":{"Mol Kavramı":4,"Karışımlar":2,"Asitler ve Bazlar":1},"Biyoloji":{"Kalıtım":3,"Hücre":1,"Ekosistem":1}},
  AYT:{"Matematik":{"Trigonometri":6,"İntegral":4,"Türev":3,"Logaritma":2,"Limit":1},"Geometri":{"Çemberin Analitiği":3,"Katı Cisimler":2},
    "Fizik":{"Çembersel Hareket":5,"Manyetizma":3,"Atışlar":2},"Kimya":{"Organik Kimya":6,"Kimyasal Denge":2},"Biyoloji":{"Sistemler":3,"Fotosentez":1}}};
  const P={TYT:[["Türkçe",40],["Tarih",5],["Coğrafya",5],["Felsefe",5],["Din Kültürü",5],["Matematik",30],["Geometri",10],["Fizik",7],["Kimya",7],["Biyoloji",6]],
    AYT:[["Matematik",30],["Geometri",10],["Fizik",14],["Kimya",13],["Biyoloji",13]]};
  const won=new Set(["Yaş Problemleri","Yazım Kuralları","Hücre","Elektrik","Temel Kavramlar","Çokgenler"]);
  const exams=[];
  function exam(id,base,parts,rate){
    const topics=T[base.kind==="AYT"?"AYT":"TYT"],mistakes=[];
    const scores=parts.map(([ders,soru])=>{
      const loss=Math.max(0,Math.min(soru,Math.round(soru*rate*(.65+R()*.7))));
      const y=Math.round(loss*(.35+R()*.3)),b=loss-y,nos=new Set();
      for(let i=0;i<loss;i++){
        const grup=wpk(topics[ders]);let n;do n=ri(1,soru);while(nos.has(n));nos.add(n);
        const m={ders,grup,konu:grup,tip:"Konu / Soru Tipi",durum:i<y?"Yanlış":"Boş",adet:1,calisma:"Tekrar / Çalışma Bekliyor",soruNo:n};
        if(base.kind!=="BRANS"&&R()<.8)m.img="f"+id+n;
        if(R()<(base.date>="2026-12-19"?.55:.92))m.hk=i<y?wpk({K:2,Y:4,"İ":3,O:3}):wpk({K:4,Y:3,Z:4});
        if(base.date>="2026-12-01"&&R()<(won.has(grup)?.97:.2))m.testler=[{date:"2026-12-"+ri(19,23),d:ri(8,11),y:ri(0,2),b:ri(0,1)}];
        mistakes.push(m)}
      return{ders,soru,d:soru-loss,y,b}});
    exams.push({id,...base,scores,mistakes,updatedAt:"2026-12-20T10:00:00Z"})}
  [["Alfa","2026-10-18",.33],["Beta","2026-11-01",.29],["Gama","2026-11-15",.31],["Zeta","2026-11-29",.24],["Delta","2026-12-13",.255],["Epsilon","2026-12-20",.2]]
    .forEach(([name,date,r])=>exam("tyt-"+name.toLowerCase(),{kind:"TYT",series:"",publisher:"Örnek Yayın",name,date,note:""},P.TYT,r));
  [["Alfa","2026-11-08",.56],["Beta","2026-11-28",.5],["Gama","2026-12-19",.43]]
    .forEach(([name,date,r])=>exam("ayt-"+name.toLowerCase(),{kind:"AYT",series:"",publisher:"Örnek Yayın",name,date,note:""},P.AYT,r));
  const series=[["mat","Matematik",[["Matematik",30],["Geometri",10]]],["bio","Biyoloji",[["Biyoloji",12]]],["kim","Kimya",[["Kimya",12]]],["fiz","Fizik",[["Fizik",12]]]]
    .map(([id,label,p])=>({id,label,publisher:"Örnek Yayın",soru:p.reduce((a,x)=>a+x[1],0),parts:p.map(([ders,soru])=>({ders,soru})),fillGaps:id!=="mat"}));
  series.forEach((z,zi)=>{for(let n=1;n<=12;n++){const d=new Date(Date.UTC(2026,9,20+n*5+zi));
    exam(`br-${z.id}-${String(n).padStart(2,"0")}`,{kind:"BRANS",series:z.id,publisher:z.publisher,name:n+". Deneme",no:n,date:n<3?"":d.toISOString().slice(0,10),note:""},z.parts.map(p=>[p.ders,p.soru]),(zi===3?.34:.26)-n*.009)}});
  const log=[];
  for(let t=Date.UTC(2026,9,17),i=0;t<=Date.UTC(2026,11,23);t+=864e5,i++){
    const date=new Date(t).toISOString().slice(0,10),wd=new Date(t).getUTCDay();
    if(R()<.05){log.push({date,lines:["Offday"],items:[],min:0,off:true,note:"Offday",soruCalc:0,dkCalc:0});continue}
    const f=(wd===0?.65:1)*(.75+i/200),it=[];
    const q=(x,d,a,b,o={})=>it.push({raw:"",tur:"soru",s:x,d,soru:Math.round(ri(a,b)*f),dk:0,sure:0,brans:0,sonuc:"",...o});
    q("TYT","Paragraf",18,28,{sure:ri(22,34),sonuc:ri(1,4)+"Y"});q("TYT","Matematik",25,60);
    if(R()<.8)q("","Geometri",15,45,{dk:R()<.3?20:0});if(R()<.7)q("AYT","Fizik",10,35);if(R()<.55)q("AYT","Kimya",10,30);if(R()<.5)q("AYT","Matematik",15,40);
    if(R()<.4)q("","Tarih",10,20);
    if(R()<.6)it.push({raw:"",tur:"branş",s:"TYT",d:pk(["Biyoloji","Kimya"]),soru:0,dk:0,sure:0,brans:ri(1,3),sonuc:ri(1,4)+"Y"});
    const min=Math.round((ri(330,520)*f)/10)*10;
    log.push({date,lines:[],items:it,min,off:false,note:"",soruCalc:it.reduce((a,x)=>a+x.soru,0),dkCalc:it.reduce((a,x)=>a+x.dk,0),enerji:ri(2,5)})}
  const plan=[{date:TODAY,blocks:[["Geometri","(1 sa)",1],["Branş (2 Bio + 1 Kim)","(45 dk)"],["AYT Matematik","(1.5 sa)"],["TYT Fizik","(50 dk)"],["Türkçe / Paragraf","(30 dk)"]].map(([ders,is,done],i)=>({id:"bl"+i,ders,is,done:!!done})),ifthen:"Kahvaltıdan sonra önce geometri kitabını açarım"}];
  const D=[["Geometri","Üçgende Benzerlik","TYT",1,"2026-12-23","Y"],["Fizik","Optik","TYT",0,"2026-12-24","K"],["Matematik","Trigonometri","AYT",2,"2026-12-24","Y"],["Matematik","Hız Problemleri","TYT",0,"2026-12-24","O"],
    ["Geometri","Çember","TYT",1,"2026-12-25","İ"],["Kimya","Organik Kimya","AYT",1,"2026-12-26","K"],["Matematik","Türev","AYT",2,"2026-12-26","İ"],["Fizik","Çembersel Hareket","AYT",1,"2026-12-26","Y"],["Kimya","Mol Kavramı","TYT",2,"2026-12-29","İ"],
    ["Matematik","İntegral","AYT",2,"2026-12-30","Y"],["Biyoloji","Kalıtım","TYT",3,"2027-01-03","O"],["Matematik","Yüzde Problemleri","TYT",3,"2027-01-07","İ"],["Matematik","Sayı Problemleri","TYT",3,"2027-01-09","Y"]];
  const defter=D.map(([ders,konu,sinav,box,next,hk],i)=>({id:"df"+i,img:"d"+i,soruNo:String(7+i*3%31),sinav,ders,unite:"",konu,sinif:"",grup:konu,durum:i%3===1?"Boş":"Yanlış",kaynak:sinav+(i%2?" Delta":" Zeta"),not:"",hk,created:"2026-12-12",box,next,reviews:[],done:false}));
  for(let i=0;i<6;i++)defter.push({id:"dz"+i,img:"",soruNo:"",sinav:"TYT",ders:"Matematik",konu:"Temel Kavramlar",grup:"Temel Kavramlar",durum:"Yanlış",kaynak:"TYT Alfa",box:4,next:null,reviews:[],done:true});
  const ST={"Yaş Problemleri":"Biliyorum","Hücre":"Biliyorum","Yazım Kuralları":"Biliyorum","Sayı Problemleri":"Eksik var","Hız Problemleri":"Eksik var","Üçgende Benzerlik":"Çalışıyorum","Optik":"Çalışıyorum","Trigonometri":"Çalışıyorum","Olasılık":"Bilmiyorum","İntegral":"Bilmiyorum","Organik Kimya":"Çalışıyorum","Paragraf Ulaşılamaz":"Eksik var","Temel Kavramlar":"Biliyorum","Mol Kavramı":"Eksik var","Kalıtım":"Eksik var","Osmanlı Kültür":"Çalışmıyorum","Türev":"Eksik var","Çembersel Hareket":"Eksik var"};
  const topics={};for(const sc in T)for(const d in T[sc])for(const g in T[sc][d])if(ST[g])topics[`${sc}|${d}|${g}`]={s:ST[g],n:"",u:"2026-12-10"};
  return{exams,log,plan,defter,config:{series,topics,fetihStart:"2026-12-01"}}
})();

/* Örnek soru kâğıtları (uydurma) */
const SORU={
 "Üçgende Benzerlik":["ABC üçgeninde DE ile BC paraleldir.<br>|AD| = 4 cm, |DB| = 6 cm, |DE| = 6 cm<br><b>Buna göre |BC| kaç cm'dir?</b>",["9","12","15","18","20"],'<svg viewBox="0 0 260 170"><path d="M120 14 20 150h220zM80 68h88" /><text x="114" y="10">A</text><text x="4" y="164">B</text><text x="243" y="164">C</text><text x="60" y="70">D</text><text x="176" y="70">E</text><text x="82" y="42">4</text><text x="30" y="112">6</text><text x="118" y="62">6</text></svg>'],
 "Çember":["O merkezli çemberin yarıçapı 5 cm'dir. AB kirişi merkeze 3 cm uzaktadır.<br><b>Buna göre |AB| kaç cm'dir?</b>",["6","7","8","9","10"],'<svg viewBox="0 0 260 170"><circle cx="130" cy="86" r="70"/><path d="M74 128h112M130 86v42M130 86l56 42"/><text x="118" y="80">O</text><text x="58" y="140">A</text><text x="190" y="140">B</text><text x="116" y="112">3</text><text x="162" y="104">5</text></svg>'],
 "Optik":["Odak uzaklığı f olan çukur aynanın önüne, aynadan 3f uzağa bir cisim konuluyor.<br><b>Görüntü aynadan kaç f uzaktadır?</b>",["0,5","1","1,5","2","3"],'<svg viewBox="0 0 260 130"><path d="M10 66h236M226 12q26 54 0 108M60 66V30m-5 8 5-9 5 9"/><circle cx="164" cy="66" r="2.5"/><circle cx="86" cy="66" r="2.5"/><text x="160" y="86">F</text><text x="80" y="86">M</text></svg>'],
 "Trigonometri":["<i>x</i> dar açı olmak üzere,<br>sin <i>x</i> + cos <i>x</i> = 6/5<br><b>olduğuna göre sin 2<i>x</i> kaçtır?</b>",["9/25","11/25","12/25","3/5","24/25"]],
 "Hız Problemleri":["Bir araç A'dan B'ye saatte 60 km, B'den A'ya saatte 90 km hızla gidiyor. Gidiş dönüş toplam 5 saat sürüyor.<br><b>Buna göre A ile B arası kaç km'dir?</b>",["150","160","180","200","225"]],
 "Sayı Problemleri":["Ardışık üç çift sayının toplamı 78'dir.<br><b>Buna göre en büyük sayı kaçtır?</b>",["24","26","28","30","32"]],
 "Türev":["f(<i>x</i>) = <i>x</i>³ − 3<i>x</i>² + 5<br><b>fonksiyonunun yerel minimum değeri kaçtır?</b>",["−1","0","1","3","5"]],
 "İntegral":["∫₀² (3<i>x</i>² − 2<i>x</i>) d<i>x</i><br><b>integralinin değeri kaçtır?</b>",["2","4","6","8","12"]],
 "Mol Kavramı":["<b>0,5 mol CO₂ gazı kaç gramdır?</b><br>(C: 12 g/mol, O: 16 g/mol)",["11","22","28","32","44"]],
 "Organik Kimya":["<b>Aşağıdaki bileşiklerden hangisi alkindir?</b>",["C₂H₆","C₂H₄","C₂H₂","C₃H₈","C₃H₆"]],
 "Çembersel Hareket":["Yarıçapı 2 m olan çemberde bir cisim 4 m/s sabit süratle dönüyor.<br><b>Merkezcil ivmesi kaç m/s² olur?</b>",["2","4","6","8","16"]],
 "Kalıtım":["Aa × Aa çaprazlaması yapılıyor.<br><b>Baskın fenotipli birey oluşma olasılığı kaçtır?</b>",["1/4","1/3","1/2","2/3","3/4"]],
 "Yüzde Problemleri":["Bir ürüne önce %20 zam, sonra %10 indirim yapılıyor.<br><b>Son fiyat ilk fiyattan yüzde kaç fazladır?</b>",["6","8","10","12","15"]],
 "Yazım Kuralları":["<b>Aşağıdaki cümlelerin hangisinde yazım yanlışı vardır?</b>",["Toplantı saat 10.00'da başlayacak.","Bu konuyu birde ona soralım.","Kitabı ona da verdim.","Herkes erkenden geldi.","Yarın akşam arayacağım."]],
 "Osmanlı Kültür":["<b>Osmanlı'da ilk kâğıt para (kaime) hangi padişah döneminde bastırılmıştır?</b>",["III. Selim","II. Mahmut","Abdülmecid","Abdülaziz","II. Abdülhamid"]],
 _T:["Bir kitabı ikinci kez okumak, aynı yoldan geri dönmek değildir. Yol aynıdır ama yürüyen değişmiştir. İlk seferde görülmeyen ayrıntı, ikincide kendini gösterir.<br><b>Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?</b>",["Kitaplar zamanla eskir.","Okur değiştikçe okuma da değişir.","Ayrıntılar gereksizdir.","Her kitap bir kez okunmalıdır.","Yol, kitaptan daha öğreticidir."]],
 _S:["A = 2³ · 3² sayısı veriliyor.<br><b>A sayısının kaç tane pozitif tam böleni vardır?</b>",["6","8","10","12","15"]],
 _F:["Sürtünmesiz yatay yüzeyde duran 2 kg kütleli cisme 10 N büyüklüğünde yatay kuvvet uygulanıyor.<br><b>Cismin ivmesi kaç m/s² olur?</b>",["2","4","5","8","10"]]};
