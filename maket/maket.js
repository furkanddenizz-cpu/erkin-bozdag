{
const P = PROJE, $ = s => document.querySelector(s), kok = document.documentElement;
const sahne = $('#sahne'), katman = $('#katman'), panel = $('#panel'), oda = $('#oda'), tuval = $('#tuval');
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
const bekle = ms => new Promise(r => setTimeout(r, ms));
const katBul = n => P.katlar.find(k => k.no === n), odaBul = (id, k = hal.kat) => odalar(k).find(o => o.id === id);
// Her katın oda listesi: ortak odalar - katta olmayanlar + o kata özel değişiklikler
for (const k of P.katlar) k.odalar = P.odalar.filter(o => !(k.yok || []).includes(o.id)).map(o => k.farkli && k.farkli[o.id] ? { ...o, ...k.farkli[o.id] } : o);
const odalar = k => (katBul(k) || P).odalar, planRes = (gun, k = hal && hal.kat) => { const x = katBul(k); return gun ? x && x.planGun || P.planGun : x && x.planGece || P.planGece; };
// Bilgi düğmesi ve mesajı: proje.js içindeki bilgi ile değişir
const B = { dugme: 'Bilgi alın', daire: 'Bu daire için bilgi alın',
  mesaj: k => `Merhaba, ${P.ad} projesinde ${k ? `${k.no}. kattaki ${k.tip} daire` : 'satıştaki daireler'} hakkında bilgi almak istiyorum.`,
  dip: `Mimari tasarım: ${P.mimar}. Dijital maket: <a href="https://www.instagram.com/ajans.deniz/" target="_blank" rel="noopener">Ajans Deniz</a>. Kendi binanız için Instagram'dan yazabilirsiniz: @ajans.deniz`, ...P.bilgi };
const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
let hal = null, sira = 0, isik = 1, gezilen = [];

/* --- Adres: #kat-2, #kat-2-salon. Geri tuşu bir önceki ekrana döner. */
function oku() {
  const m = location.hash.match(/^#kat-(\d+)(?:-([a-z]+))?$/), k = m && katBul(+m[1]);
  if (!k) return { kat: 0, oda: '' };
  return { kat: k.no, oda: k.klip && m[2] && odaBul(m[2], k.no) ? m[2] : '' };
}
const git = (kat, o) => { const h = kat ? `#kat-${kat}${o ? '-' + o : ''}` : '#bina'; if (location.hash !== h) location.hash = h; };
const icerde = h => h && h.kat && katBul(h.kat).klip;

/* --- Kamera: istenen bölgeyi panelin dışında kalan alana oturtur */
let kam = null, kamT = 0;
function alan() {
  const W = innerWidth, H = innerHeight, r = panel.getBoundingClientRect(), yan = r.top <= 1 && r.width < W;
  return yan ? { w: W - r.width, h: H, u: 66 } : { w: W, h: Math.min(H, r.top + 18), u: 62 };
}
function hedef() {
  const a = alan(), h = hal, o = h.oda && odaBul(h.oda), plan = icerde(h);
  let [x0, y0, x1, y1] = plan ? P.planOdak : P.binaOdak, tam = true;
  if (o) { const p = 90; [x0, y0, x1, y1] = [o.alan[0] - p, o.alan[1] - p, o.alan[2] + p, o.alan[3] + p]; tam = false; }
  const ih = a.h - a.u - (a.w < a.h ? 24 : 30), sig = Math.min(a.w / (x1 - x0), ih / (y1 - y0));
  let s = tam ? Math.min(Math.max(a.w / 1080, a.h / 1920), sig * 1.06) : Math.min(sig, 1.5 * a.w / 1080 + .5);
  if (a.w < a.h) s = Math.max(s, a.w / 1080);
  let x = a.w / 2 - s * (x0 + x1) / 2, y = a.u + ih / 2 - s * (y0 + y1) / 2;
  if (1080 * s >= a.w) x = Math.min(0, Math.max(a.w - 1080 * s, x)); else x = (a.w - 1080 * s) / 2;
  if (1920 * s >= a.h) y = Math.min(0, Math.max(a.h - 1920 * s, y));
  sahne.classList.toggle('genis', 1080 * s < a.w - 2);
  return { x, y, s };
}
function koy(k) { kam = k; katman.style.transform = `translate(${k.x}px,${k.y}px) scale(${k.s})`; katman.style.setProperty('--ters', 1 / k.s); }
function kamera(ms = 0) {
  const b = hedef(), a = kam || b, t0 = performance.now(), no = ++kamT;
  if (!ms || sakin) return koy(b);
  (function adim(t) {
    if (no !== kamT) return;
    const q = Math.min(1, Math.max(0, (t - t0) / ms)), e = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2;
    koy({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, s: a.s + (b.s - a.s) * e });
    if (q < 1) requestAnimationFrame(adim);
  })(t0);
}

/* --- Geçiş filmleri */
const film = {};
function filmHazirla(ad, tam) {
  if (!film[ad]) {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, playsInline: true, src: ad + '.mp4' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.preload = 'none'; film[ad] = v; $('#filmler').append(v);
  }
  if (tam && film[ad].preload !== 'auto') { film[ad].preload = 'auto'; film[ad].load(); }
  return film[ad];
}
// 'bitti' ya da oynatılamazsa 'yok' döner; 'yok' olunca yumuşak geçiş yapılır
function oynat(ad, basladi) {
  const v = filmHazirla(ad, true);
  return new Promise(bit => {
    let son = false; const kapat = s => { if (!son) { son = true; v.ontimeupdate = v.onended = v.onerror = null; clearTimeout(zam); bit(s); } };
    let zam = setTimeout(() => kapat('yok'), 3500);
    v.currentTime = 0;
    v.ontimeupdate = () => { if (v.currentTime > 0 && !v.classList.contains('on')) { v.classList.add('on'); basladi(); clearTimeout(zam); zam = setTimeout(() => kapat('bitti'), 6000); } };
    v.onended = () => kapat('bitti'); v.onerror = () => kapat('yok');
    v.play().catch(() => kapat('yok'));
  });
}
const filmKapat = () => Object.values(film).forEach(v => { v.pause(); v.classList.remove('on'); });

/* --- Ekran değişimi */
async function uygula() {
  const eski = hal, yeni = oku(), no = ++sira;
  if (eski && eski.kat === yeni.kat && eski.oda === yeni.oda) return;
  hal = yeni; secici = false; filmKapat();
  const a = icerde(eski), b = icerde(yeni), o = yeni.oda && odaBul(yeni.oda);
  if (b) { const y = planYukle(yeni.kat); if (a) { await y; if (no !== sira) return; } }
  if (o && !gezilen.includes(o.ad)) gezilen.push(o.ad);
  cizPanel(); baslik();
  if (eski && !!a !== !!b && !sakin) {
    odaKapat(); sahne.classList.add('gecis');
    if (a) { isigiAyarla(1); }
    const kl = katBul(b ? yeni.kat : eski.kat).klip + (b ? '' : '_geri');
    const s = await oynat(kl, () => { if (no === sira) { sahne.classList.toggle('plan', !!b); kamera(b ? 2600 : 1500); } });
    if (no !== sira) return;
    if (s === 'yok') { sahne.classList.toggle('plan', !!b); kamera(500); await bekle(380); if (no !== sira) return; }
    filmKapat(); sahne.classList.remove('gecis');
  } else {
    sahne.classList.remove('gecis'); sahne.classList.toggle('plan', !!b);
  }
  cizNokta();
  if (o && o.uc && !ucYok) {
    if (eski && !oda.classList.contains('on') && !sakin) kamera(550); else kamera();
    ucAc(o, no, eski, eski && !sakin && !oda.classList.contains('on') ? 520 : 0);
  } else if (o && o.pano) {
    if (!oda.classList.contains('on') && eski && !sakin) { kamera(550); await bekle(420); if (no !== sira) return; } else kamera();
    odaAc(o, no);
  } else { odaKapat(); kamera(eski ? 600 : 0); }
  if (b) { filmHazirla(katBul(yeni.kat).klip + '_geri', true); setTimeout(() => ucHazirla().catch(() => { if (!ucYok && !hal.oda) ucBozuldu(); }), 900); }
}
// Katın plan resimleri hazır olunca yerine konur
let planNo = 0;
async function planYukle(k) {
  const no = ++planNo, r = [planRes(false, k), planRes(true, k)], im = r.map(s => { const i = new Image(); i.src = s; return i; });
  if ($('#gece').getAttribute('src')) await Promise.all(im.map(i => i.decode().catch(() => {}))); if (no !== planNo) return;
  [$('#gece'), $('#gun')].forEach((e, i) => { if (e.getAttribute('src') !== r[i]) e.src = r[i]; });
}
function isigiAyarla(v) { isik = v; $('#gece').style.opacity = v; const i = $('#isik'); if (i) { i.value = v * 100; i.setAttribute('aria-valuetext', saat(v)); } const y = $('#saat'); if (y) y.textContent = saat(v); if (uc) uc.saat(v); }
const saat = v => { const t = 12 + v * 9; return String(Math.floor(t)).padStart(2, '0') + '.' + (Math.round(t % 1 * 4) % 4 * 15 + '').padStart(2, '0'); };

function baslik() {
  const g = $('#geri'), h = hal; g.hidden = !h.kat && !P.don;
  g.querySelector('span').textContent = h.oda ? 'Kat planı' : h.kat ? 'Bina' : P.don ? P.don.ad : '';
  g.onclick = () => h.oda ? git(h.kat) : h.kat ? git(0) : location.assign(P.don.adres);
  $('#dis').hidden = !!h.oda;
}
// Satış durumu yazılmayan projede (örneğin mimarın kendi sitesi) yalnız "Gezin" yazar
const durum = k => !k.durum ? '<span class="durum">Gezin</span>' : `<span class="durum ${k.durum === 'Satıldı' ? 'dolu' : ''}"><i></i>${k.durum}</span>`;
function cizNokta() {
  const n = $('#noktalar'), b = $('#bolge');
  if (icerde(hal)) {
    n.innerHTML = odalar(hal.kat).map(o => `<button type="button" class="${o.pano && !o.ufak ? '' : 'kucuk'} ${o.id === hal.oda ? 'sec' : ''}" data-oda="${o.id}" style="left:${o.nokta[0]}px;top:${o.nokta[1]}px">${o.ad.replace(' odası', '')}</button>`).join('');
    b.innerHTML = odalar(hal.kat).map(o => `<rect data-oda="${o.id}" class="${o.id === hal.oda ? 'sec' : ''}" x="${o.alan[0]}" y="${o.alan[1]}" width="${o.alan[2] - o.alan[0]}" height="${o.alan[3] - o.alan[1]}" rx="6"/>`).join('');
  } else {
    n.innerHTML = P.katlar.map(k => `<button type="button" class="kat ${k.klip ? '' : 'dolu'} ${k.no === hal.kat ? 'sec' : ''}" data-kat="${k.no}" style="left:${k.etiket[0]}px;top:${k.etiket[1]}px"><i></i>${k.no}. kat</button>`).join('');
    b.innerHTML = P.katlar.map(k => `<polygon data-kat="${k.no}" class="${k.no === hal.kat ? 'sec' : ''}" points="${k.sinir.join(' ')}"/>`).join('');
  }
}
function cizPanel() {
  const k = hal.kat && katBul(hal.kat), o = hal.oda && odaBul(hal.oda), uy = `<p class="uyari">${P.uyari}</p>`;
  if (!k) panel.innerHTML = `<div><h1>${P.ad}</h1><p class="alt">${P.tanim}</p></div>
    <div class="katlar">${P.katlar.map(k => `<button type="button" data-kat="${k.no}"><b>${k.no}. kat</b><span>${k.tip ? `${k.tip}, net ${k.net} m²` : k.aciklama || 'Daire'}</span>${durum(k)}</button>`).join('')}</div>${uy}`;
  else if (!k.klip) { const d = P.katlar.find(x => x.klip && x.no === k.no + 1) || P.katlar.find(x => x.klip);
    panel.innerHTML = `<div><h1>${k.no}. kat satıldı</h1><p class="alt">${d.no}. kattaki daire hâlâ satışta: ${d.tip}, net ${d.net} m², balkonlu.</p></div>
    <div class="sira"><button type="button" class="ana" data-kat="${d.no}">${d.no}. katı gezin</button><button type="button" class="yan" data-bilgi>${B.dugme}</button></div>${uy}`; }
  else {
    const liste = `<div class="odalar">${odalar(k.no).map(x => `<button type="button" data-oda="${x.id}" class="${x.id === hal.oda ? 'sec' : ''}"><span class="res" ${x.kucuk ? `style="background-image:url(${x.kucuk})"` : `style="${planParca(x)}"`}>${x.uc && !ucYok ? '<em>Yürü</em>' : x.pano ? '<em>360°</em>' : ''}</span>${x.ad}<small>${x.m2} m²</small></button>`).join('')}</div>`;
    const kaydirici = `<label class="isik"><span>Gündüz</span><input id="isik" type="range" min="0" max="100" value="${isik * 100}" aria-label="Günün saati" aria-valuetext="${saat(isik)}"><span id="saat">${saat(isik)}</span></label>`;
    if (o && secici) panel.innerHTML = koltukPaneli() + uy;
    else if (o) panel.innerHTML = `<div class="bas"><div><h1>${o.ad}</h1><p class="alt">${o.m2} m². ${o.not}.</p>${o.pano ? '' : '<p class="alt">Bu oda örnekte yalnız planda görülüyor.</p>'}<div class="sira" style="margin-top:12px"><button type="button" class="ana" data-bilgi>${B.dugme}</button></div></div>${o.pano ? harita(o) : ''}</div>${o.uc && !ucYok ? kaydirici : ''}${liste}${uy}`;
    else panel.innerHTML = `<div class="bas"><div><h1>${k.no}. kat, ${k.tip}</h1><p class="alt">Net ${k.net} m²${k.balkon ? `, balkon ${k.balkon} m²` : ', balkonsuz'}</p></div>
      <div class="secim" role="group" aria-label="Kat">${P.katlar.filter(x => x.klip).reverse().map(x => `<button type="button" data-kat="${x.no}" aria-pressed="${x.no === k.no}">${x.no}. kat</button>`).join('')}</div></div>
      ${kaydirici}
      ${liste}<button type="button" class="ana" data-bilgi>${B.daire}</button>${uy}`;
  }
  panel.scrollTop = 0;
  const s = panel.querySelector('.odalar .sec'), l = panel.querySelector('.odalar'); if (s) l.scrollLeft = s.offsetLeft - l.offsetLeft - 60;
}
const planParca = o => { const w = o.alan[2] - o.alan[0], h = o.alan[3] - o.alan[1], z = Math.max(104 / w, 74 / h); return `background:url(${planRes(true)}) ${-(o.alan[0] + w / 2) * z + 52}px ${-(o.alan[1] + h / 2) * z + 37}px/${1080 * z}px auto`; };
function harita(o) {
  const [x0, y0, x1, y1] = P.planOdak, w = x1 - x0, h = y1 - y0;
  return `<button type="button" class="harita" data-plan aria-label="Kat planına dönün"><img src="${planRes(true)}" alt="" style="width:${1080 / w * 100}%;left:${-x0 / w * 100}%;top:${-y0 / h * 100}%"><svg viewBox="${x0} ${y0} ${w} ${h}"><g id="yon" transform="translate(${o.goz})"><path d="M0 0L-150 -270A310 310 0 0 1 150 -270Z" fill="#ff9169" fill-opacity=".72"/><circle r="40" fill="#fff" stroke="#232326" stroke-width="14"/></g></svg></button>`;
}

/* --- Yürünebilen 3D oda (3b/oda3b.js). Kata girilince arkada yüklenir; açılamazsa 360° resme döner */
let uc = null, ucIs = null, ucYok = false, ucOda = null;
const tuval3 = $('#tuval3'), ipucu = $('#ipucu'), IPUCU = ipucu.textContent;
function ucHazirla() {
  const o = P.odalar.find(x => x.uc); if (!o || ucYok) return Promise.reject();
  return ucIs ||= (async () => {
    const [m, v] = await Promise.all([import(o.uc.klasor + 'oda3b.js'), import(o.uc.veri)]);
    const olay = { dokun: () => ipucu.classList.add('git'), kare: ucKare, koltuk: koltukAc, anlik };
    uc = await m.odaKur({ tuval: tuval3, veri: v.default, olay }); uc.saat(isik, true); takimlar = m.TAKIMLAR; const { Koltuk, ...R } = m.RENKLER; renkKur(R); // koltuğun rengi kendi seçim panelinde
    tuval3.addEventListener('webglcontextlost', e => { e.preventDefault(); ucBozuldu(); });
    return uc;
  })();
}
// 3D yoksa: aynı oda 360° resimle açılır, etiketler de ona göre değişir
function ucBozuldu() { ucYok = true; if (uc) uc.gizle(); uc = null; const o = ucOda || (hal.oda && odaBul(hal.oda)); ucKapat(); if (hal.kat) cizPanel(); if (o && o.uc) odaAc(o, sira); }
async function ucAc(o, no, eski, bekleMs) {
  const kapidan = eski && eski.oda && oda.classList.contains('on'), t0 = performance.now(), zam = setTimeout(() => { if (no === sira) $('#bekle').hidden = false; }, 700);
  try { await ucHazirla(); } catch (e) { console.warn('3D oda açılamadı', e); if (no === sira) ucBozuldu(); return; } finally { clearTimeout(zam); $('#bekle').hidden = true; }
  await bekle(Math.max(0, bekleMs - (performance.now() - t0))); if (no !== sira) return;
  if (oda.classList.contains('on')) { oda.classList.remove('on'); await bekle(sakin ? 0 : 220); if (no !== sira) return; }
  ac = null; ucOda = o; oda.hidden = false; oda.classList.add('uc'); tuval.hidden = true; tuval3.hidden = $('#renkAc').hidden = false; koltukDugme(); boyut();
  ipucu.textContent = 'Yere dokunun, yürüyün'; ipucu.classList.add('git');
  $('#kapilar').innerHTML = o.uc.kapi.map(k => `<button type="button" data-oda="${k[3]}">${OK}${odaBul(k[3]).ad}</button>`).join('');
  uc.saat(isik, true);
  if (kapidan || !eski || sakin) uc.yerles(...o.uc.kapidan);
  else { const a = alan(), [bx, gy, sx, sy] = o.uc.plan; uc.yerles(...o.uc.bas); uc.dal({ x: ((a.w / 2 - kam.x) / kam.s - bx) / sx, y: (gy - (a.h / 2 - kam.y) / kam.s) / sy, ppm: (sx + sy) / 2 * kam.s }); }
  uc.goster(); oda.classList.add('on');
  setTimeout(() => { if (no === sira && ucOda) ipucu.classList.remove('git'); }, uc.durum().gecis ? 2500 : 300);
}
function ucKapat() {
  if (!ucOda) return; ucOda = null; secici = false; koltukDugme(); if (uc) uc.gizle();
  oda.classList.remove('uc'); tuval3.hidden = $('#renkAc').hidden = $('#renkler').hidden = true; $('#renkAc').setAttribute('aria-expanded', false); tuval.hidden = false; ipucu.textContent = IPUCU;
}
function ucKare(ic, ustte) {
  if (!ucOda || !uc) return; const u = ucOda.uc;
  [...$('#kapilar').children].forEach((b, i) => { const k = u.kapi[i], e = uc.ekran(...k), g = e.on && !ustte && !uc.durum().gecis; b.style.visibility = g ? 'visible' : 'hidden'; if (g) { const w = b.offsetWidth, x = Math.max(10, Math.min(oda.clientWidth - w - 10, e.x - w * (u.kapi.length < 2 ? .5 : i ? .18 : .82))); b.style.transform = `translate(${x}px,${e.y}px) translateY(-50%)`; } });
  const kn = $('#koltukNokta'); if (!kn.hidden) { const e = uc.ekran(...takimlar[uc.takim()].nokta), g = e.on && !ustte && !uc.durum().gecis && ic.y < 5.3; kn.style.visibility = g ? 'visible' : 'hidden'; if (g) kn.style.transform = `translate(${e.x}px,${e.y}px) translate(-50%,-50%)`; }
  const y = $('#yon'); if (y) y.setAttribute('transform', `translate(${u.plan[0] + ic.x * u.plan[2]},${u.plan[1] - ic.y * u.plan[3]}) rotate(${-ic.yaw / RAD})`);
}
function renkKur(R) {
  const k = $('#renkler');
  k.innerHTML = Object.entries(R).map(([ad, [m, s]]) => `<div role="group" aria-label="${ad}"><span>${ad}</span>${s.map(([n, r, g], i) => `<button type="button" data-m="${m}" data-i="${i}" aria-label="${n}" title="${n}" aria-pressed="${!i}"><i style="background:${g || r}"></i></button>`).join('')}</div>`).join('');
  k.onclick = e => { const b = e.target.closest('button'); if (!b || !uc) return; uc.renk(b.dataset.m, Object.values(R).find(x => x[0] === b.dataset.m)[1][b.dataset.i][1]); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
}
$('#renkAc').onclick = () => { const k = $('#renkler'); k.hidden = !k.hidden; $('#renkAc').setAttribute('aria-expanded', !k.hidden); if (!k.hidden) ipucu.classList.add('git'); };

/* --- Koltuk seçimi: koltuğa dokununca panelde üç takım ve renkleri çıkar */
let secici = false, takimlar = [], renkNo = [0, 0, 0], beklenen = -1, secildi = false;
function koltukPaneli() {
  const n = uc.takim(), t = takimlar[n];
  return `<div class="bas"><div><h1>Koltuk takımı</h1><p class="alt" id="koltukDurum" role="status">Birine dokunun, salonda görün.</p></div><button type="button" class="ana" data-tamam>Tamam</button></div>
    <div class="takimlar" role="group" aria-label="Koltuk takımı">${takimlar.map((x, i) => `<button type="button" data-takim="${i}" aria-pressed="${i === n}"><img src="gorsel/k_takim${i}.jpg" alt="" width="240" height="160">${x.ad}</button>`).join('')}</div>
    <div class="renkSira" role="group" aria-label="${t.ad} rengi">${t.renkler.map(([ad, r], i) => `<button type="button" data-krenk="${i}" aria-pressed="${i === renkNo[n]}"><i style="background:${r}"></i>${ad}</button>`).join('')}</div>`;
}
function koltukAc() {
  if (koltukKapali || !uc || !ucOda || secici || uc.durum().gecis) return;
  secici = true; $('#renkler').hidden = true; $('#renkAc').setAttribute('aria-expanded', false); ipucu.classList.add('git');
  cizPanel(); koltukDugme(); uc.gor(...ucOda.uc.koltuk); panel.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  takimlar.forEach((_, i) => i && uc.takimGetir(i).catch(() => {}));
}
function koltukKapat() { if (!secici) return; secici = false; cizPanel(); koltukDugme(); $('#koltukAc').focus({ preventScroll: true }); }
const koltukKapali = P.koltukSecimi === false; // proje ayarında kapatılabilir
const koltukDugme = () => { $('#koltukAc').hidden = $('#koltukNokta').hidden = koltukKapali || !ucOda || secici; };
async function takimKoy(i) {
  const d = t => { const e = $('#koltukDurum'); if (e) e.textContent = t; }, b = panel.querySelector(`[data-takim="${i}"]`);
  beklenen = i; const zam = setTimeout(() => { b.classList.add('geliyor'); d(`${takimlar[i].ad} getiriliyor…`); }, 200);
  try { const oldu = await uc.takimSec(i); if (oldu && beklenen === i) { secildi = true; if (secici) { cizPanel(); panel.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } } }
  catch (e) { console.warn('Takım açılamadı', e); if (beklenen === i) d('Bu takım açılamadı. Bir daha dokunun.'); }
  finally { clearTimeout(zam); b.classList.remove('geliyor'); }
}
// Eski görüntü üstte kalıp erir, takım değişimi yumuşak olur
function anlik(t) {
  const k = $('#anlik'); if (sakin) return;
  k.width = t.width; k.height = t.height; k.getContext('2d').drawImage(t, 0, 0);
  k.getAnimations().forEach(a => a.cancel()); k.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-in-out' });
}
panel.addEventListener('click', e => {
  const b = e.target.closest('[data-takim],[data-krenk],[data-tamam]'); if (!b || !uc) return;
  if (b.dataset.takim) takimKoy(+b.dataset.takim); else if ('tamam' in b.dataset) koltukKapat();
  else { const n = uc.takim(), i = +b.dataset.krenk; renkNo[n] = i; secildi = true; uc.renk(takimlar[n].mat, takimlar[n].renkler[i][1]); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }
});

/* --- 360° oda: silindir panoramadan gerçek perspektif */
let gl, prog, yer = {}, doku = {}, ac = null, yon = 0, egim = 0, hiz = 0, yak = .7, don = true, kare = 0;
const RAD = Math.PI / 180, ORAN = 4096 / (2 * Math.PI) / 1016;
function glKur() {
  gl = tuval.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return false;
  const sh = (t, k) => { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); return s; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0,1);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 f;uniform float a,e;void main(){float x=v.x*f.x,y=v.y*f.y+e;gl_FragColor=texture2D(t,vec2(fract((atan(x)+a)/6.2831853),.5-y/sqrt(1.+x*x)*' + ORAN.toFixed(5) + '));}'));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['f', 'a', 'e']) yer[n] = gl.getUniformLocation(prog, n);
  return true;
}
tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; doku = {}; });
tuval.addEventListener('webglcontextrestored', () => { if (ac) { const o = ac; ac = null; odaAc(o, sira); } });
async function dokuAl(o) {
  if (doku[o.pano]) return doku[o.pano];
  const im = new Image(); im.src = o.pano; await im.decode();
  let kay = im; const mx = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if (im.width > mx) { kay = document.createElement('canvas'); kay.width = mx; kay.height = Math.round(im.height * mx / im.width); kay.getContext('2d').drawImage(im, 0, 0, kay.width, kay.height); }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, kay);
  for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  // telefon belleği için en çok 4 oda tutulur
  const eski = Object.keys(doku).find(k => !ac || k !== ac.pano); if (Object.keys(doku).length > 3 && eski) { gl.deleteTexture(doku[eski]); delete doku[eski]; }
  return doku[o.pano] = t;
}
async function odaAc(o, no) {
  if (ucOda) { oda.classList.remove('on'); await bekle(sakin ? 0 : 220); if (no !== sira) return; ucKapat(); }
  oda.hidden = false; boyut();
  try {
    if (!gl && !glKur()) throw 0;
    const t = await dokuAl(o); if (no !== sira) return;
    if (ac && !sakin) { oda.classList.remove('on'); await bekle(220); if (no !== sira) return; }
    gl.bindTexture(gl.TEXTURE_2D, t);
  } catch { if (no === sira) { odaKapat(); kamera(300); $('#panel .alt').textContent = 'Bu cihazda 360° görünüm açılamadı. Odayı planda görebilirsiniz.'; } return; }
  const once = ac; ac = o; yon = o.bak; egim = 0; hiz = 0; yak = .7; don = !sakin;
  if (once) { const k = o.kapi.find(x => x[1] === once.id); if (k) yon = (k[0] + 180) % 360; }
  $('#kapilar').innerHTML = o.kapi.map(k => `<button type="button" data-oda="${k[1]}">${OK}${odaBul(k[1]).ad}</button>`).join('');
  oda.classList.add('on'); if (!kare) kare = requestAnimationFrame(cizim);
  for (const k of o.kapi) new Image().src = odaBul(k[1]).pano;
}
function odaKapat() { ac = null; oda.classList.remove('on'); setTimeout(() => { if (ucOda && !oda.classList.contains('on')) ucKapat(); if (!ac && !oda.classList.contains('on') && !(hal.oda && odaBul(hal.oda).pano)) oda.hidden = true; }, 420); }
function boyut() {
  const a = alan(); oda.style.width = a.w + 'px'; oda.style.height = a.h + 'px';
  const d = Math.min(2, devicePixelRatio || 1), w = Math.round(a.w * d), h = Math.round(a.h * d);
  if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; }
  if (uc && ucOda) uc.boyut(Math.round(a.w), Math.round(a.h));
}
let onceki = 0;
function cizim(t) {
  kare = 0; if (!ac || !gl) return;
  const dt = Math.min(.05, (t - onceki) / 1000 || 0); onceki = t;
  if (don) yon += 4 * dt; else { yon += hiz * dt; hiz *= Math.exp(-4 * dt); if (Math.abs(hiz) < .3) hiz = 0; }
  yon = (yon % 360 + 360) % 360;
  const w = tuval.width, h = tuval.height, fy = yak, fx = fy * w / h, sin = Math.max(0, .775 - fy);
  egim = Math.max(-sin, Math.min(sin, egim));
  gl.viewport(0, 0, w, h); gl.uniform2f(yer.f, fx, fy); gl.uniform1f(yer.a, yon * RAD); gl.uniform1f(yer.e, egim); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const W = oda.clientWidth, H = oda.clientHeight;
  [...$('#kapilar').children].forEach((b, i) => {
    const d = ((ac.kapi[i][0] - yon + 540) % 360 - 180) * RAD, x = Math.tan(d) / fx, y = (-.2 / Math.cos(d) - egim) / fy, g = Math.abs(d) < 1.2 && Math.abs(x) < 1.25;
    b.style.visibility = g ? 'visible' : 'hidden'; if (g) b.style.transform = `translate(${W / 2 * (1 + x)}px,${H / 2 * (1 - y) + (i % 2 ? 52 : 0)}px) translate(-50%,-50%)`;
  });
  const y = $('#yon'); if (y) y.setAttribute('transform', `translate(${ac.goz}) rotate(${yon - ac.fark})`);
  kare = requestAnimationFrame(cizim);
}
const parmak = new Map(); let ara = 0;
const dokundu = () => { don = false; $('#ipucu').classList.add('git'); };
tuval.addEventListener('pointerdown', e => { try { tuval.setPointerCapture(e.pointerId); } catch {} parmak.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); hiz = 0; ara = 0; dokundu(); });
tuval.addEventListener('pointermove', e => {
  const p = parmak.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1], dt = Math.max(8, e.timeStamp - p[2]) / 1000; parmak.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]);
  if (parmak.size === 2) { const [a, b] = [...parmak.values()], m = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ara) yakinlas(ara / m); ara = m; return; }
  const der = 2 * yak / oda.clientHeight / RAD; yon -= dx * der; egim += dy * 2 * yak / oda.clientHeight; hiz = hiz * .5 - dx * der / dt * .5;
});
const birak = e => { const p = parmak.get(e.pointerId); if (p && e.timeStamp - p[2] > 80) hiz = 0; parmak.delete(e.pointerId); ara = 0; };
tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
const yakinlas = k => { yak = Math.max(.32, Math.min(.76, yak * k)); };
tuval.addEventListener('wheel', e => { e.preventDefault(); dokundu(); yakinlas(Math.exp(e.deltaY * .001)); }, { passive: false });
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.target.matches('input')) return;
  if (e.key === 'Escape' && secici) return koltukKapat();
  if (e.key === 'Escape' && hal.kat) $('#geri').click();
  if (ac && /^Arrow(Left|Right)$/.test(e.key)) { dokundu(); hiz = e.key === 'ArrowLeft' ? -70 : 70; e.preventDefault(); }
});

