// Pansion Frane: svi podaci na jednom mjestu.
// OVDJE IDE SMOOBU BOOKING ENGINE / CHANNEL MANAGER: kad se poveže, BOOKED_DATES i PRICES dolaze odande.
window.FRANE = (function () {
  const WEB3FORMS_KEY = 'OVDE_KLJUC';
  const MIN_NIGHTS = 1; // [UPISATI]

  const TYPES = {
    sea: { cap: '1/2+1', max: 3, balcony: true, kitchen: false,
      photos: ['img/sobe_01.webp', 'img/sobe_03.webp', 'img/more_01.webp', 'img/kupatila_01.webp'],
      hr: { name: 'Soba s balkonom i pogledom na more', group: 'Sobe s pogledom na more', view: 'Balkon, pogled na more', desc: 'Soba s vlastitim balkonom okrenutim Paškom zaljevu. Za jednu ili dvije osobe, uz mogućnost pomoćnog ležaja za dijete.' },
      en: { name: 'Room with balcony and sea view', group: 'Sea-view rooms', view: 'Balcony, sea view', desc: 'A room with its own balcony facing Pag Bay. For one or two guests, with an extra bed for a child on request.' } },
    balc: { cap: '[upisati]', max: null, balcony: true, kitchen: false,
      photos: ['img/sobe_02.webp', 'img/sobe_04.webp', 'img/kupatila_02.webp'],
      hr: { name: 'Soba s balkonom bez pogleda na more', group: 'Sobe s balkonom', view: 'Balkon, bez pogleda na more', desc: 'Soba s balkonom koji nije okrenut moru.' },
      en: { name: 'Room with balcony, no sea view', group: 'Rooms with balcony', view: 'Balcony, no sea view', desc: 'A room with a balcony that does not face the sea.' } },
    room: { cap: '1/2+1', max: 3, balcony: false, kitchen: false,
      photos: ['img/sobe_05.webp', 'img/sobe_06.webp', 'img/kupatila_01.webp'],
      hr: { name: 'Soba bez balkona', group: 'Sobe bez balkona', view: 'Bez balkona', desc: 'Soba bez balkona za jednu ili dvije osobe, uz mogućnost pomoćnog ležaja za dijete.' },
      en: { name: 'Room without balcony', group: 'Rooms without balcony', view: 'No balcony', desc: 'A room without a balcony for one or two guests, with an extra bed for a child on request.' } },
    family: { cap: '[upisati]', max: null, balcony: true, kitchen: false, // [PROVJERITI] balkon i kapacitet
      photos: ['img/sobe_03.webp', 'img/sobe_01.webp', 'img/kupatila_02.webp'],
      hr: { name: 'Obiteljska soba', group: 'Obiteljske sobe', view: '[upisati]', desc: 'Obiteljska soba. Kapacitet i raspored [UPISATI].' },
      en: { name: 'Family room', group: 'Family rooms', view: '[fill in]', desc: 'Family room. Capacity and layout [FILL IN].' } },
    studio: { cap: '2+1', max: 3, balcony: true, kitchen: true,
      photos: ['img/studio_01.webp', 'img/studio_02.webp', 'img/studio_03.webp', 'img/more_05.webp'],
      hr: { name: 'Studio apartman', group: 'Studio apartmani', view: 'Balkon, pogled na more', desc: 'Jedna soba s opremljenom kuhinjom i balkonom s pogledom na more.' },
      en: { name: 'Studio apartment', group: 'Studio apartments', view: 'Balcony, sea view', desc: 'One room with a fitted kitchen and a balcony with a sea view.' } },
    apt: { cap: '2+2', max: 4, balcony: true, kitchen: true,
      photos: ['img/studio_04.webp', 'img/studio_02.webp', 'img/sobe_04.webp', 'img/kupatila_02.webp'],
      hr: { name: 'Apartman', group: 'Apartmani', view: 'Balkon, pogled na more', desc: 'Dvije sobe, kuhinja i balkon s pogledom na more.' },
      en: { name: 'Apartment', group: 'Apartments', view: 'Balcony, sea view', desc: 'Two bedrooms, a kitchen and a balcony with a sea view.' } }
  };
  const ORDER = ['sea', 'balc', 'room', 'family', 'studio', 'apt'];

  // [PROVJERITI] točan popis s vlasnicom
  const MAP = {
    sea: ['101', '102', '103', '201', '202', '203', 'Soba Frane'],
    balc: ['105', '205'],
    room: ['106', '107', '206', '207', '303'],
    family: ['104', '204'],
    studio: ['Studio 1', 'Studio 2', 'Studio 3', 'Studio 4', 'Studio 5', 'Studio 6'],
    apt: ['108', '208', '301', '302', 'Vedrana', 'AP01', 'AP02']
  };
  const UNITS = [];
  for (const type of ORDER) for (const id of MAP[type]) UNITS.push({ id, type, floor: /^\d/.test(id) ? +id[0] : null });
  const byId = Object.fromEntries(UNITS.map(u => [u.id, u]));

  // [UPISATI] €/noć po tipu i sezoni; null = na upit
  const PRICES = Object.fromEntries(ORDER.map(t => [t, { low: null, mid: null, high: null }]));
  const SEASONS = [ // [UPISATI] MM-DD
    { key: 'high', from: '07-01', to: '08-31' },
    { key: 'mid', from: '06-01', to: '09-30' }
  ];
  const EXTRAS = { pet: 5, cot: 3, bed: { '3-7': 10, '8-16': 20, '17+': 25 }, halfBoard: null }; // [PROVJERITI] ljubimci, krevetić, polupansion

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const fmt = s => s ? s.split('-').reverse().join('.') : '';
  const nights = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const today = () => iso(new Date());
  const range = (a, b) => { const r = []; for (let s = a; s < b; s = addDays(s, 1)) r.push(s); return r; };

  // DEMO zauzetost dok se ne poveže Smoobu
  const BOOKED_DATES = {};
  const T0 = today();
  const book = (id, from, len) => (BOOKED_DATES[id] = BOOKED_DATES[id] || []).push(...range(addDays(T0, from), addDays(T0, from + len)));
  book('101', 2, 5); book('102', 6, 4); book('102', 20, 6); book('103', 0, 3); book('201', 10, 7); book('202', 3, 9);
  book('Studio 1', 1, 6); book('Studio 2', 12, 5); book('AP01', 4, 10); book('301', 8, 6); book('104', 5, 5);

  const isFree = (id, a, b) => { const set = BOOKED_DATES[id] || []; return !range(a, b).some(d => set.includes(d)); };
  const season = s => { const md = s.slice(5); const f = SEASONS.find(x => md >= x.from && md <= x.to); return f ? f.key : 'low'; };
  const price = (type, a, b) => { let t = 0; for (const d of range(a, b)) { const p = PRICES[type][season(d)]; if (p == null) return null; t += p; } return t; };
  const fromPrice = type => { const v = Object.values(PRICES[type]).filter(x => x != null); return v.length ? Math.min(...v) : null; };
  const label = (id, lang) => /^\d/.test(id) ? (lang === 'en' ? 'Room ' : 'Soba ') + id : id;
  const short = id => id.startsWith('Studio ') ? 'S' + id.slice(7) : ({ 'Soba Frane': 'FR', Vedrana: 'VE', AP01: 'A1', AP02: 'A2' })[id] || id;

  const EQUIP = {
    hr: ['Klima, grijanje i hlađenje', 'Digitalni TV + SAT', 'Hladnjak', 'Besplatan WiFi', 'Kupaonica s tušem'],
    en: ['Air conditioning, heating and cooling', 'Digital TV + satellite', 'Fridge', 'Free WiFi', 'Bathroom with shower'],
    kitchen: { hr: 'Opremljena kuhinja', en: 'Fitted kitchen' },
    balcony: { hr: 'Balkon', en: 'Balcony' }
  };
  const DIST = {
    hr: [['More i plaža', '10 m'], ['Trgovina', '800 m'], ['Centar grada Paga', '1.700 m'], ['Ljekarna', '1.900 m'], ['Ambulanta', '2.200 m']],
    en: [['Sea and beach', '10 m'], ['Shop', '800 m'], ['Pag town centre', '1,700 m'], ['Pharmacy', '1,900 m'], ['Medical clinic', '2,200 m']]
  };
  const CONTACT = { mobile: '+385915939381', mobileTxt: '+385 91 593 9381', phone: '+38523611359', phoneTxt: '+385 23 611 359', email: 'info@hotel-frane.com', lat: 44.4561184, lng: 15.050268 };
  const wa = (text) => 'https://wa.me/385915939381?text=' + encodeURIComponent(text);
  const viber = 'viber://chat?number=%2B385915939381';

  return { WEB3FORMS_KEY, MIN_NIGHTS, TYPES, ORDER, UNITS, byId, PRICES, SEASONS, EXTRAS, BOOKED_DATES, EQUIP, DIST, CONTACT,
    iso, parse, addDays, fmt, nights, today, range, isFree, price, fromPrice, label, short, wa, viber };
})();
