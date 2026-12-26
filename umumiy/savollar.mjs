import { tanla, telefon, yangiId, kes, pulOqi, TILLAR } from './vosita.mjs';
import { OZGARADI, MATN } from './matn.mjs'; import { bolimTozala, bolimKam, bolimTurlari, kattaTurlari, bolimNamuna } from './bolim.mjs'; import { qolipTop } from './qoliplar.mjs'; import { taqiqCfg } from './taqiq.mjs';
export const TURLAR = {
  dokon: { nom: ["Do'kon", "Магазин", "Shop"], izoh: ["Katalog, savat, buyurtma", "Каталог, корзина, заказы", "Catalog, cart, orders"], qismlar: ['katalog', 'savollar'] },
  navbat: { nom: ["Navbat va yozilish", "Запись по времени", "Bookings"], izoh: ["Kun va soat, eslatma", "День и время, напоминания", "Day and time, reminders"], qismlar: ['yozilish', 'savollar'] },
  ariza: { nom: ["Ariza yig'uvchi", "Сбор заявок", "Request form"], izoh: ["Savol beradi, javob sizga keladi", "Задаёт вопросы, ответы приходят вам", "Asks questions, sends you answers"], qismlar: ['ariza', 'savollar'] },
  maxsus: { nom: ["Aralash bot", "Свой набор", "Custom mix"], izoh: ["Qismlarini o'zingiz tanlaysiz", "Части выбираете сами", "You pick the parts"], qismlar: ['ariza', 'savollar'] },
};
export const QISMLAR = { katalog: ["Katalog va savat", "Каталог и корзина", "Catalog and cart"], yozilish: ["Vaqtga yozilish", "Запись на время", "Time booking"], ariza: ["Ariza", "Заявка", "Request form"], bolimlar: ["Maxsus bo'limlar", "Особые разделы", "Special sections"], savollar: ["Savol va javoblar", "Вопросы и ответы", "Questions and answers"] };
export const RANGLAR = ['#FF5B1F', '#14110F', '#1F8A5B', '#2F5BEA', '#B4286B', '#C98A00'];
const V = (id, ...n) => ({ id, nom: n });
const M = (n, narx, b, t) => ({ n, narx, b, t });
// Soha bo'yicha namunalar: odam noldan yozmaydi, borini tuzatadi
const B = { gul: ["Guldastalar", "Букеты", "Bouquets"], kiy: ["Kiyim", "Одежда", "Clothes"], ovq: ["Taomlar", "Блюда", "Meals"], ich: ["Ichimliklar", "Напитки", "Drinks"], kos: ["Parvarish", "Уход", "Care"], tex: ["Aksessuarlar", "Аксессуары", "Accessories"], bos: ["Mahsulotlar", "Товары", "Products"], sov: ["Sovg'alar", "Подарки", "Gifts"] };
const OLCH = [["S", "S", "S"], ["M", "M", "M"], ["L", "L", "L"]];
export const SOHALAR = {
  dokon: [
    { ...V('gul', "Gul", "Цветы", "Flowers"), b: '💐', m: [M(["15 ta atirgul", "15 роз", "15 roses"], 180000, B.gul), M(["Bahor guldastasi", "Весенний букет", "Spring bouquet"], 240000, B.gul), M(["Yumshoq ayiqcha", "Плюшевый мишка", "Teddy bear"], 120000, B.sov)] },
    { ...V('kiyim', "Kiyim", "Одежда", "Clothes"), b: '👕', m: [M(["Paxta futbolka", "Хлопковая футболка", "Cotton T-shirt"], 95000, B.kiy, OLCH), M(["Jinsi shim", "Джинсы", "Jeans"], 260000, B.kiy, OLCH)] },
    { ...V('ovqat', "Ovqat", "Еда", "Food"), b: '🍔', m: [M(["Lavash", "Лаваш", "Lavash wrap"], 32000, B.ovq, [["Oddiy", "Обычный", "Regular"], ["Achchiq", "Острый", "Spicy"]]), M(["Osh", "Плов", "Plov"], 35000, B.ovq), M(["Kola 0,5", "Кола 0,5", "Cola 0.5"], 9000, B.ich)] },
    { ...V('kosmetika', "Kosmetika", "Косметика", "Cosmetics"), b: '💄', m: [M(["Yuz kremi", "Крем для лица", "Face cream"], 145000, B.kos), M(["Lab balzami", "Бальзам для губ", "Lip balm"], 38000, B.kos)] },
    { ...V('texnika', "Texnika", "Техника", "Electronics"), b: '🎧', m: [M(["Simsiz quloqchin", "Беспроводные наушники", "Wireless earbuds"], 210000, B.tex, [["Oq", "Белые", "White"], ["Qora", "Чёрные", "Black"]]), M(["Quvvatlagich", "Зарядка", "Charger"], 90000, B.tex)] },
    { ...V('boshqa', "Boshqa", "Другое", "Other"), b: '🛍', m: [M(["Birinchi mahsulot", "Первый товар", "First product"], 50000, B.bos), M(["Ikkinchi mahsulot", "Второй товар", "Second product"], 80000, B.bos)] }],
  navbat: [
    { ...V('sartarosh', "Sartaroshxona", "Барбершоп", "Barbershop"), b: '💈', x: [[["Soch olish", "Стрижка", "Haircut"], 60000, 45], [["Soqol olish", "Бритьё", "Shave"], 40000, 30], [["Soch va soqol", "Стрижка и борода", "Hair and beard"], 90000, 60]] },
    { ...V('salon', "Go'zallik saloni", "Салон красоты", "Beauty salon"), b: '💅', x: [[["Manikyur", "Маникюр", "Manicure"], 100000, 60], [["Soch turmagi", "Укладка", "Hair styling"], 150000, 60]] },
    { ...V('shifokor', "Shifokor", "Врач", "Doctor"), b: '🩺', x: [[["Ko'rik", "Приём", "Check-up"], 150000, 30], [["Qayta ko'rik", "Повторный приём", "Follow-up"], 80000, 20]] },
    { ...V('avto', "Avtoservis", "Автосервис", "Car service"), b: '🔧', x: [[["Moy almashtirish", "Замена масла", "Oil change"], 80000, 30], [["Diagnostika", "Диагностика", "Diagnostics"], 100000, 60]] },
    { ...V('dars', "Dars, maslahat", "Уроки, консультации", "Lessons, advice"), b: '🎓', x: [[["Sinov darsi", "Пробный урок", "Trial lesson"], 0, 60], [["Maslahat", "Консультация", "Consultation"], 120000, 60]] },
    { ...V('boshqa', "Boshqa", "Другое", "Other"), b: '📅', x: [[["Birinchi xizmat", "Первая услуга", "First service"], 50000, 60]] }],
  ariza: [
    { ...V('kurs', "Kursga yozilish", "Запись на курс", "Course sign-up"), b: '🎓', f: [['matn', ["Ism va familiyangiz?", "Ваше имя и фамилия?", "Your full name?"]], ['tanlov', ["Qaysi kurs kerak?", "Какой курс нужен?", "Which course?"], [["Ingliz tili", "Английский", "English"], ["Matematika", "Математика", "Maths"], ["Dasturlash", "Программирование", "Coding"]]], ['telefon', ["Telefon raqamingiz?", "Ваш телефон?", "Your phone number?"]]] },
    { ...V('tamir', "Ta'mir, usta", "Ремонт, мастер", "Repairs"), b: '🛠', f: [['matn', ["Nima buzildi?", "Что сломалось?", "What is broken?"]], ['rasm', ["Rasmini yuboring", "Пришлите фото", "Send a photo"], null, 1], ['joylashuv', ["Qayerga boramiz?", "Куда приехать?", "Where should we come?"]], ['telefon', ["Telefon raqamingiz?", "Ваш телефон?", "Your phone number?"]]] },
    { ...V('ish', "Ishga qabul", "Приём на работу", "Job applications"), b: '💼', f: [['matn', ["Ism va familiyangiz?", "Ваше имя и фамилия?", "Your full name?"]], ['raqam', ["Yoshingiz nechada?", "Сколько вам лет?", "How old are you?"]], ['matn', ["Tajribangiz haqida yozing", "Расскажите об опыте", "Tell us about your experience"]], ['telefon', ["Telefon raqamingiz?", "Ваш телефон?", "Your phone number?"]]] },
    { ...V('boshqa', "Boshqa", "Другое", "Other"), b: '📝', f: [['matn', ["Ismingiz?", "Ваше имя?", "Your name?"]], ['matn', ["Nima kerak?", "Что вам нужно?", "What do you need?"]], ['telefon', ["Telefon raqamingiz?", "Ваш телефон?", "Your phone number?"]]] }],
};
SOHALAR.maxsus = SOHALAR.ariza;

