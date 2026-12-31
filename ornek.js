// Örnek veri: hepsi uydurma. "Örnek veriyle dene" ve testler kullanır, hiçbir yere kaydedilmez.
window.soloOrnek=()=>{
  const g=n=>{const d=new Date();d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
  const docs=[],D=(coll,id,data)=>docs.push({coll,id,data});
  const TYT=[["Türkçe",40],["Tarih",5],["Coğrafya",5],["Felsefe",5],["Din Kültürü",5],["Matematik",30],["Geometri",10],["Fizik",7],["Kimya",7],["Biyoloji",6]],AYT=[["Matematik",30],["Geometri",10],["Fizik",14],["Kimya",13],["Biyoloji",13]];
  const puan=(L,M)=>L.map(([ders,soru])=>{const y=M.filter(m=>m.ders===ders&&m.durum==="Yanlış").length,b=M.filter(m=>m.ders===ders&&m.durum==="Boş").length;return{ders,soru,d:soru-y-b,y,b}});
  let n=0;
  const M=(ders,grup,konu,hk,durum="Yanlış",tip="Konu / Soru Tipi")=>{n++;return{ders,grup,konu,tip,durum,adet:1,calisma:"Tekrar / Çalışma Bekliyor",soruNo:String(3+n*2%28),...(hk?{hk}:{})}};
  const E=(id,kind,name,gun,L,m,x={})=>D("exams",id,{id,kind,series:"",publisher:"Örnek Yayın",name,date:g(gun),note:"",scores:puan(L,m),mistakes:m,...x});
  E("tyt-ornek-1","TYT","Örnek 1",-20,TYT,[M("Matematik","Problemler: Hız","Hız problemi, karşılaşma","Y"),M("Matematik","Olasılık","Bağımsız olaylar","K"),M("Geometri","Üçgende Benzerlik","Temel benzerlik","K"),M("Türkçe","Paragraf","Paragraf Ulaşılamaz","O"),M("Fizik","Optik","Kırılma","K","Boş")]);
  E("tyt-ornek-2","TYT","Örnek 2",-6,TYT,[M("Matematik","Problemler: Hız","Hız problemi, yakalama","İ"),M("Geometri","Üçgende Benzerlik","Kelebek benzerliği","Y"),M("Biyoloji","Kalıtım","Soyağacı","Y"),M("Kimya","Asitler ve Bazlar","Nötrleşme","İ")]);
  E("ayt-ornek-1","AYT","Örnek 1",-10,AYT,[M("Matematik","Trigonometri","Toplam fark formülleri","K","Boş","BİLİNMEYEN KONU"),M("Fizik","Çembersel Hareket","Virajda dönme","Y"),M("Kimya","Organik Kimya","Alkin tepkimeleri","K")]);
  for(let i=1;i<4;i++)E(`br-biyo-0${i}`,"BRANS",i+". Deneme",-15+i*3,[["Biyoloji",13]],i===2?[M("Biyoloji","Kalıtım","Kan grupları","İ")]:[],{series:"biyo",no:i});
  docs.find(d=>d.id==="tyt-ornek-1").data.mistakes[0].testler=[{date:g(-12),d:10,y:2,b:0}];
  D("tipler","t1",{id:"t1",sinav:"TYT",ders:"Matematik",tip:"Hız problemlerinde denklem kurma",hk:"Y",neden:"",ipucu:"Önce tablo çiz",ornekler:["tyt-ornek-1|0","tyt-ornek-2|0"],durum:"acik",created:g(-6)});
  D("defter","d1",{id:"d1",soruNo:"12",sinav:"TYT",ders:"Geometri",unite:"Üçgenler",konu:"Açıortay",sinif:"",grup:"Üçgende Açıortay",durum:"Yanlış",kaynak:"Soru bankası",not:"",hk:"Y",created:g(-3),box:1,next:g(0),reviews:[{date:g(-2),ok:true}],done:false});
  D("defter","d2",{id:"d2",soruNo:"4",sinav:"TYT",ders:"Matematik",unite:"Sayılar",konu:"Rasyonel sayılarda sıralama",sinif:"",grup:"Rasyonel Sayılar",durum:"Yanlış",kaynak:"Örnek 1",not:"",hk:"İ",created:g(-3),box:0,next:g(0),reviews:[],done:false,yazi:{metin:"\\frac{2}{3}, \\frac{3}{5} ve \\frac{5}{7} sayıları veriliyor.\n**Buna göre bu sayıların doğru sıralanışı aşağıdakilerden hangisidir?**",siklar:["\\frac{3}{5} < \\frac{2}{3} < \\frac{5}{7}","\\frac{2}{3} < \\frac{3}{5} < \\frac{5}{7}","\\frac{5}{7} < \\frac{2}{3} < \\frac{3}{5}","\\frac{3}{5} < \\frac{5}{7} < \\frac{2}{3}","\\frac{5}{7} < \\frac{3}{5} < \\frac{2}{3}"],dogru:"A"}});
  D("plan",g(0),{date:g(0),blocks:[["Geometri","Benzerlik, 20 soru",1],["AYT Matematik","Trigonometri",0],["TYT Fizik","Optik",0],["Türkçe / Paragraf","25 paragraf",0]].map(([ders,is,done],i)=>({id:"b"+i,ders,is,done:!!done})),ifthen:""});
  for(let i=1;i<9;i++)D("log",g(-i),{date:g(-i),lines:["45 Ayt Fizik","20 Paragraf (17dk 2Y)","6 Saat"],items:[{raw:"45 Ayt Fizik",tur:"soru",s:"AYT",d:"Fizik",soru:45,dk:0,sure:0,brans:0,sonuc:""},{raw:"20 Paragraf (17dk 2Y)",tur:"soru",s:"TYT",d:"Paragraf",soru:20,dk:0,sure:17,brans:0,sonuc:"2Y"}],min:360,soruTop:null,videoTop:null,off:false,note:"",soruCalc:65,dkCalc:0,enerji:2+i%4});
  D("meta","config",{skin:"apple",temaV:1,series:[{id:"biyo",label:"Biyoloji",publisher:"Örnek Yayın",soru:13,parts:[{ders:"Biyoloji",soru:13}],fillGaps:false}],topics:{"TYT|Matematik|Olasılık":{s:"Bilmiyorum",u:g(-3)},"TYT|Geometri|Üçgende Benzerlik":{s:"Çalışıyorum",n:"Kelebeğe geldim",u:g(-3)},"TYT|Biyoloji|Kalıtım":{s:"Biliyorum",u:g(-3)}},reminders:[{id:"h1",at:g(1)+"T18:00:00+03:00",text:"Deneme analizini bitir",done:false}],pending:[],fetihStart:g(-30)});
  return{docs};
};
/* Koçluk ekranının sahte sunucusu: kişiler uydurma, yalnız bellekte durur */
{const g=n=>{const d=new Date();d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const S=(L)=>L.map(([ders,soru,d,y])=>({ders,soru,d,y,b:soru-d-y}));
const D={koc:null,koclarim:[],gelen:[{no:1,koc:"Örnek Koç",tarih:g(1),veri:{blocks:[{ders:"Geometri",is:"Benzerlik, 30 soru (60 dk)"},{ders:"AYT Matematik",is:"Trigonometri, 25 soru (50 dk)"},{ders:"Türkçe / Paragraf",is:"25 soru (20 dk)"}],not:"Geometriyi ilk sıraya koydum."}}],
 ogrenciler:[{id:"o1",ad:"Örnek Öğrenci 1",at:g(-9),son:new Date(Date.now()-54e5).toISOString(),dk:1830,plan:{top:6,bitti:4},yollanan:[{tarih:g(0),durum:"kabul"},{tarih:g(1),durum:"bekliyor"}],denemeler:[{kind:"TYT",name:"Örnek 2",date:g(-6),scores:S([["Türkçe",40,34,4],["Matematik",30,24,3],["Fizik",7,6,1]])},{kind:"TYT",name:"Örnek 1",date:g(-20),scores:S([["Türkçe",40,31,5],["Matematik",30,22,4],["Fizik",7,5,1]])},{kind:"AYT",name:"Örnek 1",date:g(-10),scores:S([["Matematik",30,21,4],["Fizik",14,9,2]])}]},
 {id:"o2",ad:"Örnek Öğrenci 2",at:g(-3),son:new Date(Date.now()-2.2e8).toISOString(),dk:340,plan:null,yollanan:[],denemeler:[{kind:"TYT",name:"Örnek 1",date:g(-4),scores:S([["Türkçe",40,28,8],["Matematik",30,12,6]])}]}]};
let O=[...D.ogrenciler];D.ogrenciler=[];
window.soloOrnekKoc=async(ne,a)=>{const h=t=>{throw new Error(t)};
 if(ne==="durum")return JSON.parse(JSON.stringify(D));if(ne==="ol"){D.koc={ad:a.p_ad,kod:D.koc?.kod||"KRPS2345"};if(!D.ogrenciler.length)D.ogrenciler=[...O]}
 else if(ne==="kod_yenile")D.koc.kod="YENY6789";else if(ne==="birak"){D.koc=null;D.ogrenciler=[]}
 else if(ne==="bul"){if(a.p_kod!=="ABCD2345")h("Bu kodla koç bulunamadı. Denemek için ABCD 2345 yaz.");return"Örnek Koç"}
 else if(ne==="katil")D.koclarim=[{id:"k1",ad:"Örnek Koç",at:new Date().toISOString()}];else if(ne==="ayril"){D.koclarim=[];D.gelen=[]}
 else if(ne==="cikar")D.ogrenciler=D.ogrenciler.filter(o=>o.id!==a.p_ogrenci);else if(ne==="yanit")D.gelen=D.gelen.filter(p=>p.no!==a.p_no);
 else if(ne==="veri")return window.soloOrnek().docs.filter(d=>a.p_ogrenci==="o1"||d.id==="tyt-ornek-1"||d.coll==="log");
 else if(ne==="yolla"){const o=D.ogrenciler.find(x=>x.id===a.p_ogrenci);o.yollanan=[...o.yollanan.filter(y=>!(y.tarih===a.p_tarih&&y.durum==="bekliyor")),{tarih:a.p_tarih,durum:"bekliyor"}].sort((x,y)=>x.tarih<y.tarih?-1:1)}
 return null}}
