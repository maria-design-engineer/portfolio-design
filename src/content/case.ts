// Общее устройство текста страницы кейса — этапы 54 и 55 плана. Тексты каждого кейса лежат в своём
// файле `case-<имя>.ts`, слово в слово с макета.

/** Блоки, которые есть у любого кейса: абзац, список — у него бывает строка-вступление в том же
 *  слое макета, — и подзаголовок внутри раздела, третий уровень. */
export type CaseProse =
  | { kind: "text"; text: string }
  | { kind: "list"; ordered: boolean; lead?: string; items: string[] }
  | { kind: "subheading"; text: string };

export type CaseSection<Block> = {
  id: string;
  /** Надзаголовок раздела — он же слово пункта оглавления. */
  eyebrow: string;
  heading: string;
  /** Содержимое раздела по порядку макета. */
  body: (CaseProse | Block)[];
};

export type CaseColumn = { heading: string; text: string };

/** Число слоя `metrics`. Единица есть не у каждого кейса, подпись — не у каждой цифры: в итоге кейса
 *  «Как собран этот сайт» только число и единица. `valueSpoken` — число на слух, когда знак в нём звучит
 *  словом: «2,24 ₽» — «2,24 рубля». `spoken` — вся фраза на слух, когда стикер читает её иначе, чем
 *  написано: «1–3 раунда» — «от 1 до 3 раундов». */
export type CaseMetric = { value: string; unit?: string; label?: string; valueSpoken?: string; spoken?: string };

/** Соседний кейс в блоке `prev-next`: подпись, название, картинка карточки главной, адрес.
 *  `cover` — у кейса с обложкой одной картинкой миниатюра берётся из неё. */
export type CaseSide = { label: string; name: string; media: string; href: string; cover?: string };

/** Лента со страницей сайта — блок `ribbon-block` кейсов Get Blogger и «Сенсориум», Т89, Т98: страница
 *  целиком по ширине, едет вверх. `height` — высота окна ленты в макете при ширине 660. */
export type PageRibbon = { name: string; alt: string; caption: string; height: number; page: { src: string; width: number; height: number } };

/** Экран в блоке «Было / Стало»: место в рамке `compare` 652 в точках макета. `radius` и `shadow` — скругление
 *  и тень слоя, по умолчанию 9 и `elevation/3`. `page` — экран едет: `src` — страница целиком этой ширины,
 *  `page` — её размер в пикселях файла; стартует сверху и идёт по кругу вместе с другими едущими экранами. */
export type CompareShot = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  alt?: string;
  radius?: number;
  shadow?: 2 | 3;
  page?: { width: number; height: number };
};
/** Блок «Было / Стало» — `compare-block`: `top` — отступ рамки `compare` сверху в плашке десктопа, `plate` —
 *  высота плашки десктопа: нижние экраны уходят за её край. `labels` — места меток «Было» и «Стало» в рамке;
 *  нет — «Было» под экраном «Было», «Стало» справа на его высоте, как у Get Blogger. */
export type Compare = {
  name: string;
  caption: string;
  top: number;
  plate: number;
  before: CompareShot;
  after: CompareShot;
  phone: CompareShot;
  labels?: { before: { x: number; y: number }; after: { x: number; y: number } };
};
