// Okulizyon karnesini okur: PDF dosyası ya da sayfadan kopyalanan metin. Her şey cihazda olur, dosya hiçbir yere gönderilmez.
(function(){
const temiz=t=>t.replace(/(^|\s)[A-Z](\d{4})\^(\d{4})_/g,"$1($2-$3)").replace(/(^|\s)[A-Z](?=[A-ZÇĞİÖŞÜ][^()]*\))/g,(m,b,i,s)=>{const a=s.slice(0,i);return(a.match(/\(/g)||[]).length>(a.match(/\)/g)||[]).length?m:b+"("}).replace(/\s+/g," ").trim();
// PDF parçalarını satırlara dizer. Yakın parçalar bitişik yazılır (harfler yazı tipi yüzünden bölünür).
function satirlar(items){const I=items.filter(i=>i.str.trim()).map(i=>({x:i.transform[4],y:i.transform[5],w:i.width,h:Math.abs(i.transform[3])||12,s:i.str})).sort((a,b)=>b.y-a.y),L=[];
  for(const i of I){const l=L.at(-1);if(l&&Math.abs(l.y-i.y)<=i.h*.35)l.p.push(i);else L.push({y:i.y,p:[i]})}
  L.forEach(l=>l.p.sort((a,b)=>a.x-b.x));
  // Soru satırı: numara, cevap harfleri, kazanım. Alt satıra taşan kazanım en yakın soruya bağlanır.
  const kaz=l=>{const p=l.p;if(!/^\d{1,3}$/.test(p[0].s.trim()))return-1;let j=p.findIndex(i=>/^[A-EX]$/.test(i.s.trim()));if(j<0)return-1;while(j<p.length&&/^([A-EX]|[-–—])$/.test(p[j].s.trim()))j++;return j};
  const S=L.map(l=>({l,j:kaz(l)})).filter(x=>x.j>0),kx=Math.min(...S.filter(x=>x.j<x.l.p.length).map(x=>x.l.p[x.j].x));
  const ek=new Map();
  if(S.length)for(const l of L.filter(l=>l.p[0].x>=kx-3&&!S.some(x=>x.l===l))){let e=S[0];for(const x of S)if(Math.abs(x.l.y-l.y)<Math.abs(e.l.y-l.y))e=x;if(Math.abs(e.l.y-l.y)<=l.p[0].h*3){if(!ek.has(e))ek.set(e,[]);ek.get(e).push(l);l.sil=1}}
  for(const[e,P]of ek){const k=e.l.p.splice(e.j);e.l.kaz=[...P,...(k.length?[{y:e.l.y,p:k}]:[])].sort((a,b)=>b.y-a.y)}
  const yaz=p=>{let t="",son=null;for(const i of p){if(son!=null)t+=i.x-son>i.h*3?"\t":i.x-son>i.h*.18||/\s$/.test(t)?" ":"";t+=i.s;son=i.x+i.w}return t};
  return L.filter(l=>!l.sil).map(l=>yaz(l.p)+(l.kaz?"\t"+l.kaz.map(k=>yaz(k.p)).join(" "):"")).join("\n")}
async function pdf(dosya){const P=await import(new URL("pdfoku.js",document.baseURI).href);P.GlobalWorkerOptions.workerSrc=new URL("pdfoku-isci.js",document.baseURI).href;
  const is=P.getDocument({data:new Uint8Array(await dosya.arrayBuffer()),isEvalSupported:false,disableFontFace:true}),d=await is.promise;let t="";
  try{for(let n=1;n<=Math.min(d.numPages,30);n++)t+=satirlar((await(await d.getPage(n)).getTextContent()).items)+"\n"}finally{is.destroy()}return t}
const DERS=[[/^t[üu]rk[çc]e/i,"Türkçe"],[/^tarih/i,"Tarih"],[/^co[ğg]rafya/i,"Coğrafya"],[/^felsefe.*se[çc]meli/i,"Seçmeli"],[/^felsefe/i,"Felsefe"],[/^din/i,"Din Kültürü"],[/^matematik/i,"Matematik"],[/^geometri/i,"Geometri"],[/^fizik/i,"Fizik"],[/^kimya/i,"Kimya"],[/^biyoloji/i,"Biyoloji"],[/edebiyat/i,"Edebiyat"]];
// AYT Tarih-2 ve Coğrafya-2 ayrı testtir, -1 ile karışmasın
const iki=(k,a)=>k==="AYT"&&/^(tarih|co[ğg]rafya).*(?:-\s*2|\bII\b|\s2)\s*$/i.test(a.trim());
const dersAdi=a=>DERS.find(d=>d[0].test(a.trim()))?.[1]||a.trim().replace(/-\d+$/,"");
// [ders, desen, konu grubu]: kazanımı uygulamadaki konu grubuna çevirir. Uymayan kazanım kendi adıyla kalır.
const GRUP={Türkçe:[[/paragraf|düşünce|metne sözcük/i,"Paragraf"],[/cümle(de|ler)|içerik ve özellik|iki cümle/i,"Cümlede Anlam"],[/sözcükte|söz öbek|deyim/i,"Sözcükte Anlam"],[/noktalama/i,"Noktalama İşaretleri"],[/yazım|yazılı|yazılan/i,"Yazım Kuralları"],[/fiilimsi/i,"Fiilimsiler"],[/öge/i,"Cümlenin Ögeleri"],[/ek(ler)?i? ve|yapım ek|çekim ek/i,"Ekler"],[/ses (bilgisi|olay)/i,"Ses Bilgisi"],[/anlatım bozuk/i,"Anlatım Bozukluğu"]],
Matematik:[[/hareket|hız/i,"Problemler: Hız"],[/yüzde|kar[- ]zarar/i,"Problemler: Yüzde"],[/yaş prob/i,"Problemler: Yaş"],[/işçi/i,"Problemler: İşçi"],[/karışım/i,"Problemler: Karışım"],[/grafik prob/i,"Problemler: Grafik"],[/kesir prob/i,"Problemler: Kesir"],[/sayı prob/i,"Problemler: Sayı"],[/olasılı/i,"Olasılık"],[/sayma|perm[üu]t|kombin/i,"Permütasyon-Kombinasyon"],[/binom/i,"Binom"],[/trigon/i,"Trigonometri"],[/logarit/i,"Logaritma"],[/türev/i,"Türev"],[/integral/i,"İntegral"],[/limit|süreklil/i,"Limit ve Süreklilik"],[/diziler?\b/i,"Diziler"],[/parabol/i,"Parabol"],[/polinom/i,"Polinomlar"],[/karmaşık/i,"Karmaşık Sayılar"],[/ikinci derece/i,"İkinci Dereceden Denklemler"],[/fonksiyon/i,"Fonksiyonlar"],[/mutlak/i,"Mutlak Değer"],[/oran/i,"Oran Orantı"],[/eğilim|yayılım|veri/i,"Veri ve İstatistik"],[/küme/i,"Kümeler"],[/önerme|mantık/i,"Mantık"],[/köklü/i,"Köklü Sayılar"],[/üslü/i,"Üslü Sayılar"],[/rasyonel|ondalık/i,"Rasyonel Sayılar"],[/bölün|ebob|ekok|asal/i,"Bölünebilme"],[/eşitsizlik/i,"Eşitsizlikler"],[/basamak/i,"Sayı Basamakları"],[/çarpan/i,"Çarpanlara Ayırma"],[/denklem/i,"Denklemler"],[/tek ve çift|dört işlem/i,"Temel Kavramlar"]],
Geometri:[[/benzer/i,"Üçgende Benzerlik"],[/öklit|pisagor|dik üçgen/i,"Dik Üçgen"],[/ikizkenar|eşkenar/i,"Özel Üçgenler"],[/üçgende alan/i,"Üçgende Alan"],[/açıortay/i,"Üçgende Açıortay"],[/kenarortay/i,"Üçgende Kenarortay"],[/üçgende açı/i,"Üçgende Açılar"],[/dikdörtgen|kare\b/i,"Kare ve Dikdörtgen"],[/paralelkenar|yamuk|deltoid/i,"Dörtgenler"],[/prizma|piramit|silindir|koni|küre/i,"Katı Cisimler"],[/çember|daire/i,"Çember ve Daire"],[/çokgen/i,"Çokgenler"],[/analitik|doğrunun/i,"Analitik Geometri"]],
Fizik:[[/ayna|mercek|kırılma|optik|gölge/i,"Optik"],[/hâl değişim|hal değişim|sıcaklı|ısı/i,"Isı ve Sıcaklık"],[/dalga/i,"Dalgalar"],[/nicelik/i,"Fizik Bilimine Giriş"],[/kaldırma/i,"Kaldırma Kuvveti"],[/basınç/i,"Basınç"],[/elektrik devre/i,"Elektrik"]],
Kimya:[[/ayırma|karışım/i,"Karışımlar"],[/asit|baz/i,"Asitler ve Bazlar"],[/etkileşim/i,"Kimyasal Türler Arası Etkileşimler"],[/periyodik/i,"Periyodik Sistem"],[/hesapla|mol/i,"Kimyasal Hesaplamalar"],[/organik/i,"Organik Kimya"]],
Biyoloji:[[/mitoz|mayoz|bölünme/i,"Hücre Bölünmeleri"],[/taşınma|hücre/i,"Hücre"],[/soyağac|kalıtım/i,"Kalıtım"],[/ekosistem|çevre/i,"Ekoloji"],[/protein|enzim|karbonhidrat|yağlar|nükleik/i,"Canlıların Temel Bileşenleri"]],
Edebiyat:[[/divan/i,"Divan Edebiyatı"],[/halk (edeb|şiir)|[âa]şık/i,"Halk Edebiyatı"],[/tanzimat/i,"Tanzimat Edebiyatı"],[/servet[- ]?i ?f[üu]n[ûu]n/i,"Servetifünun Edebiyatı"],[/fecr/i,"Fecriati Edebiyatı"],[/mill[îi] edebiyat/i,"Milli Edebiyat"],[/cumhuriyet/i,"Cumhuriyet Dönemi Edebiyatı"],[/söz sanat|edeb[îi] sanat/i,"Edebi Sanatlar"],[/akım/i,"Edebi Akımlar"],[/tiyatro/i,"Tiyatro"],[/roman|hik[âa]ye|öykü/i,"Hikâye ve Roman"],[/nazım|ölçü|uyak|kafiye|şiir/i,"Şiir Bilgisi"],[/makale|deneme|fıkra|söyleşi|öğretici/i,"Öğretici Metinler"]],
Coğrafya:[[/nüfus/i,"Nüfus"],[/afet/i,"Doğal Afetler"],[/bölge/i,"Bölgeler"],[/iklim/i,"İklim"],[/harita/i,"Harita Bilgisi"],[/kuvvet|yer şekil/i,"Yer Şekilleri"]]};
const duz=s=>s.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9]+/g,"");
function grup(ders,kaz,var_){const kk=kaz.toLocaleLowerCase("tr"),h=GRUP[ders]?.find(x=>x[0].test(kk))?.[1]||kaz;return var_.find(g=>duz(g)===duz(kaz))||var_.find(g=>duz(g)===duz(h))||h}
// metin -> {kind, ad, scores, mistakes, toplam:{d,y,b}, karne:{d,y,b}|null, uyari:[]}
function oku(metin,gruplar=()=>[],alan="say"){
  const t=metin.replace(/\u00a0/g," "),uyari=[];const kind=(t.match(/AYT/g)||[]).length>(t.match(/TYT/g)||[]).length?"AYT":"TYT";
  const bas=[...t.matchAll(/([^\n\t]{2,45}?)[ \t]Dersi\s+(?=Soru)/g)];if(!bas.length)return null;
  let D=[];
  bas.forEach((b,i)=>{const ha=b[1].replace(/^.*Testi\s+/,""),ders=dersAdi(ha)+(iki(kind,ha)?"-2":""),son=i+1<bas.length?bas[i+1].index:t.length;
    const g=t.slice(b.index+b[0].length,son).split(/\n[^\n]*\b[TA]YT [^\n]*Testi|\n\s*(?:Çıkış|Net\s|GENEL\b)/)[0].replace(/\s+/g," ")+" ";
    const R=/(?:^| )(\d{1,3}) (?:[^\w\sçğıöşüÇĞİÖŞÜ]+ )?([A-EX]) (?:([A-E]|[-–—_*]) )?\S\d+\S (.+?)(?= \d{1,3} (?:[^\w\sçğıöşüÇĞİÖŞÜ]+ )?[A-EX] (?:(?:[A-E]|[-–—_*]) )?\S\d+\S | $)/g;
    const S=[...g.matchAll(R)].map(m=>({no:+m[1],dc:m[2],oc:/[A-E]/.test(m[3]||"")?m[3]:"",k:temiz(m[4])}));if(!S.length)return;
    if(S.some((x,j)=>j&&x.no!==S[j-1].no+1))uyari.push(`${ders} testinde soru numaraları atlıyor`);
    if(S.some(x=>x.dc==="X"))uyari.push(`${ders} testinde iptal soru olabilir`);D.push({ders,S})});
  if(!D.length)return null;
  // Din Kültürü ya da seçmeli felsefe: hangisi çözüldüyse o sayılır
  const dol=x=>x.S.filter(s=>s.oc).length,se=D.find(x=>x.ders==="Seçmeli"),di=D.find(x=>x.ders==="Din Kültürü");
  if(se){if(di&&dol(di)>=dol(se))D=D.filter(x=>x!==se);else{D=D.filter(x=>x!==di);se.ders="Din Kültürü";uyari.push("Seçmeli felsefe, Din Kültürü satırına yazıldı")}}
  if(kind==="AYT"){const ana=alan==="ea"?["Matematik","Geometri","Edebiyat","Tarih","Coğrafya"]:["Matematik","Geometri","Fizik","Kimya","Biyoloji"],at=D.filter(x=>!ana.includes(x.ders)&&!dol(x));D=D.filter(x=>!at.includes(x))}
  const scores=[],mistakes=[];
  for(const{ders,S}of D){const v={ders,soru:S.length,d:0,y:0,b:0},var_=gruplar(kind,ders);
    for(const s of S){if(!s.oc)v.b++;else if(s.oc===s.dc||s.dc==="X"){v.d++;continue}else v.y++;
      mistakes.push({ders,grup:grup(ders,s.k,var_),konu:s.k,tip:"",durum:s.oc?"Yanlış":"Boş",adet:1,soruNo:String(s.no),calisma:"Tekrar / Çalışma Bekliyor"})}
    scores.push(v)}
  const say=k=>scores.reduce((a,x)=>a+x[k],0),toplam={d:say("d"),y:say("y"),b:say("b")};
  const m=t.match(/(?:^|\n)\s*Toplam:\s+\d+\s+(?:[↑↓]\s*)?(\d+)\s+(?:[↑↓]\s*)?(\d+)\s+(\d+)/),karne=m?{d:+m[1],y:+m[2],b:+m[3]}:null;
  if(!karne)uyari.push("Karnedeki toplam bulunamadı, netleri kontrol et");else if(karne.d!==toplam.d||karne.y!==toplam.y||karne.b!==toplam.b)uyari.push(`Karnede ${karne.d} D, ${karne.y} Y, ${karne.b} B yazıyor, okunan ${toplam.d} D, ${toplam.y} Y, ${toplam.b} B`);
  const ad=(t.slice(0,bas[0].index).split(/[\n\t]/).map(x=>x.trim()).find(x=>/[TA]YT/.test(x)&&!/Testi|Toplam|Türkçe|Matematik|Sosyal|Fen/.test(x)&&x.replace(/[TA]YT/,"").trim().length>2&&x.length<70)||"").replace(/\s+/g," ");
  return{kind,ad,scores,mistakes,toplam,karne,uyari}}
const K={pdf,oku,satirlar};if(typeof window!=="undefined")window.soloKarne=K;else globalThis.soloKarne=K;
})();
