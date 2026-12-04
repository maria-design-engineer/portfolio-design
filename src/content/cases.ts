import { asset } from "@/lib/asset";
import type { CaseCardTag } from "ds";

// Карточки кейсов — общие для витрины главной и страницы работ: файл без пометки браузерного, чтобы список
// читала и серверная страница работ.

export type Case = {
  id: string;
  title: string;
  teaser: string;
  domain: string;
  status?: string;
  tags: CaseCardTag[];
  toggle: string;
  alt: string;
  /** Страница кейса. Нет её — карточка ведёт на «Страницу в работе». */
  href: string;
  /** Картинка одним растром вместо экранов `MEDIA`: компонент `.Case / media / <имя>`, слои собраны в растр
   *  на прозрачном фоне с тенями. */
  cover?: string;
  /** То же для мобилки: `.Case / media-mobile / <имя>` во всю рамку 330×273. */
  coverMobile?: string;
};

// Все десять кейсов в порядке Т94 — так они стоят на странице работ, `notes / works` `2233:31022`: порядок Т86 и последним — «Сенсориум». Тексты, статус, область и теги — экземпляры `Product / case-card`
// макетов; подписи переключателя — слои `case-toggle/1…6`; подписи картинок — рамка
// «♿️ Доступность · Блок кейсов». Иконка тега — по его смыслу, как в макете блока кейсов `738:7823`: у каждого
// тега своя, правка Марии 2026-10-28.
const CASES: Case[] = [
  {
    id: "trainer",
    title: "Умное планирование и опора на данные",
    teaser:
      "Приложение под один вид спорта и одну задачу тренера. Планировать и собирать факт. Анализ и дизайн сделаны, сейчас уточняю методику с тренерами. Код дальше тоже мой",
    domain: "Тяжёлая атлетика",
    status: "В работе",
    tags: [
      { label: "UX/UI", color: "blue", icon: "design-ideas-regular" },
      { label: "Анализ домена", color: "blue", icon: "data-histogram-regular" },
      { label: "Приложение", color: "green", icon: "apps-regular" },
    ],
    toggle: "Тяжёлая атлетика · тренер",
    alt: "Экраны планирования тренировок для тренера",
    href: "/cases/trainer",
  },
  {
    id: "athlete",
    title: "Готовый вес на штанге и ясный план",
    teaser:
      "Приложение со стороны атлета. Его тренировка и его результаты. Анализ, дизайн, код, библиотека компонентов, база данных и деплой мои. Работает по открытой ссылке",
    domain: "Тяжёлая атлетика",
    tags: [
      { label: "Код", color: "blue", icon: "code-regular" },
      { label: "UX/UI", color: "blue", icon: "design-ideas-regular" },
      { label: "Анализ домена", color: "blue", icon: "data-histogram-regular" },
      { label: "Приложение", color: "green", icon: "apps-regular" },
    ],
    // На витрине главной из четырёх карточек атлет — единственный кейс тяжёлой атлетики: чип без «атлет»,
    // `case-toggle/2` макета `2209:27108`, правка 2026-11-05.
    toggle: "Тяжёлая атлетика",
    alt: "Экраны тренировки на телефоне атлета",
    href: "/cases/athlete",
  },
  {
    id: "ai-agent",
    title: "Быстрый ответ клиенту и готовый бриф",
    teaser:
      "AI-агент под одно агентство. Отвечает клиентам о ценах, проектах и о том, как начать, и собирает бриф. Анализ, дизайн и код на Python мои. Запускается локально",
    domain: "Диджитал-агентство",
    tags: [
      { label: "Код", color: "blue", icon: "code-regular" },
      { label: "AI-агент", color: "teal", icon: "bot-regular" },
      { label: "Учебный проект", color: "neutral", icon: "hat-graduation-regular" },
    ],
    toggle: "Диджитал-агентство",
    alt: "Окно чата с AI-агентом агентства",
    href: "/cases/ai-agent",
  },
  {
    id: "geology",
    title: "Геологический успех на карте и в цифрах",
    teaser:
      "Приложение под одну задачу геологов. Оценить участок и понять, какой шаг выведет на следующий уровень изученности. Работала в команде разработки. NDA · данные изменены",
    domain: "Геология",
    tags: [
      { label: "UX/UI", color: "blue", icon: "design-ideas-regular" },
      { label: "Анализ домена", color: "blue", icon: "data-histogram-regular" },
      { label: "Приложение", color: "green", icon: "apps-regular" },
    ],
    toggle: "Геология",
    alt: "Экраны приложения для геологов, схема и карта участка",
    href: "/cases/geolog",
  },
  {
    id: "crm",
    title: "Воронка сделок и дашборд на каждый день",
    teaser:
      "CRM под агентство выставочных стендов. Ведёт заявку от лида до сделки. Анализ и код мои. Next.js, Prisma, PostgreSQL. Запускается локально",
    domain: "Выставочные стенды",
    tags: [
      { label: "Код", color: "blue", icon: "code-regular" },
      { label: "Приложение", color: "green", icon: "apps-regular" },
      { label: "Учебный проект", color: "neutral", icon: "hat-graduation-regular" },
    ],
    toggle: "Выставочные стенды",
    alt: "Экраны CRM, список лидов",
    href: "/cases/crm",
  },
  {
    id: "audit",
    title: "Своё приложение вместо зарубежного",
    teaser:
      "In-house приложение взамен ушедшего с рынка. Внутри сложная ролевая модель и жёсткие требования регулятора. Работала в команде разработки. NDA · данные изменены",
    domain: "Аудит",
    tags: [
      { label: "UX/UI", color: "blue", icon: "design-ideas-regular" },
      { label: "Приложение", color: "green", icon: "apps-regular" },
    ],
    toggle: "Аудит",
    alt: "Экраны приложения для аудиторов, список проектов",
    href: "/cases/audit",
  },
  // Карточка `1947:4305`, картинка — `.Case / media / analytics-center` `1901:108255`, растр обложки кейса.
  // Чипа `case-toggle/7` в макете нет: подпись — область карточки, как у геологии и аудита.
  // Подпись картинки — стикер «♿️ … карточка на витрине Card» `1927:77427`.
  {
    id: "analytics-center",
    title: "Один источник правды для всей компании",
    teaser:
      "Аналитический центр под нефтяную компанию. Показатели всех направлений в одном пространстве. Работала в команде разработки. NDA · данные изменены",
    domain: "Нефтегаз",
    tags: [
      { label: "UX/UI", color: "blue", icon: "design-ideas-regular" },
      { label: "Приложение", color: "green", icon: "apps-regular" },
    ],
    toggle: "Нефтегаз",
    alt: "Стена аналитического центра и экран загрузок в админке",
    href: "/cases/analytics-center",
    cover: asset("/case-analytics-center/card-v2.png"),
    coverMobile: asset("/case-analytics-center/card-mobile-v1.png"),
  },
  // Карточка `2046:54191`, картинка — `.Case / media / site-build` `2011:54068`, растр обложки кейса; на мобилке
  // `.Case / media-mobile / site-build` `2011:54070`. Т78, Т79.
  // Подпись картинки — стикер «♿️ … карточка на витрине Card» `2037:54238`. Чипа `case-toggle/8` в макете нет:
  // подпись — область карточки, как у «Аналитического центра».
  {
    id: "site-with-agents",
    title: "Портфолио, собранное командой AI-агентов",
    teaser:
      "Сайт-портфолио, который я собрала с AI-агентами. Исследования, аналитика, UX и код по каноничному фреймворку. Планы, решения и приёмка мои",
    domain: "Портфолио",
    tags: [
      { label: "UX/UI", color: "blue", icon: "design-ideas-regular" },
      { label: "Анализ домена", color: "blue", icon: "data-histogram-regular" },
      { label: "Код", color: "blue", icon: "code-regular" },
      { label: "Веб-сайт", color: "green", icon: "globe-regular" },
    ],
    toggle: "Портфолио",
    alt: "Главная сайта и user story map на доске",
    href: "/cases/site-with-agents",
    cover: asset("/case-site-with-agents/card-v3.png"),
    coverMobile: asset("/case-site-with-agents/card-mobile-v3.png"),
  },
];

export const PORTFOLIO_CASES = [
  "geology", "audit", "analytics-center", "ai-agent", "crm", "site-with-agents", "trainer", "athlete",
].map((id) => CASES.find((item) => item.id === id)!);
