// urun.md §2 formüllerinin doğrulaması. Sahte veriyle çalışır; uygulama dosyası değildir.
import {createRequire} from "module";const require=createRequire(import.meta.url);
const {docs}=require("../harness/data.js")("/home/user/corpus-");
const by=c=>docs.filter(d=>d.coll===c).map(d=>({...d.data,id:d.id}));
export const SABIT={yariOmur:45,tarihsizYas:90,puan:{TYT:1,AYT:2.2},
 durum:{"Biliyorum":[.6,1.5],"Eksik var":[.7,3],"Çalışıyorum":[.8,4],"Bilmiyorum":[.5,8],"":[.6,2]},
 hk:{K:1,Y:1,"İ":.5,O:.3,Z:.3}};
const Q={TYT:{"Türkçe":40,"Tarih":5,"Coğrafya":5,"Felsefe":5,"Din Kültürü":5,"Matematik":30,"Geometri":10,"Fizik":7,"Kimya":7,"Biyoloji":6},AYT:{"Matematik":30,"Geometri":10,"Fizik":14,"Kimya":13,"Biyoloji":13}};
const gun=(a,b)=>Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/864e5);
export function motor({exams,defter=[],cfg,log=[],seans=[]},T){
  const K=new Map(),W={};const ser=id=>(cfg.series||[]).find(s=>s.id===id);
  const get=(sc,d,g)=>{const k=`${sc}|${d}|${g}`;if(!K.has(k))K.set(k,{k,sc,ders:d,grup:g,L:0,H:0,adet:0,den:new Set(),son:"",tip:{},bil:0,bekle:0});return K.get(k)};
  for(const e of exams){if(e.date&&e.date>T)continue;const sc=e.kind==="AYT"?"AYT":"TYT";const yas=e.date?gun(e.date,T):SABIT.tarihsizYas;const w=2**(-yas/SABIT.yariOmur);
    const eks=e.mistakes.reduce((a,m)=>a+(+m.adet||0),0),yb=e.scores.reduce((a,s)=>a+ +s.y+ +s.b,0);if(yb&&eks<yb/2)continue; // konu listesi girilmemiş
    const dersler=new Set([...e.scores.map(s=>s.ders),...e.mistakes.map(m=>m.ders),...(ser(e.series)?.mistakeDers||[])]);
    for(const d of dersler){const q=+e.scores.find(s=>s.ders===d)?.soru||Q[sc][d]||0;(W[sc+"|"+d]??={w:0}).w+=w*q}
    for(const m of e.mistakes){const t=get(sc,m.ders,m.grup),a=+m.adet||1,c=a*(m.durum==="Yanlış"?1.25:1);t.L+=w*c;t.adet+=a;t.den.add(e.id);
      const x=(m.testler||[]);let kal=1;if(x.length){const v=x.filter(z=>z.d!=null);const s=v.length?v.reduce((p,z)=>p+Math.max(0,((+z.d||0)-(+z.y||0)/4)/((+z.d||0)+(+z.y||0)+(+z.b||0)||1)),0)/v.length:.6;kal=1-Math.min(1,x.length/a)*.8*s}else if(m.calisma&&m.calisma!=="Tekrar / Çalışma Bekliyor")kal=.5;
      const h=m.hk?SABIT.hk[m.hk]:m.tip==="DİKKAT HATASI"?.5:1;t.H+=w*c*kal*h;if(m.hk)t.tip[m.hk]=(t.tip[m.hk]||0)+a;if(m.tip==="BİLİNMEYEN KONU")t.bil+=a;if(x.length)x.forEach(z=>{if(z.date>t.son)t.son=z.date})}}
  defter.forEach(q=>(q.reviews||[]).forEach(r=>{const t=K.get(`${q.sinav}|${q.ders}|${q.grup}`);if(t&&r.date>t.son)t.son=r.date}));
  seans.forEach(s=>{const t=K.get(s.konu);if(t&&s.date>t.son)t.son=s.date});
  const out=[];for(const t of K.values()){const q=Q[t.sc][t.ders]||30,w=W[t.sc+"|"+t.ders].w;
    t.P=t.L/w*q;t.Ph=t.H/(w+q)*q;t.st=cfg.topics?.[t.k]?.s||(t.bil>t.adet/2?"Bilmiyorum":"");if(t.st==="Çalışmıyorum")continue;
    const[r,h]=SABIT.durum[t.st];const dl=t.son?gun(t.son,T):null;t.a=dl==null?1.1:dl<2?.2:dl<7?.7:dl<21?1:1.15;
    t.kazanc=t.Ph*r;t.puan=t.kazanc*SABIT.puan[t.sc]/h*t.a;out.push(t)}
  return out.sort((a,b)=>b.puan-a.puan)}