/* --- Pencereler */
const ga = $('#galeri'), bi = $('#bilgi');
function galeriAc() {
  if (!ga.firstChild) {
    ga.innerHTML = `<div class="kay" tabindex="0">${P.disaridan.map(([s, a]) => `<figure><img src="${s}" alt="${P.ad}, ${a.toLocaleLowerCase('tr')}"></figure>`).join('')}</div><div class="altbar"><button type="button" data-y="-1" aria-label="Önceki">←</button><p></p><button type="button" data-y="1" aria-label="Sonraki">→</button><button type="button" data-kapat>Kapatın</button></div>`;
    const kay = ga.querySelector('.kay'), i = () => Math.round(kay.scrollLeft / kay.clientWidth) || 0, yaz = () => ga.querySelector('p').textContent = P.disaridan[i()][1];
    const gec = y => kay.scrollTo({ left: ((i() + y + P.disaridan.length) % P.disaridan.length) * kay.clientWidth, behavior: sakin ? 'auto' : 'smooth' });
    kay.addEventListener('scroll', yaz); ga.addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) gec(+b.dataset.y); });
    ga.addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); gec(e.key === 'ArrowLeft' ? -1 : 1); } });
    yaz();
  }
  ga.showModal();
}
function bilgiAc() {
  const k = hal.kat && katBul(hal.kat), sat = k && k.klip;
  const m = `${B.mesaj(sat ? k : null)}${gezilen.length ? ` Gezdiğim yerler: ${gezilen.join(', ').toLocaleLowerCase('tr')}.` : ''}${secildi && uc ? ` Salon için beğendiğim koltuk: ${takimlar[uc.takim()].ad.toLocaleLowerCase('tr')}, ${takimlar[uc.takim()].renkler[renkNo[uc.takim()]][0].toLocaleLowerCase('tr')}.` : ''}`;
  bi.innerHTML = `<div class="ic"><h2>Mesajınız hazır</h2><p class="balon"></p>
    ${P.telefon ? `<a class="ana" style="display:grid;place-items:center;text-decoration:none" href="https://wa.me/${P.telefon}?text=${encodeURIComponent(m)}">WhatsApp'ta gönderin</a>` : '<p>Gerçek satışta bu mesaj doğrudan müteahhidin WhatsApp hattına gider. Bu bir örnek olduğu için kimseye gönderilmez.</p>'}
    <div class="sira"><button type="button" class="ana" data-kapat>Geziye dönün</button></div>
    <p class="kucukyazi">${B.dip}</p></div>`;
  bi.querySelector('.balon').textContent = m; bi.showModal();
}
for (const d of [ga, bi]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-kapat]')) d.close(); });
$('#dis').onclick = galeriAc;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-kat],[data-oda],[data-bilgi],[data-plan],[data-koltuk]'); if (!b) return;
  if ('koltuk' in b.dataset) return koltukAc();
  if (b.dataset.kat) git(+b.dataset.kat); else if (b.dataset.oda) git(hal.kat, b.dataset.oda); else if ('plan' in b.dataset) git(hal.kat); else bilgiAc();
});
panel.addEventListener('input', e => { if (e.target.id === 'isik') isigiAyarla(e.target.value / 100); });

/* --- Başlangıç */
const yerles = () => { kok.style.setProperty('--panel', innerWidth - alan().w + 'px'); if (!sahne.classList.contains('gecis')) kamera(); if (!oda.hidden) boyut(); };
addEventListener('resize', yerles); const izle = new ResizeObserver(yerles);
addEventListener('hashchange', uygula);
sahne.classList.add('anlik'); uygula(); izle.observe(panel); setTimeout(() => sahne.classList.remove('anlik'), 400);
const yukle = () => { if (!hal.kat) planYukle(2); P.katlar.filter(k => k.klip).forEach((k, i) => setTimeout(() => filmHazirla(k.klip, true), i * 900)); };
if (document.readyState === 'complete') yukle(); else addEventListener('load', yukle);
}