export function yangiBot(tur, til = 'uz') {
  const c = { tur, soha: null, qismlar: [...TURLAR[tur].qismlar], nom: '', tillar: [til], egaTil: til, ohang: 's', haqida: '', telefon: '', manzil: '', ishVaqti: '', belgi: '', rang: RANGLAR[0], matnlar: {}, savollar: [], bolimlar: [], obuna: '',
    dokon: { mahsulotlar: [], yetkazish: 'pullik', yetNarx: 20000, bepulDan: 0, olibKetish: true, engKam: 0, karta: '', kartaEga: '', promolar: [] },
    navbat: { xizmatlar: [], ustalar: [], qadam: 30, oldinKun: 14, qolda: false, eslatma: true }, ariza: { maydonlar: [] } };
  sohaQoy(c, SOHALAR[tur][0].id, til); c.soha = null; c.nom = ''; return c;
}
export function sohaQoy(c, id, til) {
  const t = x => tanla(x, til), s = SOHALAR[c.tur].find(x => x.id === id) || SOHALAR[c.tur].at(-1); c.soha = s.id; c.belgi = s.b;
  const dm = SOHALAR.dokon.find(x => x.id === id) || (s.m ? s : SOHALAR.dokon.at(-1)), nx = SOHALAR.navbat.find(x => x.id === id) || (s.x ? s : SOHALAR.navbat.at(-1)), af = s.f ? s : SOHALAR.ariza.at(-1);
  if (c.dokon.mahsulotlar.every(m => m.namuna)) c.dokon.mahsulotlar = dm.m.map(m => ({ id: yangiId(), nom: t(m.n), narx: m.narx, bolim: t(m.b), tavsif: '', rasm: null, qoldiq: null, turlar: (m.t || []).map(v => ({ id: yangiId(), nom: t(v), narx: 0, qoldiq: null })), namuna: true }));
  if (c.navbat.xizmatlar.every(m => m.namuna)) c.navbat.xizmatlar = nx.x.map(([n, narx, daqiqa]) => ({ id: yangiId(), nom: t(n), narx, daqiqa, namuna: true }));
  if (!c.navbat.ustalar.length) c.navbat.ustalar = [{ id: yangiId(), ism: t(["Men", "Я", "Me"]), kunlar: [1, 2, 3, 4, 5, 6], dan: '09:00', gacha: '19:00' }];
  if (c.ariza.maydonlar.every(m => m.namuna)) c.ariza.maydonlar = af.f.map(([tur, sv, var_, ix]) => ({ id: yangiId(), tur, savol: t(sv), variantlar: (var_ || []).map(t), ixtiyoriy: !!ix, namuna: true }));
  return c;
}

