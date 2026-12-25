// Bu binaya ait her şey burada. Yeni bina: bu dosya + gorsel/ + klip/ değişir, maket.js aynı kalır.
// Noktalar 1080x1920 görsele göredir.
const PROJE = {
  ad: '3 Katlı Apartman',
  tanim: 'Her katta tek daire. Gezmek için bir kat seçin.',
  mimar: 'Erkin Bozdağ Mimarlık',
  telefon: null, // gerçek satışta '905...' yazılır, düğme WhatsApp'ı açar
  uyari: 'Örnek proje. Plan, ölçü, manzara ve satış durumu temsilîdir.',
  bina: 'gorsel/bina.jpg',
  binaOdak: [215, 570, 905, 1330],
  planGece: 'gorsel/plan_gece.jpg',
  planGun: 'gorsel/plan_gun.jpg',
  planOdak: [80, 545, 1070, 1385],
  katlar: [
    { no: 3, tip: '3+1', net: 81, balkon: 5, durum: 'Satışta', klip: 'klip/kat3', etiket: [245, 850],
      sinir: [[261,822],[523,672],[842,824],[848,940],[523,840],[458,862],[362,900],[255,940]] },
    { no: 2, tip: '3+1', net: 81, balkon: 5, durum: 'Satışta', klip: 'klip/kat2', etiket: [245, 1000],
      sinir: [[255,940],[362,900],[458,862],[523,840],[848,943],[848,1073],[523,1026],[458,1038],[362,1054],[255,1072]] },
    { no: 1, tip: '3+1', net: 81, balkon: 0, durum: 'Satışta', klip: 'klip/kat1', etiket: [245, 1140],
      // bu kata özel: plan resimleri, olmayan odalar, değişen odalar
      planGece: 'gorsel/plan1_gece.jpg', planGun: 'gorsel/plan1_gun.jpg', yok: ['balkon'],
      farkli: { mutfak: { not: 'Yemek masalı, bahçeye bakar', pano: 'gorsel/360_mutfak1.jpg', kucuk: 'gorsel/k_mutfak1.jpg', kapi: [[26, 'koridor'], [340, 'giris']] } },
      sinir: [[255,1072],[362,1054],[458,1038],[523,1026],[848,1073],[842,1198],[523,1198],[458,1222],[362,1222],[261,1197]] },
  ],
  // uc: gerçek 3D oda (3b/ klasörü). plan: [batı duvarı px, güney duvarı px, 1 m kaç px yatay, dikey], kapi: [x, y, yükseklik (m), gidilen oda], kapidan: kapıdan girince [x, y, bakış], bas: plandan inince, koltuk: koltuk seçerken durulan yer [x, y, bakış, eğim]
  // uc açılamazsa aynı odanın 360° resmi (pano) kullanılır
  // alan: planda oda sınırı, yon: planda bakış = panorama açısı - fark (0 = kuzey), kapi: [açı, gidilen oda]
  odalar: [
    { id: 'salon', ad: 'Salon', m2: 26, not: 'Cumbalı oturma alanı', alan: [106, 889, 500, 1315], nokta: [303, 1054], goz: [300, 1050],
      pano: 'gorsel/360_salon.jpg', kucuk: 'gorsel/k_salon.jpg', bak: 232, fark: 0, kapi: [[104, 'koridor']],
      uc: { klasor: './3b/', veri: './3b/salon/veri.js', plan: [175, 1308, 67.3, 76.9], kapi: [[3.95, 6.2, 1.4, 'koridor']], kapidan: [3.95, 5.0, 2.63], bas: [3.7, 1.3, .72], koltuk: [2.95, 4.55, 2.78, -.24] } },
    { id: 'mutfak', ad: 'Mutfak', m2: 16, not: 'Yemek masalı, balkona açılır', alan: [646, 612, 895, 953], nokta: [772, 815], goz: [770, 870],
      pano: 'gorsel/360_mutfak.jpg', kucuk: 'gorsel/k_mutfak.jpg', bak: 158, fark: 130, kapi: [[26, 'koridor'], [220, 'balkon'], [340, 'giris']] },
    { id: 'yatak', ad: 'Ebeveyn odası', m2: 12, not: 'Gömme dolaplı', alan: [170, 612, 410, 884], nokta: [290, 750], goz: [320, 800],
      pano: 'gorsel/360_yatak.jpg', kucuk: 'gorsel/k_yatak.jpg', bak: 176, fark: -102, kapi: [[23, 'koridor']] },
    { id: 'balkon', ad: 'Balkon', m2: 5, not: 'Mutfaktan çıkılır', alan: [925, 675, 1050, 950], nokta: [985, 700], goz: [935, 810],
      pano: 'gorsel/360_balkon.jpg', kucuk: 'gorsel/k_balkon.jpg', bak: 205, fark: 90, kapi: [[22, 'mutfak']] },
    { id: 'cocuk', ad: 'Çocuk odası', m2: 7, not: 'Çalışma masalı', alan: [420, 612, 640, 790], nokta: [530, 700], goz: [530, 715],
      pano: 'gorsel/360_cocuk.jpg', kucuk: 'gorsel/k_cocuk.jpg', bak: 175, fark: -163, kapi: [[31, 'koridor']] },
    { id: 'misafir', ad: 'Misafir odası', m2: 10, not: 'Çift kişilik yatak, sokağa bakar', alan: [505, 1050, 722, 1312], nokta: [606, 1185], goz: [595, 1170],
      pano: 'gorsel/360_misafir.jpg', kucuk: 'gorsel/k_misafir.jpg', bak: 160, fark: 8, kapi: [[31, 'giris']] },
    { id: 'banyo', ad: 'Banyo', m2: 4, not: 'Küvetli', alan: [505, 889, 640, 1048], nokta: [558, 940], goz: [570, 960], ufak: true,
      pano: 'gorsel/360_banyo.jpg', kucuk: 'gorsel/k_banyo.jpg', bak: 275, fark: 28, kapi: [[33, 'koridor']] },
    { id: 'koridor', ad: 'Koridor', m2: 4, not: 'Bütün odalar buraya açılır', alan: [420, 795, 640, 885], nokta: [530, 845], goz: [530, 845], ufak: true,
      pano: 'gorsel/360_koridor.jpg', kucuk: 'gorsel/k_koridor.jpg', bak: 230, fark: 44, kapi: [[68, 'cocuk'], [127, 'mutfak'], [190, 'banyo'], [275, 'salon'], [326, 'yatak']] },
    { id: 'giris', ad: 'Giriş', m2: 2, not: 'Daire kapısı, ayna ve vestiyer', alan: [648, 895, 722, 1045], nokta: [688, 1010], goz: [684, 975], ufak: true,
      pano: 'gorsel/360_giris.jpg', kucuk: 'gorsel/k_giris.jpg', bak: 150, fark: 80, kapi: [[109, 'mutfak'], [240, 'misafir']] },
  ],
  disaridan: [
    ['gorsel/dis_2.jpg', 'Köşe'], ['gorsel/dis_1.jpg', 'Cumba cephesi'], ['gorsel/dis_3.jpg', 'Giriş cephesi'],
    ['gorsel/dis_4.jpg', 'Balkon tarafı'], ['gorsel/dis_5.jpg', 'Arka cephe'],
  ],
};
