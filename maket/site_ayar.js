// Erkin Bozdağ sitesine özel ayarlar (araclar/maketi_al.py yazar, elle değiştirme)
Object.assign(PROJE, {
  telefon: '905078494577',
  don: { ad: 'Siteye dönün', adres: /projeler\.html/.test(document.referrer) ? '../projeler.html#maket' : '../index.html#maket' },
  bilgi: {
    dugme: "Erkin Bey'e yazın",
    mesaj: d => `Merhaba Erkin Bey, sitenizdeki Nalçakan Rezidans maketini gezdim. ${d ? `${d.kat.no}. kattaki ${d.no} numaralı daire (${d.ad}) hakkında bilgi almak istiyorum.` : 'Proje hakkında bilgi almak istiyorum.'}`,
    dip: 'Mimari tasarım: Erkin Bozdağ Mimarlık.',
  },
});