const q = (id, tez, tur, savol, izoh, x = {}) => ({ id, tez, tur, savol, izoh, ...x });
const Q = (...a) => c => a.some(k => c.qismlar.includes(k));
// Savollar. ber(c) - hozirgi qiymat, ol(c, v) - javobni botga qo'yish
export const SAVOLLAR = [
  q('qismlar', 1, 'kop', ["Bot nimalarni qilsin?", "Что должен уметь бот?", "What should the bot do?"], ["Bir nechtasini tanlang", "Можно выбрать несколько", "Pick one or more"], { faqat: c => c.tur === 'maxsus', variantlar: () => Object.entries(QISMLAR).map(([id, nom]) => ({ id, nom })), ber: c => c.qismlar, ol: (c, v) => { c.qismlar = v.length ? v : ['ariza']; } }),
  q('soha', 1, 'tanlov', ["Qaysi soha?", "Какая сфера?", "What field are you in?"], ["Shunga mos namunalar qo'yaman, keyin o'zgartirasiz", "Подставлю подходящие примеры, потом поменяете", "I'll add matching samples, you can edit them"], { faqat: c => c.tur !== 'maxsus' || Q('katalog', 'yozilish', 'ariza')(c), variantlar: c => SOHALAR[c.tur].map(s => ({ id: s.id, nom: s.nom, b: s.b })), ber: c => c.soha, ol: (c, v, til) => sohaQoy(c, v, til) }),
  q('nom', 1, 'matn', ["Botingiz nomi nima?", "Как назвать бота?", "What's your bot called?"], ["Mijozlar shu nomni ko'radi", "Это имя увидят клиенты", "Customers will see this name"], { kerak: 1, max: 60, orin: ["Masalan: Lola gullari", "Например: Цветы Лола", "Example: Lola Flowers"], ber: c => c.nom, ol: (c, v) => { c.nom = v.trim(); } }),
  q('mahsulotlar', 1, 'mahsulotlar', ["Nima sotasiz?", "Что продаёте?", "What do you sell?"], ["Namunalarni o'zingiznikiga almashtiring. Hozir 2-3 tasi yetadi", "Замените примеры своими. Для начала хватит 2-3", "Replace the samples with yours. 2-3 is enough for now"], { faqat: Q('katalog') }),
  q('yetkazish', 1, 'yetkazish', ["Yetkazib berasizmi?", "Доставляете?", "Do you deliver?"], null, { faqat: Q('katalog') }),
  q('karta', 1, 'karta', ["Pul qaysi kartaga tushsin?", "На какую карту принимать оплату?", "Which card should payments go to?"], ["Xaridor shu kartaga to'lab, chekini botga yuboradi. Karta parolini hech qachon yozmang", "Покупатель платит на эту карту и присылает чек. Никогда не вводите ПИН-код", "Buyers pay to this card and send the receipt. Never enter your PIN"], { faqat: Q('katalog'), otkaz: ["Kartasiz, o'zim bog'lanaman", "Без карты, свяжусь сам", "No card, I'll contact them"] }),
  q('xizmatlar', 1, 'xizmatlar', ["Qanday xizmatlar bor?", "Какие услуги?", "Which services do you offer?"], ["Nomi, narxi va necha daqiqa ketishi", "Название, цена и длительность", "Name, price and duration"], { faqat: Q('yozilish') }),
  q('ustalar', 1, 'ustalar', ["Kim qabul qiladi va qachon?", "Кто принимает и когда?", "Who works and when?"], ["Har kimning o'z kuni va soati bo'ladi", "У каждого свои дни и часы", "Everyone has their own days and hours"], { faqat: Q('yozilish') }),
  q('maydonlar', 1, 'maydonlar', ["Bot odamdan nimalarni so'rasin?", "Что бот должен спросить?", "What should the bot ask?"], ["Savollar shu tartibda beriladi", "Вопросы зададутся в этом порядке", "Questions are asked in this order"], { faqat: Q('ariza') }),
  q('bolimlar', 1, 'bolimlar', ["Botning bo'limlari", "Разделы бота", "Bot sections"], ["Har birini ochib, o'zingizga moslang", "Откройте и настройте каждый", "Open each one and make it yours"], { faqat: Q('bolimlar') }),
  q('aloqa', c => !c.qismlar.includes('katalog'), 'aloqa', ["Sizni qanday topishadi?", "Как вас найти?", "How can people reach you?"], ["Bo'sh qoldirsangiz ham bo'ladi", "Можно оставить пустым", "You can leave this empty"], {}),
  q('ohang', 1, 'tanlov', ["Bot qanday gapirsin?", "Как бот должен общаться?", "How should the bot talk?"], ["Yondagi botda salomiga qarang", "Посмотрите на приветствие рядом", "Watch the greeting change next to this"], { variantlar: () => [{ id: 's', nom: ["Samimiy", "Дружелюбно", "Friendly"], izoh: ["Nima qilamiz?", "Чем помочь?", "What would you like to do?"] }, { id: 'r', nom: ["Rasmiy", "Официально", "Formal"], izoh: ["Kerakli bo'limni tanlang.", "Выберите нужный раздел.", "Please choose a section."] }, { id: 'q', nom: ["Quvnoq", "Весело", "Playful"], izoh: ["Qani, boshladikmi?", "Ну что, начнём?", "Shall we start?"] }], ber: c => c.ohang, ol: (c, v) => { c.ohang = v; } }),
  q('tillar', 0, 'kop', ["Bot qaysi tillarda gapirsin?", "На каких языках говорит бот?", "Which languages should it speak?"], ["Bir nechta bo'lsa, mijozning o'zi tanlaydi", "Если несколько, клиент выберет сам", "With several, the customer chooses"], { variantlar: () => [{ id: 'uz', nom: ["O'zbekcha", "Узбекский", "Uzbek"] }, { id: 'ru', nom: ["Ruscha", "Русский", "Russian"] }, { id: 'en', nom: ["Inglizcha", "Английский", "English"] }], ber: c => c.tillar, ol: (c, v) => { c.tillar = v.length ? TILLAR.filter(t => v.includes(t)) : ['uz']; } }),
  q('haqida', 0, 'matn', ["O'zingiz haqingizda bir gap yozing", "Одно предложение о вас", "One sentence about you"], ["Salomlashuvda va aloqa bo'limida chiqadi", "Появится в приветствии и контактах", "Shown in the greeting and contacts"], { max: 200, orin: ["Masalan: Toshkent bo'ylab yangi gullar", "Например: Свежие цветы по Ташкенту", "Example: Fresh flowers across Tashkent"], ber: c => c.haqida, ol: (c, v) => { c.haqida = v.trim(); } }),
  q('ishVaqti', 0, 'tanlov', ["Ish vaqtingiz qanday?", "Какой у вас график?", "What are your hours?"], null, { variantlar: () => [['09:00–18:00'], ['09:00–21:00'], ['10:00–22:00'], ['24/7'], ['', "Ko'rsatmayman", "Не показывать", "Don't show"]].map(([id, ...n]) => ({ id, nom: n.length ? n : [id, id, id] })), ber: c => c.ishVaqti, ol: (c, v) => { c.ishVaqti = v; } }),
  q('bepulDan', 0, 'narx', ["Qanchadan oshsa yetkazish bepul?", "От какой суммы доставка бесплатна?", "Free delivery above what amount?"], ["Bunday shart bo'lmasa, bo'sh qoldiring", "Если такого нет, оставьте пустым", "Leave empty if there's no such rule"], { faqat: c => Q('katalog')(c) && c.dokon.yetkazish === 'pullik', ber: c => c.dokon.bepulDan, ol: (c, v) => { c.dokon.bepulDan = v || 0; } }),
  q('engKam', 0, 'narx', ["Eng kam buyurtma qancha?", "Минимальная сумма заказа?", "What's the minimum order?"], ["Chegara bo'lmasa, bo'sh qoldiring", "Если нет минимума, оставьте пустым", "Leave empty for no minimum"], { faqat: Q('katalog'), ber: c => c.dokon.engKam, ol: (c, v) => { c.dokon.engKam = v || 0; } }),
  q('promolar', 0, 'promolar', ["Promokod kerakmi?", "Нужны промокоды?", "Any promo codes?"], ["Muddati va necha marta ishlashini belgilaysiz", "Можно задать срок и количество", "Set an end date and a usage limit"], { faqat: Q('katalog') }),
  q('qolda', 0, 'tanlov', ["Yozilishni kim tasdiqlaydi?", "Кто подтверждает запись?", "Who confirms bookings?"], null, { faqat: Q('yozilish'), variantlar: () => [{ id: false, nom: ["Botning o'zi", "Сам бот", "The bot"], izoh: ["Bo'sh vaqtni tanladi, joy uniki", "Выбрал свободное время, место его", "Pick a free time and it's booked"] }, { id: true, nom: ["Men", "Я", "I do"], izoh: ["Har birini tugma bilan tasdiqlaysiz", "Подтверждаете каждую кнопкой", "You approve each one with a button"] }], ber: c => c.navbat.qolda, ol: (c, v) => { c.navbat.qolda = v; } }),
  q('oldinKun', 0, 'tanlov', ["Necha kun oldin yozilish mumkin?", "За сколько дней можно записаться?", "How far ahead can people book?"], null, { faqat: Q('yozilish'), variantlar: () => [[7, "1 hafta", "1 неделя", "1 week"], [14, "2 hafta", "2 недели", "2 weeks"], [30, "1 oy", "1 месяц", "1 month"]].map(([id, ...nom]) => ({ id, nom })), ber: c => c.navbat.oldinKun, ol: (c, v) => { c.navbat.oldinKun = v; } }),
  q('eslatma', 0, 'tanlov', ["Mijozga eslatib turaylikmi?", "Напоминать клиентам?", "Send reminders?"], ["Bir kun va bir soat oldin yozadi", "За день и за час", "One day and one hour before"], { faqat: Q('yozilish'), variantlar: () => [{ id: true, nom: ["Ha, eslatsin", "Да", "Yes"] }, { id: false, nom: ["Kerak emas", "Не нужно", "No"] }], ber: c => c.navbat.eslatma, ol: (c, v) => { c.navbat.eslatma = v; } }),
  q('savollar', 0, 'savollar', ["Odamlar sizdan ko'p nimani so'raydi?", "Что у вас чаще всего спрашивают?", "What do people often ask you?"], ["Bot o'zi javob beradi", "Бот ответит сам", "The bot will answer these"], { faqat: Q('savollar') }),
  q('obuna', 0, 'matn', ["Kanalga obuna shart bo'lsinmi?", "Нужна подписка на канал?", "Require a channel subscription?"], ["Kanal nomini yozing, kerak bo'lmasa bo'sh qoldiring. Botni kanalga admin qiling.", "Укажите канал или оставьте пустым. Сделайте бота админом канала.", "Enter a channel or leave it empty. Make the bot an admin there."], { max: 33, orin: ["@kanal", "@kanal", "@channel"], ber: c => c.obuna || '', ol: (c, v) => { c.obuna = v; } }),
  q('belgi', 0, 'belgi', ["Botning belgisi qanday bo'lsin?", "Какой будет значок бота?", "What should the bot icon look like?"], ["Shu rasm botingizga o'zi qo'yiladi", "Эта картинка поставится боту сама", "This picture is set on your bot for you"], {}),
];
export const savollarUchun = (c, toliq) => SAVOLLAR.filter(s => (!s.faqat || s.faqat(c)) && (toliq || (typeof s.tez === 'function' ? s.tez(c) : s.tez)));

