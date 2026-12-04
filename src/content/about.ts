// Тексты страницы «Обо мне» — с макета слово в слово: рамки «Обо мне · Desktop 1440» `1616:2004`
// и «· Mobile 360» `1635:2078`, секция «UI Обо мне · 15.10.2026». Слова для скринридера — семь стикеров
// «♿️ Доступность · UX Writer · Обо мне», общий — `1637:2076`.

/** Строка списка блока: на экране — заголовок и строка под ним; `year` — отдельный столбец, у блока
 *  «Работаю» год стоит в самом заголовке. `spoken` — строка целиком на слух, со стикера блока. */
export type AboutRow = { year?: string; title: string; where?: string; spoken: string };
export type AboutBlock = { id: string; eyebrow: string; heading: string; rows: AboutRow[] };

export const ABOUT = {
  title: "Обо мне",
  place: "Москва · Удалённо · Гибрид",
  placeSpoken: "Москва, удалённо, гибрид",
  name: "Мария Абрамович",
  // Фото заменено Марией 2026-10-17; подпись — стикер UX Writer `1637:2095`.
  photoAlt: "Мария Абрамович улыбается, подперев подбородок руками",
  // Ссылки в Telegram: слово «Напиши» и «Мой канал» — `color/fg/secondary`, «в Telegram» — `color/fg/brand`.
  write: { muted: "Напиши", brand: "в Telegram" },
  channel: { muted: "Мой канал", brand: "в Telegram" },
  blocks: [
    {
      id: "work",
      eyebrow: "Работаю",
      heading: "Опыт в продуктовой команде",
      rows: [
        { title: "2026 · Продуктовый дизайнер, AI-native", spoken: "2026, продуктовый дизайнер, AI-native" },
        {
          title: "2020–2026 · Продуктовый дизайнер",
          where: "МТС Реклама · PwC Technology TeDo · Getblogger",
          spoken: "с 2020 по 2026, продуктовый дизайнер, МТС Реклама, PwC Technology TeDo, Getblogger",
        },
        { title: "2018–2020 · Аналитик", where: "BDO · S8 Capital", spoken: "с 2018 по 2020, аналитик, BDO, S8 Capital" },
      ],
    },
    {
      id: "study",
      eyebrow: "Учусь",
      heading: "Знания, чтобы решать задачи",
      rows: [
        ["2026", "Вайбкодинг", "Яндекс Практикум"],
        ["2024", "AI for Designers", "Interaction Design Foundation"],
        ["2023", "UX Writing", "UX Content Collective"],
        ["2022", "UX Design", "Google"],
        ["2020", "Product Design", "Google"],
        ["2019", "Mobile Design and Usability for iOS", "Facebook"],
        ["2007", "MBA", "Moscow International University"],
        // Строка на слух — год, курс, школа: стикер `1637:2119`.
      ].map(([year, title, where]) => ({ year, title, where, spoken: `${year}, ${title}, ${where}` })),
    },
    {
      id: "teach",
      eyebrow: "Преподаю",
      heading: "Лекции и семинары",
      rows: [
        { year: "2023, 2025", title: "Финансовый университет", where: "Исследования и пользователи", spoken: "2023, 2025, Финансовый университет, исследования и пользователи" },
        { year: "2023", title: "НИУ ВШЭ", where: "UX-исследования, user-centred дизайн", spoken: "2023, НИУ ВШЭ, UX-исследования, user-centred дизайн" },
      ],
    },
  ] as AboutBlock[],
  live: { id: "live", eyebrow: "Живу", heading: "Офлайн", text: "Горы, сноуборд, бег, кроссфит, дети и друзья." },
};
