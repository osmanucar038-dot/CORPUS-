// Sahte supabase: window.__MOCK={docs:[{coll,id,data}],blobs:[{id,mime,b64}],session:true,offline:false,latency:20,realtime:true,log:[]}
(function(){
const M=window.__MOCK=Object.assign({docs:[],blobs:[],session:true,offline:false,latency:20,realtime:true,log:[],subs:[]},window.__MOCK||{});
const cl=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
const wait=()=>new Promise(r=>setTimeout(r,M.latency));
const emit=(ev,n,o)=>{if(M.realtime)setTimeout(()=>M.subs.forEach(f=>f({eventType:ev,new:cl(n)||{},old:cl(o)||{}})),M.latency)};
const netErr=()=>({data:null,error:{message:"TypeError: Failed to fetch"}});
// başka cihazdan yazma: __MOCK.remote(coll,id,data)
M.remote=(coll,id,data)=>{const i=M.docs.findIndex(d=>d.coll===coll&&d.id===id);const old=M.docs[i];const row={coll,id,data:cl(data),version:(old?.version||0)+1,updated_at:new Date().toISOString()};if(i<0)M.docs.push(row);else M.docs[i]=row;emit(i<0?"INSERT":"UPDATE",row)};
M.get=(coll,id)=>cl(M.docs.find(d=>d.coll===coll&&d.id===id)?.data);
function q(table){let op="select",payload=null,opts=null,f=[],rng=null,single=false,ret=false,ord=null;
 const b={select(){if(op!=="select")ret=true;return b},eq(k,v){f.push(r=>r[k]===v);return b},in(k,v){f.push(r=>v.includes(r[k]));return b},gt(k,v){f.push(r=>r[k]>v);return b},gte(k,v){f.push(r=>r[k]>=v);return b},order(){return b},limit(n){rng=[0,n-1];return b},range(a,z){rng=[a,z];return b},maybeSingle(){single=true;return b},single(){single=true;return b},
 upsert(p,o){op="upsert";payload=p;opts=o;return b},insert(p){op="insert";payload=p;return b},update(p){op="update";payload=p;return b},delete(){op="delete";return b},
 then(ok,no){return run().then(ok,no)}};
 async function run(){await wait();if(M.offline||navigator.onLine===false)return netErr();const T=M[table];if(!T)return{data:null,error:{message:"no table "+table}};
  if(op==="select"){let d=T.filter(r=>f.every(g=>g(r)));if(rng)d=d.slice(rng[0],rng[1]+1);d=cl(d);return{data:single?d[0]||null:d,error:null}}
  if(op==="update"){const hit=T.filter(r=>f.every(g=>g(r)));hit.forEach(r=>{Object.assign(r,cl(payload));r.version=(r.version||0)+1;r.updated_at=new Date().toISOString();if(table==="docs")emit("UPDATE",r)});M.log.push({op,table,n:hit.length});return{data:ret?cl(single?hit[0]||null:hit):null,error:null}}
  if(op==="delete"){for(let i=T.length-1;i>=0;i--)if(f.every(g=>g(T[i]))){const[o]=T.splice(i,1);if(table==="docs")emit("DELETE",null,{coll:o.coll,id:o.id})}M.log.push({op,table});return{data:null,error:null}}
  const rows=[].concat(payload).map(cl),out=[];for(const r of rows){const same=x=>table==="docs"?x.coll===r.coll&&x.id===r.id:x.id===r.id;const i=T.findIndex(same);if(i>=0&&op==="insert")return{data:null,error:{code:"23505",message:"duplicate key"}};const row={...(T[i]||{}),...r,version:(T[i]?.version||0)+1,updated_at:new Date().toISOString()};if(i<0)T.push(row);else T[i]=row;out.push(row);M.log.push({op,table,coll:r.coll,id:r.id});if(table==="docs")emit(i<0?"INSERT":"UPDATE",row)}
  return{data:ret?cl(single?out[0]:out):null,error:null}}
 return b}
const sess=()=>M.session?{user:{id:"u1"},access_token:"x"}:null;
window.supabase={createClient:()=>({from:q,rpc:async()=>{await wait();return M.offline||navigator.onLine===false?netErr():{data:true,error:null}},
 auth:{getSession:async()=>({data:{session:sess()},error:null}),signInWithPassword:async()=>{await wait();if(M.offline)return{data:{},error:{message:"Failed to fetch"}};M.session=true;return{data:{session:sess()},error:null}},signUp:async()=>{M.session=true;return{data:{session:sess()},error:null}},signOut:async()=>{M.session=false;return{error:null}},onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},
 channel:()=>{let f=null;const c={on(_,__,g){f=g;return c},subscribe(cb){M.subs.push(f);cb&&setTimeout(()=>cb("SUBSCRIBED"),1);return c},_f:()=>f};return c},
 removeChannel:c=>{M.subs=M.subs.filter(x=>x!==c._f())}})};
})();