const D={exams:by("exams"),defter:by("defter"),log:by("log"),cfg:by("meta").find(x=>x.id==="config")};
const R=motor(D,"2026-12-24");
console.log("konu | durum | deneme başına kayıp | kazanç | puan");
R.slice(0,14).forEach(t=>console.log(t.k,"|",t.st||"—","|",t.P.toFixed(2),"|",t.kazanc.toFixed(2),"|",t.puan.toFixed(3),"| son",t.son||"hiç"));
// tutarlılık: konu kayıpları toplamı = ağırlıklı ortalama (soru − net)
for(const sc of["TYT","AYT"])for(const d of Object.keys(Q[sc])){const p=R.filter(t=>t.sc===sc&&t.ders===d).reduce((a,t)=>a+t.P,0);let a=0,b=0;D.exams.filter(e=>(e.kind==="AYT")===(sc==="AYT")).forEach(e=>{const s=e.scores.find(x=>x.ders===d);if(!s)return;const w=2**(-(e.date?gun(e.date,"2026-12-24"):90)/45);a+=w*(s.soru-(s.d-s.y/4));b+=w*s.soru});const q=a/b*Q[sc][d];if(Math.abs(p-q)>1e-6)console.log("FARK",sc,d,p,q)}
console.log("tutarlılık kontrolü bitti");
const net=e=>e.scores.reduce((a,s)=>a+s.d-s.y/4,0);
export function gidis(L){L=L.filter(e=>e.date).sort((a,b)=>a.date.localeCompare(b.date)).slice(-6);const n=L.map(net),k=n.length;if(!k)return null;const w=[.5,.3,.2],s3=n.slice(-3).reverse();const sev=s3.reduce((a,v,i)=>a+v*w[i],0)/w.slice(0,s3.length).reduce((a,b)=>a+b,0);
 let eg=null,sap=null;const span=gun(L[0].date,L.at(-1).date);if(k>=4&&span>=21){const x=L.map(e=>gun(L[0].date,e.date)/7),E=[];for(let i=0;i<k;i++)for(let j=i+1;j<k;j++)if(x[j]>x[i])E.push((n[j]-n[i])/(x[j]-x[i]));E.sort((a,b)=>a-b);const med=v=>v.length%2?v[v.length>>1]:(v[v.length/2-1]+v[v.length/2])/2;eg=med(E);const r=n.map((v,i)=>v-eg*x[i]).sort((a,b)=>a-b),m=med(r);sap=Math.max(2,1.48*med(n.map((v,i)=>Math.abs(v-eg*x[i]-m)).sort((a,b)=>a-b)))}
 return{n,sev,eg,sap}}
for(const k of["TYT","AYT"])console.log(k,JSON.stringify(gidis(D.exams.filter(e=>e.kind===k))));
// üç öneri yuvası
export function yuvalar(R){const A=R.filter(t=>["Biliyorum","Eksik var",""].includes(t.st)),B=R.filter(t=>["Bilmiyorum","Çalışıyorum"].includes(t.st));
 const b=B[0]||null;let a=A.find(t=>!b||t.ders!==b.ders)||A[0]||null;if(a&&b&&a.sc===b.sc){const o=A.find(t=>t.sc!==a.sc&&t.ders!==b.ders);if(o&&o.kazanc>=.15)a=o}return{test:a,konu:b}}
const Y=yuvalar(R);console.log("Test:",Y.test?.k,"Konu:",Y.konu?.k);
// hedefe yol
for(const[sc,h]of[["TYT",95],["AYT",50]]){const g=gidis(D.exams.filter(e=>e.kind===sc)),f=h-g.sev;const L=R.filter(t=>t.sc===sc).sort((a,b)=>b.kazanc-a.kazanc);let s=0,n=0;while(s<f&&n<L.length)s+=L[n++].kazanc;console.log(sc,"seviye",g.sev.toFixed(2),"fark",f.toFixed(2),"konu",n,"toplam",s.toFixed(2),s>=f?"yeter":"yetmez","haftalık",(f/(gun("2026-12-24","2027-06-19")/7)).toFixed(2))}
// yıl çözümü: yılı yazılmamış başlık
const yil=(ay,g,T)=>{let y=+T.slice(0,4);const f=`${y}-${String(ay).padStart(2,"0")}-${String(g).padStart(2,"0")}`;return gun(T,f)>1?y-1:y};
console.log("yıl",yil(12,28,"2027-01-02"),yil(1,2,"2027-01-02"),yil(12,24,"2026-12-24"),yil(12,25,"2026-12-24"),yil(1,1,"2026-12-31"),"gün sayısı",gun("2026-12-24","2027-06-19"));
