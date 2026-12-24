// Sahte supabase. harness/fake-supabase.js'in üst kümesi: sürüm denetimli update/delete, RLS (oturumsuz boş döner),
// yanıtı kaybolan yazma, jsonb anahtar sırası, count, cihaz başına bağlantı.
// Tarayıcı: window.__MOCK={docs,blobs,session,offline,latency,realtime} + window.supabase (eskisi gibi).
// Node: const s=sahteSunucu({docs}); const a=s.istemci(), b=s.istemci(); a.offline=true
(function (kok) {
  const cl = x => x === undefined ? x : JSON.parse(JSON.stringify(x));
  const jsonb = x => Array.isArray(x) ? x.map(jsonb) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).map(k => [k, jsonb(x[k])])) : x;
  let saat = 0; const damga = () => { saat = Math.max(saat + 1, Date.now() * 1000); return new Date(Math.floor(saat / 1000)).toISOString().replace("Z", String(saat % 1000).padStart(3, "0") + "+00:00") };
  kok.sahteSunucu = function (M = {}) {
    Object.assign(M, { docs: [], blobs: [], session: true, offline: false, latency: 20, realtime: true, log: [], subs: [], ...M });
    M.docs.forEach(r => { r.version ??= 1; r.updated_at ??= damga(); r.data = jsonb(cl(r.data)) });
    const yay = (ev, n, o) => { if (M.realtime) setTimeout(() => M.subs.forEach(s => { if (!s.c.offline && !M.offline && s.c.session()) s.f({ eventType: ev, new: M.govdesiz && n ? { coll: n.coll, id: n.id } : cl(n) || {}, old: cl(o) || {} }) }), M.latency) };
    // Eski uygulamanın yazışı: belgeyi olduğu gibi üstüne yazar
    M.remote = (coll, id, data) => { const i = M.docs.findIndex(d => d.coll === coll && d.id === id), row = { coll, id, data: jsonb(cl(data)), version: (M.docs[i]?.version || 0) + 1, updated_at: damga() }; if (i < 0) M.docs.push(row); else M.docs[i] = row; yay(i < 0 ? "INSERT" : "UPDATE", row) };
    M.sil = (coll, id) => { const i = M.docs.findIndex(d => d.coll === coll && d.id === id); if (i >= 0) { M.docs.splice(i, 1); yay("DELETE", null, { coll, id }) } };
    M.get = (coll, id) => cl(M.docs.find(d => d.coll === coll && d.id === id)?.data);
    M.satir = (coll, id) => cl(M.docs.find(d => d.coll === coll && d.id === id));
    M.istemci = () => {
      const c = { offline: false, oturum: true, dusur: 0, userId: "u1" }; c.session = () => M.session && c.oturum ? { user: { id: c.userId }, access_token: "x" } : null;
      const kapali = () => M.offline || c.offline || (kok.navigator && kok.navigator.onLine === false), ag = () => ({ data: null, status: 0, error: { message: "TypeError: Failed to fetch", code: "" } }), izin = () => !!c.session() && c.userId === (M.sahip || "u1");
      const bekle = () => new Promise(r => setTimeout(r, M.latency));
      function q(tablo) {
        let op = "select", yuk, f = [], ar = null, tek = false, don = false, say = false, sirala = [], alan = "*";
        const b = { select(a, o) { if (op !== "select") don = true; else { alan = a || "*"; say = o?.count === "exact" } return b }, eq(k, v) { f.push(r => r[k] === v); return b }, in(k, v) { f.push(r => v.includes(r[k])); return b }, gt(k, v) { f.push(r => r[k] > v); return b }, gte(k, v) { f.push(r => r[k] >= v); return b }, order(k) { sirala.push(k); return b }, limit(n) { ar = [0, n - 1]; return b }, range(a, z) { ar = [a, z]; return b }, maybeSingle() { tek = true; return b }, single() { tek = true; return b }, abortSignal() { return b },
          upsert(p) { op = "upsert"; yuk = p; return b }, insert(p) { op = "insert"; yuk = p; return b }, update(p) { op = "update"; yuk = p; return b }, delete() { op = "delete"; return b }, then(a, r) { return kos().then(a, r) } };
        const sec = r => { r = cl(r); return alan === "*" ? r : Object.fromEntries(alan.split(",").map(k => [k, r[k]])) };
        async function kos() {
          await bekle(); if (kapali()) return ag(); const r = uygula(); (M.istek ||= []).push({ op, tablo, alan });
          if (op !== "select" && c.dusur > 0) { c.dusur--; await bekle(); return ag() } // yazıldı ama yanıt kayboldu
          await bekle(); return kapali() ? ag() : r;
        }
        function uygula() {
          const T = M[tablo], ok = izin(), rls = { data: null, status: 403, error: { code: "42501", message: "new row violates row-level security policy" } };
          if (M.hata) { const h = M.hata({ op, tablo, yuk }); if (h) return { data: null, ...h } }
          const uyan = ok ? T.filter(r => f.every(g => g(r))) : [];
          if (op === "select") { let d = [...uyan]; if (sirala.length) d.sort((a, z) => { for (const k of sirala) if (a[k] !== z[k]) return a[k] < z[k] ? -1 : 1; return 0 }); const count = say ? d.length : null; if (ar) d = d.slice(ar[0], ar[1] + 1); d = d.map(sec); return { data: tek ? d[0] || null : d, count, error: null, status: 200 } }
          M.log.push({ op, table: tablo, n: uyan.length, coll: yuk?.coll, id: yuk?.id });
          if (op === "update") { uyan.forEach(r => { Object.assign(r, cl(yuk)); if (tablo === "docs") { r.data = jsonb(r.data); r.version++; r.updated_at = damga(); yay("UPDATE", r) } }); return { data: don ? cl(uyan) : null, error: null, status: 200 } }
          if (op === "delete") { uyan.forEach(r => { T.splice(T.indexOf(r), 1); if (tablo === "docs") yay("DELETE", null, { coll: r.coll, id: r.id }) }); return { data: don ? cl(uyan) : null, error: null, status: 200 } }
          if (!ok) return rls; const son = [];
          for (const y of [].concat(yuk).map(cl)) { const i = T.findIndex(x => x.id === y.id && (tablo !== "docs" || x.coll === y.coll)); if (i >= 0 && op === "insert") return { data: null, status: 409, error: { code: "23505", message: "duplicate key" } }; const row = { ...(T[i] || {}), ...y }; if (tablo === "docs") { row.data = jsonb(row.data); row.version = (T[i]?.version || 0) + 1; row.updated_at = damga() } if (i < 0) T.push(row); else T[i] = row; son.push(row); if (tablo === "docs") yay(i < 0 ? "INSERT" : "UPDATE", row) }
          return { data: don ? cl(son) : null, error: null, status: 201 };
        }
        return b;
      }
      const dinleyen = []; const duyur = (ev, s) => dinleyen.forEach(f => f(ev, s));
      return Object.assign(c, {
        from: q, rpc: async () => { await bekle(); return kapali() ? ag() : { data: izin(), error: null, status: 200 } },
        auth: {
          getSession: async () => c.yenilenemez ? { data: { session: null }, error: { message: "Failed to fetch" } } : { data: { session: c.session() }, error: null },
          signInWithPassword: async ({ email, password } = {}) => { await bekle(); if (kapali()) return { data: {}, error: { message: "Failed to fetch" } }; if (password === "yanlis") return { data: {}, error: { message: "Invalid login credentials" } }; c.oturum = M.session = true; if (email?.startsWith("baska")) c.userId = "u2"; duyur("SIGNED_IN", c.session()); return { data: { session: c.session() }, error: null } },
          signUp: async () => { c.oturum = M.session = true; return { data: { session: c.session() }, error: null } },
          signOut: async () => { if (kapali()) return { error: { message: "Failed to fetch" } }; c.oturum = false; duyur("SIGNED_OUT", null); return { error: null } },
          onAuthStateChange: f => { dinleyen.push(f); return { data: { subscription: { unsubscribe() { } } } } },
        },
        oturumDustu() { c.oturum = false; duyur("SIGNED_OUT", null) },
        channel: () => { let f = null, s = null; const k = { on(_, __, g) { f = g; return k }, subscribe(cb) { s = { f, c }; if (!kapali()) M.subs.push(s); setTimeout(() => cb?.(kapali() ? "CHANNEL_ERROR" : "SUBSCRIBED"), 1); return k }, _s: () => s }; return k },
        removeChannel: k => { M.subs = M.subs.filter(x => x !== k._s()) },
      });
    };
    return M;
  };
  if (kok.document) { const M = kok.__MOCK = kok.sahteSunucu(kok.__MOCK || {}); kok.supabase = { createClient: () => (kok.__SB = M.istemci()) } }
})(globalThis);
