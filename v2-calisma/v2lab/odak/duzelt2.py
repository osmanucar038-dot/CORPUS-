s=open("part-style.css").read()
def r(x,o,n):
    assert o in x,o[:90]
    return x.replace(o,n,1)
s=r(s,"var(--c) 21%,#000)","var(--c) 25%,#000)")
s=r(s,".kat .sg{position:absolute;right:28px;",".kat .sg{position:absolute;right:104px;")
s=r(s,".kat .sg{right:10px;",".kat .sg{right:70px;")
s=r(s,".kat .us{left:22px;",".kat .us{max-width:calc(100% - 200px);left:22px;")
s=r(s,".sr{grid-template-columns:96px minmax(0,1fr) 54px;gap:8px}",".sr{grid-template-columns:94px minmax(0,1fr) 59px;gap:8px}")
s=r(s,".hf{margin:0;width:100%;justify-content:space-between}",".hf{margin:0;width:100%}.hf .d:last-child{margin-left:auto}")
open("part-style.css","w").write(s);print("tamam")
