/* ---------- sahte veri: alan adları eski uygulamayla aynı ---------- */
const BUGUN="2026-12-24",SINAV="2027-06-19";
const ekle=(ds,n)=>{const d=new Date(ds+"T12:00:00");d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const KONU={TYT:{
"Türkçe":["Paragraf","Sözcükte Anlam","Cümlede Anlam","Yazım Kuralları","Noktalama","Ses Bilgisi","Sözcük Türleri","Cümlenin Ögeleri","Anlatım Bozukluğu"],
"Tarih":["İlk Türk Devletleri","Osmanlı Kültürü","Millî Mücadele"],"Coğrafya":["Harita Bilgisi","İklim","Nüfus"],"Felsefe":["Bilgi Felsefesi","Ahlak Felsefesi"],"Din Kültürü":["İnanç","İbadet"],
"Matematik":["Sayı Problemleri","Hız Problemleri","Yüzde Problemleri","Yaş Problemleri","Fonksiyonlar","Olasılık","Bölünebilme","Üslü Sayılar","Mutlak Değer","Oran Orantı","Kümeler"],
"Geometri":["Üçgende Benzerlik","Üçgende Alan","Çokgenler","Çember","Katı Cisimler"],"Fizik":["Optik","Kuvvet ve Hareket","Basınç","Elektrik","Isı ve Sıcaklık"],"Kimya":["Mol Kavramı","Asitler ve Bazlar","Karışımlar","Atom ve Periyodik Sistem"],"Biyoloji":["Hücre","Kalıtım","Ekosistem","Canlıların Sınıflandırılması"]},
AYT:{"Matematik":["Trigonometri","Logaritma","Türev","İntegral","Limit","Diziler","Polinomlar"],"Geometri":["Çemberin Analitiği","Dönüşümler","Çember"],"Fizik":["Çembersel Hareket","Manyetizma","Atışlar","Tork ve Denge","Modern Fizik"],"Kimya":["Organik Kimya","Kimyasal Denge","Gazlar","Elektrokimya"],"Biyoloji":["Sistemler","Genden Proteine","Fotosentez","Bitki Biyolojisi"]}};
const SORU={TYT:{"Türkçe":40,"Tarih":5,"Coğrafya":5,"Felsefe":5,"Din Kültürü":5,"Matematik":30,"Geometri":10,"Fizik":7,"Kimya":7,"Biyoloji":6},AYT:{"Matematik":30,"Geometri":10,"Fizik":14,"Kimya":13,"Biyoloji":13}};
const HK=[["K","Bilmiyordum"],["Y","Yanlış yöntem"],["İ","İşlem hatası"],["O","Yanlış okuma"],["Z","Süre yetmedi"]];
const ST=["Bilmiyorum","Çalışıyorum","Eksik var","Biliyorum","Çalışmıyorum"];
const DB=(()=>{let s=20261;const R=()=>(s=s*16807%2147483647)/2147483647,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pk=a=>a[ri(0,a.length-1)];
 const exams=[];
 const ex=(id,kind,name,date,yb,o={})=>{const sc=kind==="AYT"?"AYT":"TYT",mistakes=[];const L=o.parts||SORU[sc];
  const scores=Object.keys(L).map((ders,i)=>{const soru=L[ders],[y,b]=yb[i];
   for(let n=0;n<y+b;n++){const T=KONU[sc][ders],grup=T[Math.floor(R()**1.7*T.length)],durum=n<y?"Yanlış":"Boş";
    const m={ders,grup,konu:grup,tip:"Konu Eksiği",durum,adet:1,calisma:"Tekrar / Çalışma Bekliyor",soruNo:ri(1,soru)};
    if(R()<.55)m.hk=pk(["K","Y","İ","O","Z"]);
    if(date>="2026-12-01"&&R()<(date<"2026-12-15"?.55:.2))m.testler=[{date:ekle(BUGUN,-ri(1,9)),d:ri(10,14),y:ri(0,3),b:ri(0,2)}];mistakes.push(m)}
   return{ders,soru,d:soru-y-b,y,b}});
  exams.push({id,kind,name,date,series:o.series||"",publisher:"Örnek Yayın",note:"",scores,mistakes})};
 ex("t1","TYT","Kuzey 1","2026-10-18",[[7,4],[1,2],[2,1],[1,1],[0,1],[5,6],[2,3],[2,2],[1,2],[2,1]]);
 ex("t2","TYT","Kuzey 2","2026-11-08",[[6,4],[2,1],[1,1],[1,0],[1,0],[4,6],[2,3],[1,2],[2,1],[1,1]]);
 ex("t3","TYT","Rota 1","2026-11-29",[[6,2],[1,1],[1,1],[0,1],[0,1],[4,5],[1,3],[1,2],[1,1],[1,1]]);
 ex("t4","TYT","Rota 2","2026-12-13",[[7,3],[1,1],[1,2],[1,0],[0,0],[5,4],[2,2],[1,1],[1,2],[1,0]]);
 ex("t5","TYT","Kuzey 3","2026-12-20",[[5,3],[1,1],[1,0],[0,1],[0,1],[3,4],[1,2],[1,1],[1,1],[0,1]]);
 ex("a1","AYT","Rota 1","2026-11-15",[[5,11],[2,4],[3,6],[3,5],[2,5]]);
 ex("a2","AYT","Rota 2","2026-12-19",[[5,7],[2,3],[3,4],[2,4],[2,3]]);
 const M={"Matematik":30,"Geometri":10},F={"Fizik":12},K={"Kimya":12},B={"Biyoloji":12};
 ex("b1","BRANS","Matematik 5","2026-12-04",[[3,4],[1,2]],{parts:M,series:"mat"});ex("b2","BRANS","Fizik 6","2026-12-08",[[2,2]],{parts:F,series:"fiz"});
 ex("b3","BRANS","Kimya 6","2026-12-10",[[2,1]],{parts:K,series:"kim"});ex("b4","BRANS","Matematik 6","2026-12-16",[[2,4],[2,1]],{parts:M,series:"mat"});ex("b5","BRANS","Biyoloji 7","2026-12-22",[[1,2]],{parts:B,series:"bio"});
 const topics={};for(const sc in KONU)for(const d in KONU[sc])KONU[sc][d].forEach(g=>{const r=R();if(r<.86)topics[sc+"|"+d+"|"+g]={s:r<.09?ST[0]:r<.34?ST[1]:r<.6?ST[2]:ST[3],u:"2026-12-10"}});
 topics["AYT|Matematik|İntegral"]={s:ST[0]};topics["AYT|Matematik|Türev"]={s:ST[1]};topics["AYT|Fizik|Modern Fizik"]={s:ST[4]};topics["TYT|Matematik|Sayı Problemleri"]={s:ST[2]};topics["TYT|Türkçe|Paragraf"]={s:ST[2]};topics["AYT|Matematik|Trigonometri"]={s:ST[1]};
 const log=[];const H=[["TYT","Matematik",[25,60]],["","Geometri",[20,45]],["AYT","Fizik",[15,35]],["TYT","Paragraf",[20,30]],["AYT","Matematik",[20,40]],["TYT","Kimya",[10,24]],["AYT","Biyoloji",[12,24]],["TYT","Fizik",[12,24]],["AYT","Kimya",[12,22]]];
 for(let d="2026-10-19";d<BUGUN;d=ekle(d,1)){const w=new Date(d+"T12:00:00").getDay();const n=w===0?3:ri(4,6),o=ri(0,8);const items=[];
  for(let i=0;i<n;i++){const[S,D,[a,b]]=H[(o+i)%9];const soru=ri(a,b),y=ri(1,5),b2=ri(0,2);items.push({raw:"",tur:"soru",s:S,d:D,soru,dk:Math.round(soru*(S==="AYT"?2:1.35)/5)*5+10,sure:0,brans:0,sonuc:y+"Y"+(b2?" "+b2+"B":"")})}
  log.push({date:d,lines:[],items,min:items.reduce((a,x)=>a+x.dk,0),soruTop:null,videoTop:null,off:false,note:"",soruCalc:items.reduce((a,x)=>a+x.soru,0),enerji:ri(2,5)})}
 log.push({date:BUGUN,lines:["34 Geo + 55dk (4Y 2B)"],items:[{raw:"34 Geo + 55dk (4Y 2B)",tur:"soru",s:"",d:"Geometri",soru:34,dk:55,sure:0,brans:0,sonuc:"4Y 2B"}],min:55,soruTop:null,videoTop:null,off:false,note:"",soruCalc:34});
 const pl=(date,L,done,ifthen="")=>({date,blocks:L.map(([ders,is],i)=>({id:"bl"+i,ders,is,done:i<done})),ifthen});
 const plan=[pl(BUGUN,[["Geometri","(1 sa)"],["AYT Matematik","(1.5 sa)"],["Branş (2 Bio + 1 Kim)","(45 dk)"],["TYT Fizik","(50 dk)"],["Türkçe / Paragraf","25 paragraf (30 dk)"]],1,"Kahvaltıdan sonra önce geometri kitabını açarım."),
  pl("2026-12-25",[["TYT Matematik","(1 sa)"],["AYT Kimya","(1 sa)"],["AYT Fizik","(1.5 sa)"],["Türkçe / Paragraf","(30 dk)"]],0),pl("2026-12-26",[["AYT Matematik","(2 sa)"],["TYT Kimya","(45 dk)"],["AYT Biyoloji","(1 sa)"]],0)];
 const D=[["Üçgende Benzerlik","TYT","Geometri",0,1,"Kuzey 3",18,"Y"],["Trigonometri","AYT","Matematik",1,0,"Rota 2",9,"K"],["Hız Problemleri","TYT","Matematik",2,0,"Rota 2",22,"İ"],["Optik","TYT","Fizik",3,-1,"Kuzey 3",4,"K"],
  ["Mol Kavramı","TYT","Kimya",1,1,"Rota 2",3,"Y"],["Türev","AYT","Matematik",0,1,"Rota 2",14,"K"],["Çember","TYT","Geometri",2,3,"Matematik 6",36,"Y"],["Tork ve Denge","AYT","Fizik",1,3,"Rota 2",6,"O"],["Yaş Problemleri","TYT","Matematik",3,5,"Rota 1",19,"İ"],["Kalıtım","TYT","Biyoloji",2,6,"Biyoloji 7",7,"K"]];
 const defter=D.map(([konu,sinav,ders,box,g,k,no,hk],i)=>({id:"df"+i,img:"q"+i,soruNo:String(no),sinav,ders,unite:"",konu,sinif:"",grup:konu,durum:"Yanlış",kaynak:(k.match(/\D+/)[0].trim().length>5&&!/Kuzey/.test(k)?"Branş ":sinav+" ")+k,not:"",hk,created:"2026-12-1"+i%10,box,next:ekle(BUGUN,i===0?0:g),reviews:[],done:false}));
 return{exams,log,plan,defter,config:{topics,fetihStart:"2026-12-01",pending:[{text:"Rota AYT 3",added:"2026-12-23"}]}}})();
