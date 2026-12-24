// Kalem — fotoğrafın üstüne çizim. SAHİBİ: defter mühendisi.
/**
 * kalemKur(kok, {defterId, img, cizgiler?, salt?:bool, degisti(cizgiler)}) → {geriAl(), yinele(), temizle(), arac(ad), renk(c), bosMu(), cizgiler(), kaydet(): Promise<{cozum}>, kapat()}
 * Çizgi biçimi eski uygulamayla aynı: [{c:"#hex", w:sayı, e:0|1, p:[[x,y,basınç]…]}], x ve y genişliğe oranlı; fotoğrafın altında 0,9 × genişlik boş kâğıt.
 */
export function kalemKur(kok, secenek = {}) { return { geriAl() { }, yinele() { }, temizle() { }, arac() { }, renk() { }, bosMu: () => true, cizgiler: () => [], async kaydet() { return {} }, kapat() { } } }
