import re
a=open("part-app.js").read();s=open("part-style.css").read()
def r(x,o,n):
    assert o in x,o[:90]
    return x.replace(o,n,1)
# ucus katmani her durumda kalkar
a=r(a,'fill:"forwards"}).onfinish=()=>u.remove();','fill:"forwards"}).onfinish=()=>u.remove();setTimeout(()=>u.remove(),700);')
# plan izgarasi
a=r(a,'<div class="kc" ${dc(b.ders)} style="${dv(b.ders)};grid-template-columns:14px minmax(0,1fr) 44px 76px 44px 44px">','<div class="kc pl" data-d style="${dv(b.ders)}">')
a=r(a,'grid-column:3/7;text-align:right">Bitti','grid-column:3/7;text-align:right;padding-right:12px">Bitti')
s+='.kc.pl{grid-template-columns:14px minmax(0,1fr) 44px 92px 44px 44px;min-height:60px}.kc.pl output{white-space:nowrap}@media (max-width:699px){.kc.pl{grid-template-columns:12px minmax(0,1fr) 44px 78px 44px 44px}.kc.pl output{font-size:15px}}\n'
# bugun
a=r(a,"Süresiz kaydet","Zaten yaptım")
s=r(s,".bg{display:grid;gap:36px 40px}",".bg{display:grid;grid-template-columns:minmax(0,1fr);gap:36px 40px}")
a=r(a,'--h:${Math.round(dk*1.02)}px"','--h:${Math.round(dk*1.02)}px;flex-grow:${dk}"')
a=r(a,'--h:${i.dk}px"','--h:${i.dk}px;flex-grow:${i.dk}"')
a=r(a,'--h:54px"><div>Yanlış','--h:54px;flex-grow:12"><div>Yanlış')
s=r(s,".bg .sag{overflow:auto;scrollbar-width:none;padding-top:2px}",".bg .sag{overflow:auto;scrollbar-width:none;display:flex;flex-direction:column}.bg .gs{flex:1}.bg .bl{flex-shrink:0;flex-basis:54px;min-height:54px}")
# simge
s=r(s,".sivi svg{width:34px;height:34px;fill:#000;stroke:#000;stroke-width:2}",".sivi svg.ic{width:34px;height:34px;fill:#000;stroke:#000;stroke-width:2.4}#sonuc .sivi svg.ic{fill:none;stroke-width:3}")
s=r(s,".once .sivi svg{width:24px;height:24px}",".once .sivi svg.ic{width:26px;height:26px}")
s=r(s,".d svg.ic{width:20px;height:20px}",".d svg.ic{width:20px;height:20px}[hidden]{display:none!important}")
# sonuc sirasi
a=r(a,'${a("dk","Dakika",5)}${N.konu?"":a("soru","Soru",5)+a("y","Yanlış",1)+a("b","Boş",1)}','${N.konu?"":a("soru","Soru",5)+a("y","Yanlış",1)+a("b","Boş",1)}${a("dk","Dakika",5)}')
a=r(a,'"Kaydı düzelt":"Kaç soru çözdün?"','"Kaydı düzelt":N.konu?"Kaç dakika çalıştın?":"Kaç soru çözdün?"')
# denemeler
a=r(a,'if(S.dt!=="BRANS"&&s){const f=','if(!sec&&S.dt!=="BRANS"&&s){const f=')
s=r(s,"gap:28px;margin-bottom:30px;flex-wrap:wrap}","gap:28px;margin-bottom:38px;flex-wrap:wrap}")
a=r(a,"32-Math.max(0,n)/mx*30]),f=","32-Math.max(0,n-dip)/(mx-dip)*30]),f=")
a=r(a,"mx=x.soru,W=200","mx=x.soru,dip=Math.max(0,Math.min(...v)-mx*.12),W=200")
a=r(a,'<span class="k">${esc(m.ders)}, soru ${m.soruNo}</span></span><span class="kk">${m.durum}${m.hk?", "+HK.find(h=>h[0]===m.hk)[1].toLocaleLowerCase("tr"):""}</span>','<span class="k">${esc(m.ders)}${m.soruNo?", "+m.soruNo+". soru":""}, ${m.durum.toLocaleLowerCase("tr")}</span></span><span class="kk">${m.hk?HK.find(h=>h[0]===m.hk)[1]:""}</span>')
s=r(s,".sr{grid-template-columns:88px minmax(0,1fr) 50px;gap:10px}.cz{gap:2px}.cz i{border-radius:2px;height:22px}",".sr{grid-template-columns:96px minmax(0,1fr) 54px;gap:8px}.cz{gap:3px;grid-template-columns:repeat(20,minmax(0,1fr))}.cz i{border-radius:2.5px;height:16px}")
s=r(s,".dt{grid-template-columns:88px minmax(0,1fr) 50px 48px;gap:10px}",".dt{grid-template-columns:96px minmax(0,1fr) 54px 46px;gap:8px}")
# ajanda
a=r(a,'<span>${h} sa</span>','<span>${h}<em> sa</em></span>')
s=r(s,".sut .cg span{",".sut .cg em{font-style:normal}.sut .cg span{white-space:nowrap;")
s=r(s,".sut{gap:4px;grid-template-columns:repeat(7,minmax(0,1fr)) 22px;height:260px}.sut .cg{right:24px}.sut .cg span{right:-24px;width:22px}",".sut{gap:2px;grid-template-columns:repeat(7,minmax(0,1fr)) 16px;height:260px}.sut .cg em{display:none}.sut .cg{right:16px}.sut .cg span{right:-16px;width:14px}.sut .g i{margin:0 1px}")
a=r(a,'<div class="bas" style="margin:28px 0 10px">','<div class="bas ajb">')
s+=".bas.ajb{margin:28px 0 10px}@media (min-width:1000px){.bas.ajb{margin-top:-18px}}\n"
# defter
a=r(a,'<canvas></canvas><button class="d t" data-a="ksil" hidden>Sil</button><button class="d" data-a="kalem">${ic("kalem")}Kalem</button></div>','<canvas></canvas></div>')
a=r(a,'<div class="iki"><button class="d" data-df="${q.id}|0">','<div class="iki"><button class="d" data-a="kalem" aria-label="Kalemle çöz" aria-pressed="false">${ic("kalem")}</button><button class="d" data-a="ksil" aria-label="Çizimi sil" hidden>${ic("x")}</button><button class="d" data-df="${q.id}|0">')
a=r(a,'el.lastChild.textContent=on?"Bitti":"Kalem";el.style.background=on?"#0061d6":""','el.setAttribute("aria-pressed",on)')
s=r(s,".iki{display:grid;grid-template-columns:1fr 1fr;gap:10px}",".iki{display:flex;gap:10px}.iki .d{flex:1}.iki .d[data-a]{flex:0 0 72px;padding:0}.iki .d[aria-pressed=true]{background:#f5f5f7;color:#000}.iki .d svg.ic{width:26px;height:26px}")
s=r(s,".iki .d{min-height:64px;font-size:17px;padding:0 8px}",".iki{gap:6px}.iki .d{min-height:64px;font-size:16px;padding:0 6px}.iki .d[data-a]{flex-basis:60px}.bas .d.dar{width:48px;padding:0;font-size:0;gap:0}.bas .hf{flex-basis:100%}")
a=r(a,'<button class="d" data-a="dfEkle">','<button class="d dar" data-a="dfEkle" aria-label="Soru ekle">')
# fetih
a=r(a,"Math.abs(px-lx)<HW*2.7","Math.abs(px-lx)<HW*(d.length+6)*.165")
a=r(a,"Math.hypot(a*1.12,b*.94)","Math.hypot(a*1.34,b*.86)")
a=r(a,"k=Math.max(1.3,Math.min(2.2","k=Math.max(1.66,Math.min(2.2")
a=r(a,"Math.max(S.z.k,1.5),260","Math.max(S.z.k,1.75),260")
a=r(a,'w=K[0].g.replace(/ (ve) /g," $1 ").split(" ")','w=K[0].g.split(" ").flatMap(t=>t.length>13?[t.slice(0,8)+"-",t.slice(8)]:t)')
a=a.replace("altig(HR-1.6)","altig(HR-.9)")
a=r(a,'<path class="sinir" d="${sin}"/>','<path class="sinir" d="${sin}"/><path id="hs" d="${altig(HR-1)}" style="${sc?"":"display:none"}" transform="translate(${sc?xy(sc.q,sc.r).join(" "):0})"/>')
a=r(a,"const deniz=[];","const sc=cells.find(c=>c.id===S.fsec);const deniz=[];")
a=r(a,'$$(".hc").forEach(g=>g.classList.toggle("sec",g.dataset.h===id));','{const c=FM.cells.find(x=>x.id===id),h=$("#hs");h.style.display=c?"":"none";if(c)h.setAttribute("transform",`translate(${xy(c.q,c.r).join(" ")})`)}$(".ft").classList.toggle("secili",!!id);')
a=r(a,'<div class="ft">','<div class="ft ${S.fsec?"secili":""}">')
s=re.sub(r"\.hc path\{.*?\}\.hc\.ok path\{.*?\}\.hc\.sec path\.g\{.*?\}",".hc path{fill:color-mix(in srgb,var(--c) 27%,#000)}.hc.ok path{fill:var(--c)}#hs{fill:none;stroke:#fff;stroke-width:3.5;pointer-events:none}",s)
s=r(s,".sinir{stroke:#000;stroke-width:6;",".sinir{pointer-events:none;stroke:#000;stroke-width:5.5;")
s=r(s,"font-size:calc(11.5px/var(--z))","font-size:calc(11px/var(--z));letter-spacing:-.02em")
s+=""".ft::before{content:"";position:absolute;z-index:1;left:0;right:0;top:0;height:190px;background:linear-gradient(#000 45%,transparent);pointer-events:none;opacity:0;transition:opacity .2s}.ft.yk::before{opacity:.88}.fu,.fs,.fsi,.fz{z-index:2;transition:opacity .2s}
.fu{margin-top:8px}body:has(.fp) #bil{bottom:auto;top:calc(var(--st) + 20px)}
@media (max-width:699px){.ft.secili .fu,.ft.secili .fs{opacity:0;pointer-events:none}.ft.secili::before{opacity:0}.fp .yan .d{flex:1 1 auto}}
"""
a=r(a,'$("#hr")?.classList.toggle("yakin",z.k*HW>=56)','$("#hr")?.classList.toggle("yakin",z.k*HW>=72);$(".ft")?.classList.toggle("yk",z.k>sigdirZ().k*1.08)')
open("part-app.js","w").write(a);open("part-style.css","w").write(s)
c=open("shot.cjs").read()
c=r(c,"await p.clock.runFor(1000);await p.clock.fastForward","await p.waitForTimeout(900);await p.clock.runFor(1000);await p.clock.fastForward")
c=r(c,"await p.clock.runFor(900);await p.waitForTimeout(120)","await p.clock.runFor(900);await p.waitForTimeout(450)")
c=r(c,'await S("x-seans");await','await p.waitForTimeout(1100);await S("x-seans");await')
c=r(c,"""await p.click('[data-a="planla"]');await S("x-plan");""","""await p.click('.ajb [data-a="planla"]');await S("x-plan");""")
open("shot.cjs","w").write(c)
print("tamam")