// ---------- tozalash: serverga har qanday narsa kelishi mumkin ----------
const str = (v, n) => kes(typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim() : '', n);
const son = (v, a, b, d = a) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const id = (v, bor) => { let x = /^[a-z0-9]{1,12}$/.test(v) ? v : yangiId(); while (bor.has(x)) x = yangiId(); bor.add(x); return x; };
const qol = v => v === null || v === undefined || v === '' ? null : son(v, 0, 1e6);
const arr = (v, n) => Array.isArray(v) ? v.filter(x => x && typeof x === 'object').slice(0, n) : [];
const hhmm = (v, d) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) || v === '24:00' ? v : d;
const rasm = r => typeof r === 'string' && (/^fayl:[a-z0-9]+\.jpg$/.test(r) || (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r) && r.length < 6e5)) ? r : null;
export function tozala(x) {
  if (!x || typeof x !== 'object') x = {};
  const tur = TURLAR[x.tur] ? x.tur : 'ariza', d = x.dokon || {}, n = x.navbat || {}, bor = new Set(), til = v => TILLAR.includes(v);
  const c = { tur, soha: str(x.soha, 20) || null, qismlar: Object.keys(QISMLAR).filter(k => Array.isArray(x.qismlar) && x.qismlar.includes(k)), nom: str(x.nom, 60), tillar: TILLAR.filter(t => Array.isArray(x.tillar) && x.tillar.includes(t)), egaTil: til(x.egaTil) ? x.egaTil : 'uz', ohang: 'srq'.includes(x.ohang) && x.ohang ? x.ohang : 's', haqida: str(x.haqida, 200), telefon: telefon(x.telefon) || '', manzil: str(x.manzil, 200), sayt: /^https?:\/\/[^\s"'<>]{4,200}$/.test(x.sayt) ? x.sayt : '', ishVaqti: str(x.ishVaqti, 40), belgi: str(x.belgi, 4), rang: /^#[0-9a-f]{6}$/i.test(x.rang) ? x.rang : RANGLAR[0], logo: son(x.logo, 0, 7), logoRasm: rasm(x.logoRasm), logoTayyor: rasm(x.logoTayyor), banner: rasm(x.banner), bannerYoq: !!x.bannerYoq, matnlar: {} };
  if (!c.tillar.length) c.tillar = ['uz']; if (!c.qismlar.length) c.qismlar = [...TURLAR[tur].qismlar];
  for (const k of OZGARADI) for (const t of TILLAR) { const v = str(x.matnlar?.[k]?.[t], k.startsWith('b_') ? 40 : 600); if (v) (c.matnlar[k] ||= {})[t] = v; }
  { const o = str(x.obuna, 60).replace(/^(https?:\/\/)?t\.me\//i, '').replace(/^@/, ''); c.obuna = /^[a-z]\w{4,31}$/i.test(o) ? '@' + o : ''; } { const s = new Set(); c.bolimlar = arr(x.bolimlar, 12).map(b => bolimTozala(b, s)).filter(Boolean); }
  c.savollar = arr(x.savollar, 30).map(s => ({ s: str(s.s, 200), j: str(s.j, 1500) })).filter(s => s.s && s.j);
  c.dokon = { mahsulotlar: arr(d.mahsulotlar, 500).map(m => ({ id: id(m.id, bor), nom: str(m.nom, 100), narx: son(m.narx, 0, 1e10), bolim: str(m.bolim, 40), tavsif: str(m.tavsif, 600), rasm: rasm(m.rasm), qoldiq: qol(m.qoldiq), turlar: arr(m.turlar, 20).map(t => ({ id: id(t.id, bor), nom: str(t.nom, 40), narx: son(t.narx, 0, 1e10, 0), qoldiq: qol(t.qoldiq) })).filter(t => t.nom), ...(m.yashirin ? { yashirin: true } : {}), ...(m.namuna ? { namuna: true } : {}) })).filter(m => m.nom),
    yetkazish: ['pullik', 'bepul', 'yoq'].includes(d.yetkazish) ? d.yetkazish : 'yoq', yetNarx: son(d.yetNarx, 0, 1e9), bepulDan: son(d.bepulDan, 0, 1e10), olibKetish: !!d.olibKetish || d.yetkazish === 'yoq', engKam: son(d.engKam, 0, 1e10), karta: /^\d{16}$/.test(String(d.karta || '').replace(/\s/g, '')) ? String(d.karta).replace(/\s/g, '') : '', kartaEga: str(d.kartaEga, 60),
    promolar: arr(d.promolar, 50).map(p => ({ kod: str(p.kod, 20).toUpperCase().replace(/\s/g, ''), turi: p.turi === '%' ? '%' : 'som', qiymat: son(p.qiymat, 0, p.turi === '%' ? 100 : 1e9), gacha: /^\d{4}-\d\d-\d\d$/.test(p.gacha) ? p.gacha : '', soni: son(p.soni, 0, 1e6) })).filter(p => p.kod && p.qiymat) };
  c.navbat = { xizmatlar: arr(n.xizmatlar, 40).map(s => ({ id: id(s.id, bor), nom: str(s.nom, 80), narx: son(s.narx, 0, 1e10), daqiqa: son(s.daqiqa, 5, 600, 60), ...(s.namuna ? { namuna: true } : {}) })).filter(s => s.nom) };
  c.navbat.ustalar = arr(n.ustalar, 30).map(u => ({ id: id(u.id, bor), ism: str(u.ism, 60), kunlar: [1, 2, 3, 4, 5, 6, 7].filter(k => Array.isArray(u.kunlar) && u.kunlar.includes(k)), dan: hhmm(u.dan, '09:00'), gacha: hhmm(u.gacha, '18:00'), xizmatlar: Array.isArray(u.xizmatlar) ? u.xizmatlar.filter(z => c.navbat.xizmatlar.some(s => s.id === z)) : [] })).filter(u => u.ism);
  Object.assign(c.navbat, { qadam: [10, 15, 20, 30, 60].includes(n.qadam) ? n.qadam : 30, oldinKun: son(n.oldinKun, 1, 60, 14), qolda: !!n.qolda, eslatma: n.eslatma !== false });
  c.ariza = { maydonlar: arr(x.ariza?.maydonlar, 20).map(m => ({ id: id(m.id, bor), tur: ['matn', 'telefon', 'raqam', 'tanlov', 'rasm', 'joylashuv'].includes(m.tur) ? m.tur : 'matn', savol: str(m.savol, 200), variantlar: (Array.isArray(m.variantlar) ? m.variantlar : []).map(v => str(v, 60)).filter(Boolean).slice(0, 20), ixtiyoriy: !!m.ixtiyoriy, ...(m.namuna ? { namuna: true } : {}) })).filter(m => m.savol).map(m => m.tur === 'tanlov' && m.variantlar.length < 2 ? { ...m, tur: 'matn' } : m) };
  return c;
}
// Ishga tushirishdan oldin nima yetishmaydi
export function kamchilik(c) {
  const k = [], b = q => c.qismlar.includes(q);
  if (taqiqCfg(c)) k.push({ id: 'nom', og: 1, taqiq: true, m: ["Bunday bot yarata olmaymiz.", "Такого бота создать не можем.", "We can't create this bot."] });
  if (b('bolimlar')) { const y = (c.bolimlar || []).find(bolimKam); if (y || !c.bolimlar?.length) k.push({ id: 'bolimlar', og: 1, m: y?.tur === 'vip' ? [`"${y.nom}": to'lov uchun kartangizni yozing`, `«${y.nom}»: укажите карту для оплаты`, `"${y.nom}": add your card for payments`] : y ? [`"${y.nom}" bo'limini to'ldiring`, `Заполните раздел «${y.nom}»`, `Fill in the "${y.nom}" section`] : ["Kamida bitta bo'lim qo'shing", "Добавьте хотя бы один раздел", "Add at least one section"] }); if ((c.bolimlar || []).some(x => x.namuna)) k.push({ id: 'bolimlar', m: ["Bo'limlarda namuna matn turibdi, o'zingiznikini yozing", "В разделах остались примеры, замените их своими", "The sections still have sample text, replace it with yours"] }); }
  if (!c.nom) k.push({ id: 'nom', og: 1, m: ["Botga nom bering", "Дайте боту имя", "Give the bot a name"] });
  if (b('katalog') && !c.dokon.mahsulotlar.length) k.push({ id: 'mahsulotlar', og: 1, m: ["Kamida bitta mahsulot qo'shing", "Добавьте хотя бы один товар", "Add at least one product"] });
  if (b('yozilish') && !c.navbat.xizmatlar.length) k.push({ id: 'xizmatlar', og: 1, m: ["Kamida bitta xizmat qo'shing", "Добавьте хотя бы одну услугу", "Add at least one service"] });
  if (b('yozilish') && !c.navbat.ustalar.some(u => u.kunlar.length && u.dan < u.gacha)) k.push({ id: 'ustalar', og: 1, m: ["Ish kuni va soatini belgilang", "Укажите рабочие дни и часы", "Set working days and hours"] });
  if (b('ariza') && !c.ariza.maydonlar.length) k.push({ id: 'maydonlar', og: 1, m: ["Kamida bitta savol qo'shing", "Добавьте хотя бы один вопрос", "Add at least one question"] });
  if (b('katalog') && c.dokon.mahsulotlar.some(m => m.namuna)) k.push({ id: 'mahsulotlar', m: ["Namuna mahsulotlar turibdi, ularni almashtiring yoki o'chiring", "Остались товары-примеры: замените или удалите их", "Sample products are still there: replace or delete them"] });
  if (b('yozilish') && c.navbat.xizmatlar.some(m => m.namuna)) k.push({ id: 'xizmatlar', m: ["Namuna xizmatlar turibdi, narxini tekshiring", "Остались услуги-примеры, проверьте цены", "Sample services are still there, check the prices"] });
  if (b('katalog') && !c.dokon.karta) k.push({ id: 'karta', m: ["Karta yo'q: to'lovni o'zingiz kelishasiz", "Карта не указана: об оплате договариваетесь сами", "No card: you'll arrange payment yourself"] });
  return k;
}

// ---------- g'oyani tushunish ----------
const KAL = {
  katalog: /do'?kon|sot|mahsulot|buyurtma|katalog|savat|zakaz|yetkaz|magazin|магазин|прода|товар|заказ|достав|корзин|shop|store|sell|order|deliver|product/i,
  yozilish: /navbat|yozil|qabul|jadval|bron|soat|sartarosh|salon|shifokor|stomatolog|klinika|avtoservis|запис|брон|барбер|салон|врач|стоматолог|клиник|автосерв|book|appoint|barber|salon|doctor|clinic|dentist/i,
  ariza: /ariza|anketa|so'rovnoma|ro'yxat|yig'|kurs|ishga|vakansiya|murojaat|shikoyat|заявк|анкет|опрос|курс|ваканс|жалоб|обращен|form|request|apply|survey|sign.?up|course|job/i,
};
const SOHA_KAL = [['gul', /gul|guldasta|цвет|букет|flower/i], ['kiyim', /kiyim|libos|ko'ylak|poyabzal|oyoq|одежд|обув|cloth|shoe|wear/i], ['ovqat', /ovqat|taom|osh\b|lavash|kafe|restoran|fast.?food|pitsa|tort|shirinlik|non\b|еда|кафе|ресторан|пицц|торт|food|cafe|pizza|cake|restaurant/i], ['kosmetika', /kosmetika|atir|krem|космет|парфюм|cosmet|perfume/i], ['texnika', /texnika|telefon do|quloqchin|gadjet|kompyuter do|техник|наушник|гаджет|electronic|gadget/i], ['sartarosh', /sartarosh|barber|soch|барбер|парикмах/i], ['salon', /salon|manik|go'zallik|kosmetolog|маник|красот|beauty|nail/i], ['shifokor', /shifokor|doktor|klinika|stomatolog|tish|врач|клиник|зуб|doctor|dentist|clinic/i], ['avto', /avtoservis|mashina|moy\b|avto|авто|машин|car\b/i], ['dars', /repetitor|dars|maslahat|репетитор|урок|консульт|lesson|tutor/i], ['kurs', /kurs|o'quv markaz|курс|учебн|course/i], ['tamir', /ta'?mir|usta|santexnik|elektrik|ремонт|мастер|сантех|repair|plumb/i], ['ish', /ishga|vakansiya|xodim|rezyume|ваканс|резюме|работ|job|hiring/i]];
const KEYIN = /video|dublyaj|musiqa|qo'shiq|yuklab|yuklovchi|музык|скачив|music|download/i; // Botxona media fayl bilan ishlamaydi
// Qismlar va soha ma'lum bo'lsa, botni tayyor bo'laklardan yig'adi. Qoida ham, AI ham shu yerdan o'tadi
export function yigQismdan(q, soha, til) {
  const tur = q.length === 1 ? { katalog: 'dokon', yozilish: 'navbat', ariza: 'ariza' }[q[0]] || 'maxsus' : 'maxsus'; // bir nechta qism aralashsa - maxsus
  const c = yangiBot(tur, til); if (q.length) c.qismlar = Object.keys(QISMLAR).filter(k => q.includes(k) || k === 'savollar');
  if (soha) { const bor = SOHALAR[tur].some(x => x.id === soha); sohaQoy(c, soha, til); if (!bor) c.soha = null; } return c;
}
const olib = (q, k) => { const i = q.indexOf(k); if (i >= 0) q.splice(i, 1); };
export const sohaTop = s => SOHA_KAL.find(([, r]) => r.test(String(s).replace(/[‘’ʻʼ`]/g, "'")))?.[0] || null;
export function goyaTushun(s, til = 'uz') {
  s = String(s).slice(0, 500).replace(/[‘’ʻʼ`]/g, "'");
  s = s.replace(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/gi, ' '); // havoladagi so'zlar g'oya emas
  const q = Object.keys(KAL).filter(k => KAL[k].test(s)); let soha = SOHA_KAL.find(([, r]) => r.test(s))?.[0] || null;
  if (soha && !q.length) q.push(SOHALAR.dokon.some(x => x.id === soha) ? 'katalog' : SOHALAR.navbat.some(x => x.id === soha) ? 'yozilish' : 'ariza');
  const kt = kattaTurlari(s), bt = bolimTurlari(s); if (bt.length) { if (!/ariza|anketa|заявк|анкет|request|apply/i.test(s)) olib(q, 'ariza'); if (!/navbat|yozil|bron|запис|book|appoint/i.test(s)) olib(q, 'yozilish'); if (!/do'?kon|sot|buyurtma|магазин|прода|shop|sell/i.test(s)) olib(q, 'katalog'); if (kt.length && !/do'?kon|mahsulot|магазин|товар|shop|product/i.test(s)) olib(q, 'katalog'); q.push('bolimlar'); }
  const tq = kt.length ? [] : qolipTop(s, til, bt); if (tq.length) { const c = yigQismdan(['bolimlar'], null, til); c.belgi = tq[0].belgi; c.bolimlar = tq; return { cfg: tozala(c), tushundi: true, keyin: false, qolip: tq[0].yum ? 'yum' : 'aniq' }; }
  // "Gullar nomini topish o'yini" gul do'koni emas: o'yinning mavzusi soha hisoblanmaydi
  if (!bt.length && !kt.length && /(?:topish|bilim|savol|mashq)\S* o'yin|o'yini?(?:[,\s]+(?:bot\S*|kerak|ball\S*|reyting\S*|va|bilan))*\W*$|викторин|игр[аыу] (?:на|про|угад)|\b(?:quiz|trivia) /i.test(s) && !/do'?kon|sot|klub|bron|buyurtma|магазин|прода|клуб|заказ|shop|sell|club|book/i.test(s)) return { cfg: yigQismdan([], null, til), tushundi: false, keyin: false };
  const c = yigQismdan(q, soha, til); if (bt.length) { c.bolimlar = bt.slice(0, 6).map(t => bolimNamuna(t, til)); if (kt.length && !soha) c.belgi = { fayl: '📁', vip: '🔒', guruh: '🛡', elon: '📢', tarjima: '🌍', musiqa: '🎵', video: '🎬' }[kt[0]]; }
  // Faylini yuklab berish yo'q: buni ochiq aytamiz, o'rniga bot nima qilishini ko'rsatamiz
  const imk = /yukla|скач|download|chiqar|выда/i.test(s) && kt.includes('video') ? ["videoni fayl qilib yuklab berish: YouTube, Instagram va TikTok qoidalari bunga ruxsat bermaydi. Bot videoni nomi va pleyeri bilan suhbatda ko'rsatadi.", "скачивать видео файлом: правила YouTube, Instagram и TikTok это запрещают. Бот покажет видео с названием и плеером прямо в чате.", "download the video as a file: YouTube, Instagram and TikTok don't allow it. The bot shows the video with its title and player in the chat."] : kt.includes('musiqa') ? ["to'liq qo'shiqni fayl qilib berish: mualliflik huquqi himoyalangan. Bot qo'shiqni topadi, 30 soniyasini eshittiradi va to'lig'iga havola beradi.", "отправлять песню целиком файлом: её защищает авторское право. Бот найдёт песню, даст послушать 30 секунд и ссылку на полную версию.", "send the full song as a file: it's protected by copyright. The bot finds the song, plays 30 seconds and links to the full version."] : null;
  const nom = s.match(/["«“]([^"»”]{2,40})["»”]/)?.[1]; if (nom) c.nom = nom;
  return { cfg: c, tushundi: q.length > 0, ...(imk ? { imkonsiz: tanla(imk, til) } : {}), keyin: !kt.length && KEYIN.test(s) && !/do'?kon|sot|ta'?mir/i.test(s) };
}

// ---------- yozib tahrirlash: "yetkazish narxini 20 ming qil" ----------
const norm = s => String(s).toLowerCase().replace(/[‘’ʻʼ`]/g, "'").replace(/\s+/g, ' ').trim();
export function buyruq(cfg, matni) {
  const s = norm(matni), c = structuredClone(cfg), ok = (nima, eski, yangi) => ({ cfg: tozala(c), nima, eski, yangi });
  const tirnoq = matni.match(/["«“]([^"»”]+)["»”]/)?.[1], narx = /\d/.test(s) ? pulOqi(s.replace(/\d{4}-\d\d-\d\d/, '').replace(/^.*?(?=\d[\d ]*\s*(ming|mln|тыс|млн|so'm|сум|k\b))/, '')) : null;
  const olib = /(o'chir|olib tashla|yo'q qil|удали|убери|delete|remove)/.test(s), qosh = /(qo'sh|добав|add)/.test(s);
  const topa = r => { let e = null; for (const x of r) { const n = norm(x.nom || x.ism); if (s.includes(n) && (!e || n.length > norm(e.nom || e.ism).length)) e = x; } return e; };
  const D = c.dokon, N = c.navbat, kat = c.qismlar.includes('katalog'), yz = c.qismlar.includes('yozilish');
  if (kat && /yetkaz|достав|deliver/.test(s)) {
    if (/bepul|бесплат|free/.test(s) && !narx) { const e = D.yetkazish; D.yetkazish = 'bepul'; return ok('yetkazish', e, 'bepul'); }
    if (/bepul|бесплат|free/.test(s) && narx) { const e = D.bepulDan; D.bepulDan = narx; D.yetkazish = 'pullik'; return ok('bepulDan', e, narx); }
    if (olib) { const e = D.yetkazish; D.yetkazish = 'yoq'; D.olibKetish = true; return ok('yetkazish', e, 'yoq'); }
    if (narx !== null) { const e = D.yetNarx; D.yetNarx = narx; D.yetkazish = 'pullik'; return ok('yetNarx', e, narx); }
  }
  if (kat && /(eng kam|minimal|миним|minimum)/.test(s) && narx !== null) { const e = D.engKam; D.engKam = narx; return ok('engKam', e, narx); }
  const kar = s.replace(/\s/g, '').match(/\d{16}/); if (kat && kar) { const e = D.karta; D.karta = kar[0]; return ok('karta', e, kar[0]); }
  const tel = /telefon|raqam|номер|телефон|phone/.test(s) && telefon(s.replace(/[^\d+]/g, '')); if (tel) { const e = c.telefon; c.telefon = tel; return ok('telefon', e, tel); }
  const vq = s.match(/(\d{1,2})(?::(\d\d))?\s*(?:dan|-|–|до|to|с)\s*(\d{1,2})(?::(\d\d))?/);
  if (vq && /ish vaqt|soat|график|время|работ|hours/.test(s) && +vq[1] < 24 && +vq[3] <= 24) {
    const f = (a, b) => String(a).padStart(2, '0') + ':' + (b || '00'), dan = f(vq[1], vq[2]), gacha = f(vq[3], vq[4]), e = c.ishVaqti; c.ishVaqti = `${dan}–${gacha}`;
    if (yz) { const u = topa(N.ustalar); for (const x of u ? [u] : N.ustalar) { x.dan = dan; x.gacha = gacha; } } return ok('ishVaqti', e, c.ishVaqti);
  }
  if (/\b(nom|ism)|назван|имя|\bname/.test(s) && tirnoq) { const e = c.nom; c.nom = tirnoq; return ok('nom', e, tirnoq); }
  if (/salom|привет|greeting/.test(s) && tirnoq) { const e = ''; for (const t of c.tillar) (c.matnlar.salom ||= {})[t] = tirnoq; return ok('salom', e, tirnoq); }
  const oh = [['q', /quvnoq|весел|playful|fun/], ['r', /rasmiy|официал|formal/], ['s', /samimiy|друж|friendly/]].find(([, r]) => r.test(s)); if (oh) { const e = c.ohang; c.ohang = oh[0]; return ok('ohang', e, oh[0]); }
  if (qosh && narx !== null && (kat || yz)) {
    const nom = tirnoq || matni.replace(/["«»“”]/g, '').replace(/\d[\d ]*([.,]\d+)?\s*(ming|mln|тыс\S*|млн|so['‘ʻ’`]?m|сум|k\b)*/gi, ' ').replace(/\S*(qo['‘ʻ’`]?sh|добав|add\b)\S*|mahsulot\S*|xizmat\S*|товар\S*|услуг\S*|product|service|narxi?|цен\S*|price|\bfor\b|\bза\b/gi, ' ').replace(/[,.:;]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (nom.length > 1) { const y = { id: yangiId(), nom: nom[0].toUpperCase() + nom.slice(1), narx }; if (kat && !(yz && /xizmat|услуг|service/.test(s))) D.mahsulotlar.push({ ...y, bolim: D.mahsulotlar.at(-1)?.bolim || '', turlar: [], qoldiq: null }); else N.xizmatlar.push({ ...y, daqiqa: 60 }); return ok('qoshildi', '', `${y.nom} · ${narx}`); }
  }
  const m = (kat && topa(D.mahsulotlar)) || (yz && topa(N.xizmatlar)); if (m) {
    if (olib) { D.mahsulotlar = D.mahsulotlar.filter(x => x !== m); N.xizmatlar = N.xizmatlar.filter(x => x !== m); return ok('ochdi', m.nom, ''); }
    const dq = s.match(/(\d+)\s*(daqiqa|минут|min)/); if (dq && 'daqiqa' in m) { const e = m.daqiqa; m.daqiqa = +dq[1]; delete m.namuna; return ok('daqiqa', `${m.nom}: ${e}`, `${m.nom}: ${dq[1]}`); }
    if (narx !== null) { const e = m.narx; m.narx = narx; delete m.namuna; return ok('narx', `${m.nom}: ${e}`, `${m.nom}: ${narx}`); }
  }
  return null;
}
void MATN;
