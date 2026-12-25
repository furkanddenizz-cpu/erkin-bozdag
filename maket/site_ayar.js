// Erkin Bozdağ sitesine özel ayarlar (araclar/maketi_al.py yazar, elle değiştirme)
Object.assign(PROJE, {
  ad: '3 Katlı Apartman Projesi',
  tanim: 'Her katta tek daire. Gezmek için bir kat seçin.',
  telefon: '905078494577',
  koltukSecimi: false, // kullanıcı 25 Ara'da siteden kaldırttı
  don: { ad: 'Siteye dönün', adres: '../#maket' },
  uyari: 'Kat planı, ölçüler, eşyalar ve manzara temsilîdir.',
  bilgi: {
    dugme: "Erkin Bey'e yazın",
    daire: "Erkin Bey'e yazın",
    mesaj: () => 'Merhaba Erkin Bey, sitenizdeki 3 Katlı Apartman maketini gezdim. Kendi projem hakkında konuşmak istiyorum.',
    dip: 'Mimari tasarım: Erkin Bozdağ Mimarlık.',
  },
});
for (const k of PROJE.katlar) k.durum = null; // satılık daire ilanı değil
