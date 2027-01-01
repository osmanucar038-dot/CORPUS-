// Supabase Edge Function "bildirim": kuyruktaki bildirimleri Web Push ile yollar (RFC 8291, 8292). Verify JWT kapalı, yetki tek kullanımlık jetondan gelir.
// Gizli anahtarı ilk çalışmada kendisi üretip veritabanına koyar. Uygulama ya da kullanıcı bu anahtarı görmez.
const B = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const Z = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const T = new TextEncoder(), cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const EC = { name: "ECDH", namedCurve: "P-256" }, IZIN = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)\//;
async function hkdf(tuz, ikm, bilgi, n) { const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]); return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: tuz, info: bilgi }, k, n * 8)); }
export async function sifrele(metin, p256dh, auth) {
  const ua = Z(p256dh), cift = await crypto.subtle.generateKey(EC, true, ["deriveBits"]), as = new Uint8Array(await crypto.subtle.exportKey("raw", cift.publicKey));
  const ortak = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", ua, EC, false, []) }, cift.privateKey, 256));
  const ikm = await hkdf(Z(auth), ortak, cat(T.encode("WebPush: info\0"), ua, as), 32), tuz = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(tuz, ikm, T.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(tuz, ikm, T.encode("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const g = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, cat(T.encode(metin), new Uint8Array([2]))));
  return cat(tuz, new Uint8Array([0, 0, 16, 0, as.length]), as, g);
}
export async function imza(uc, acik, gizli) {
  const k = await crypto.subtle.importKey("jwk", JSON.parse(gizli), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const v = B(T.encode('{"typ":"JWT","alg":"ES256"}')) + "." + B(T.encode(JSON.stringify({ aud: new URL(uc).origin, exp: Math.floor(Date.now() / 1000) + 36000, sub: "https://osmanucar038-dot.github.io/CORPUS-/ogrenci/" })));
  return `vapid t=${v}.${B(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, T.encode(v)))}, k=${acik}`;
}
export async function anahtarUret() {
  const c = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]), { kty, crv, x, y, d } = await crypto.subtle.exportKey("jwk", c.privateKey);
  return { acik: B(await crypto.subtle.exportKey("raw", c.publicKey)), gizli: JSON.stringify({ kty, crv, x, y, d }) };
}
export async function calis(jeton, rpc, yolla) {
  let { liste, acik, gizli } = await rpc("bildirim_al", { p_jeton: jeton });
  if (!acik) { await rpc("bildirim_bitir", { p_jeton: jeton, p_olu: [], ...Object.fromEntries(Object.entries(await anahtarUret()).map(([k, v]) => ["p_" + k, v])) }); ({ acik, gizli } = await rpc("bildirim_al", { p_jeton: jeton })); }
  const olu = []; let giden = 0;
  for (let i = 0; i < liste.length; i += 20) await Promise.all(liste.slice(i, i + 20).map(async (x) => {
    if (!IZIN.test(x.uc)) return;
    try {
      const r = await yolla(x.uc, { method: "POST", redirect: "error", signal: AbortSignal.timeout(10000), headers: { TTL: "3600", Urgency: "normal", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", Authorization: await imza(x.uc, acik, gizli) }, body: await sifrele(JSON.stringify({ b: x.baslik, m: x.metin, y: x.yol }), x.p256dh, x.auth) });
      if (r.status === 404 || r.status === 410) olu.push(x.no); else if (r.ok) giden++; else console.error("bildirim", new URL(x.uc).host, r.status);
      await r.body?.cancel();
    } catch (e) { console.error("bildirim", e?.name); }
  }));
  await rpc("bildirim_bitir", { p_jeton: jeton, p_olu: olu });
  return { giden, olu: olu.length };
}
if (globalThis.Deno?.serve) Deno.serve(async (q) => {
  const c = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json" } });
  if (q.method !== "POST") return c({ hata: "yok" }, 405);
  const { jeton } = await q.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/.test(jeton || "")) return c({ hata: "yetki" }, 401);
  const URL_ = "@@URL@@", K = "@@KEY@@";
  const rpc = async (ad, a) => { const r = await fetch(`${URL_}/rest/v1/rpc/${ad}`, { method: "POST", headers: { apikey: K, "Content-Type": "application/json" }, body: JSON.stringify(a) }); if (!r.ok) throw new Error("rpc " + r.status); const t = await r.text(); return t ? JSON.parse(t) : null; };
  try { return c(await calis(jeton, rpc, fetch)); } catch (e) { console.error(String(e?.message || e)); return c({ hata: "olmadi" }, 401); }
});
