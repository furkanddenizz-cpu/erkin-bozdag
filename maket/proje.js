// Nalçakan Rezidans: binaya ait her şey burada. Dairelerin planda yeri yerler.js, 3D daireler 3b/ klasöründe.
// sinir ve etiket: bina.jpg (1080x1920) üstündeki noktalar. daire: [numara, tip, ayna mı]
const PROJE = {
  ad: 'Nalçakan Rezidans',
  tanim: '4 katta 28 daire, zemin katta 3 dükkân. Gezmek için bir kat seçin.',
  mimar: 'Erkin Bozdağ Mimarlık',
  telefon: null,
  uyari: 'Odalar ve alanlar taslak kat planından alındı. Malzemeler, tavan yüksekliği, ışık ve manzara temsilîdir.',
  bina: 'gorsel/bina.jpg', binaOdak: [60, 700, 1020, 1430],
  eksen: 4961, // plan simetrik: aynalı dairenin x'i = eksen - x
  katlar: [
    { no: 4, plan: 'gorsel/kat_3_4.jpg', etiket: [225, 925], kay: 1,
      sinir: [[169,931],[350,859],[419,831],[538,794],[638,822],[706,847],[875,900],[938,931],[916,1003],[878,984],[781,964],[662,930],[600,912],[531,899],[462,916],[403,938],[278,972],[181,999]],
      daire: [[26,'e'],[27,'f',1],[28,'a',1],[29,'d'],[30,'a'],[31,'f']] },
    { no: 3, plan: 'gorsel/kat_3_4.jpg', etiket: [225, 1012], kay: 1,
      sinir: [[181,999],[278,972],[403,938],[462,916],[531,899],[600,912],[662,930],[781,964],[878,984],[916,1003],[916,1072],[878,1062],[781,1047],[662,1031],[600,1019],[531,1016],[462,1022],[403,1038],[278,1053],[181,1064]],
      daire: [[20,'e'],[21,'f',1],[22,'a',1],[23,'d'],[24,'a'],[25,'f']] },
    { no: 2, plan: 'gorsel/kat_1_2.jpg', etiket: [225, 1096],
      sinir: [[181,1064],[278,1053],[403,1038],[462,1022],[531,1016],[600,1019],[662,1031],[781,1047],[878,1062],[916,1072],[916,1131],[878,1134],[781,1134],[662,1138],[531,1130],[403,1131],[278,1134],[181,1138]],
      daire: [[12,'e'],[13,'c',1],[14,'b',1],[15,'a',1],[16,'d'],[17,'a'],[18,'b'],[19,'c']] },
    { no: 1, plan: 'gorsel/kat_1_2.jpg', etiket: [225, 1180],
      sinir: [[181,1138],[278,1134],[403,1131],[531,1130],[662,1138],[781,1134],[878,1134],[916,1131],[938,1209],[872,1213],[709,1228],[638,1236],[531,1244],[419,1234],[353,1228],[247,1216],[169,1206]],
      daire: [[4,'e'],[5,'c',1],[6,'b',1],[7,'a',1],[8,'d'],[9,'a'],[10,'b'],[11,'c']] },
  ],
  // 3. ve 4. kat planında aynı daireler birkaç piksel kaymış durur (soldaki daireye göre)
  kayma: { a: [-9, -5], d: [1, 3], e: [-2, 12], f: [0, 0] },
  zemin: { ad: 'Zemin kat', plan: 'gorsel/vaziyet.jpg', en: 1500, boy: 1581, etiket: [225, 1300],
    sinir: [[84,1225],[412,1281],[653,1281],[994,1231],[994,1306],[656,1406],[412,1406],[84,1294]],
    dukkan: [['Dükkân 1', 490.72], ['Dükkân 2', 185.35], ['Dükkân 3', 444.32]] },
  disaridan: [['gorsel/dis_1.jpg', 'Birinci görünüş'], ['gorsel/dis_2.jpg', 'İkinci görünüş'], ['gorsel/dis_3.jpg', 'Üçüncü görünüş']],
};
