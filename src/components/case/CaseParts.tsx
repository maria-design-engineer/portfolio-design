import { Button } from "ds";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { CaseScreens } from "@/components/CaseScreens";
import { CaseToc } from "@/components/case/CaseToc";
import { Spoken } from "@/components/Spoken";
import type { CaseColumn, CaseMetric, CaseProse, CaseSection, CaseSide } from "@/content/case";
import { nbsp } from "@/lib/typography";

// Общие части страницы кейса — рамки кейсов на странице `Cases`, этапы 54–56 плана.
// Ширины: текст — шесть колонок, 676; обложка и три колонки — десять колонок, 1143. Мобилка —
// колонка до 560 по центру, поля 20.

/** Как текст кейса выводится на страницу. По умолчанию — неразрывные пробелы после коротких слов. */
export type Say = (text: string) => ReactNode;

// Слова латиницей — английские слова и названия — помечены `lang="en"`, скринридер читает их
// по-английски; «КПШ» звучит по буквам. Стикер «♿️ Доступность · UX Writer · Кейс Атлет · страница
// целиком», этап 56. Точка входит в слово, только если за ней идёт буква: «Next.js» — да, точка
// в конце предложения — нет.
const LATIN = /[A-Za-z](?:[\w+]|\.(?=\w))*(?:[-\u2011][A-Za-z](?:[\w+]|\.(?=\w))*)*(?:[ \u00a0][A-Za-z](?:[\w+]|\.(?=\w))*(?:[-\u2011][A-Za-z](?:[\w+]|\.(?=\w))*)*)*/g;
export const sayEnglish: Say = (text) => {
  const line = nbsp(text);
  const parts: ReactNode[] = [];
  let at = 0;
  for (const match of line.matchAll(new RegExp(`${LATIN.source}|КПШ`, "g"))) {
    parts.push(line.slice(at, match.index));
    parts.push(
      match[0] === "КПШ" ? (
        <Spoken key={match.index} says="К П Ш">КПШ</Spoken>
      ) : (
        <span key={match.index} lang="en">{match[0]}</span>
      ),
    );
    at = match.index + match[0].length;
  }
  parts.push(line.slice(at));
  return parts;
};

// Обрезка по ширине экрана: карточка стопки, улетая, уходит за край экрана, а страница не сдвигается
// вбок, К36. `clip`, а не `hidden`: прокрутки внутри нет, и оглавление по-прежнему прилипает.
export function CaseMain({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center overflow-x-clip gap-(--ds-space-mobile-40) px-(--ds-space-mobile-20) py-(--ds-space-mobile-40) desk:gap-(--ds-space-64) desk:px-(--ds-space-32) desk:pt-(--ds-space-64) desk:pb-(--ds-space-96)">
      {children}
    </main>
  );
}

// Шапка `case-header`: строка над заголовком, заголовок, подзаголовок, обложка — `.Case / media / <имя>`,
// увеличенный в макете. Строка под обложкой есть не у каждого кейса и звучит сразу после неё.
// `status` — строка о том, в какой стадии проект, сразу под подзаголовком и в его виде: слой `status`
// кейса тренера, этап 58. `note` — строка под обложкой, NDA у Geolog.
// `cover` — обложка одной картинкой вместо экранов `media`: рамка `cover` кейса «Аналитический центр», Т72.
export function CaseHeader({ eyebrow, title, intro, status, media, cover, coverMobile, coverSpoken, note, action, say = nbsp }: {
  eyebrow: string;
  title: string;
  intro: string;
  status?: string;
  media?: string;
  cover?: { src: string; width: number; height: number };
  /** Обложка мобилки, когда у неё своя раскладка: рамка `cover` кейса Get Blogger на Mobile 360. */
  coverMobile?: { src: string; width: number; height: number };
  coverSpoken: string;
  note?: string;
  action?: ReactNode;
  say?: Say;
}) {
  const rounded = "rounded-(--ds-radius-mobile-20) desk:rounded-(--ds-radius-block-40)";
  return (
    <div className="flex w-full flex-col items-center gap-(--ds-space-mobile-20) desk:gap-(--ds-space-40)">
      <div className="flex w-full max-w-[560px] flex-col gap-(--ds-space-mobile-10) desk:max-w-[676px] desk:gap-(--ds-space-16)">
        <div className="flex flex-col gap-(--ds-space-8)">
          {/* Строка с годами — не заголовок, звучит перед ним. */}
          <p className="ds-text-body-2 text-(--ds-color-fg-secondary)">{nbsp(eyebrow)}</p>
          <h1 className="ds-text-h1">{say(title)}</h1>
        </div>
        <p className="ds-text-body-1 text-(--ds-color-fg-secondary)">{say(intro)}</p>
        {status ? <p className="ds-text-body-1 text-(--ds-color-fg-secondary)">{say(status)}</p> : null}
      </div>
      {action}
      <div className="flex w-full max-w-[560px] flex-col gap-(--ds-space-mobile-10) desk:max-w-[1143px] desk:gap-(--ds-space-4)">
        {cover && coverMobile ? (
          <>
            <Image src={coverMobile.src} alt={coverSpoken} width={coverMobile.width} height={coverMobile.height} unoptimized priority className={`h-auto w-full desk:hidden ${rounded}`} />
            <Image src={cover.src} alt={coverSpoken} width={cover.width} height={cover.height} unoptimized priority className={`hidden h-auto w-full desk:block ${rounded}`} />
          </>
        ) : cover ? (
          <Image src={cover.src} alt={coverSpoken} width={cover.width} height={cover.height} unoptimized priority className={`h-auto w-full ${rounded}`} />
        ) : media ? (
          <CaseScreens id={media} label={coverSpoken} hd rounded={rounded} />
        ) : null}
        {note ? <p className="ds-text-control-s text-center text-(--ds-color-fg-secondary)">{nbsp(note)}</p> : null}
      </div>
    </div>
  );
}

// Ссылка на продукт из макетов кейсов тренера и атлета: Flat-action M и L без боковых полей.
export function CaseProductLink({ href, children }: { href: string; children: string }) {
  const link = { href, view: "flat-action" as const, target: "_blank", rel: "noopener noreferrer" };
  return (
    <div>
      <Button {...link} size="m" className="px-0 desk:hidden">{nbsp(children)}</Button>
      <Button {...link} size="l" className="hidden px-0 desk:inline-flex">{nbsp(children)}</Button>
    </div>
  );
}

// Три колонки `three-columns` — третий уровень заголовков. Мобилка — столбиком.
export function CaseColumns({ columns, say = nbsp }: { columns: CaseColumn[]; say?: Say }) {
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-(--ds-space-mobile-20) desk:max-w-[1143px] desk:flex-row desk:gap-(--ds-space-24)">
      {columns.map((column) => (
        <div key={column.heading} className="flex flex-1 flex-col gap-(--ds-space-mobile-5) desk:gap-(--ds-space-8)">
          <h3 className="ds-text-h3">{say(column.heading)}</h3>
          <p className="ds-text-body-2">{say(column.text)}</p>
        </div>
      ))}
    </div>
  );
}

// Оглавление и разделы. Оглавление прилипает, пока идёт текст кейса, и уезжает перед соседними
// кейсами: оно стоит в одной обёртке с разделами. `block` рисует блоки кейса сверх абзаца, списка
// и подзаголовка, `after` — отдельный блок после раздела, с тем же отступом, что между разделами.
export function CaseBody<Block extends { kind: string }>({ tocName, sections, block, after, say = nbsp }: {
  tocName: string;
  sections: CaseSection<Block>[];
  block: (block: Block) => ReactNode;
  after?: (id: string) => ReactNode;
  say?: Say;
}) {
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-(--ds-space-mobile-40) desk:max-w-none desk:gap-(--ds-space-64)">
      <CaseToc name={tocName} items={sections.map(({ id, eyebrow }) => ({ id, label: eyebrow }))} />
      <div className="flex w-full flex-col gap-(--ds-space-mobile-40) desk:max-w-[676px] desk:gap-(--ds-space-64)">
        {sections.map((section, index) => (
          <SectionAndAfter key={section.id} extra={after?.(section.id)}>
            <section aria-labelledby={section.id} data-case-section={index + 1} className="flex flex-col gap-(--ds-space-mobile-10) desk:gap-(--ds-space-16)">
              {/* Строка над заголовком звучит как его начало: «Проблема. Неопределённость как норма». */}
              <h2
                id={section.id}
                tabIndex={-1}
                className="flex scroll-mt-[146px] flex-col gap-(--ds-space-mobile-5) outline-none desk:scroll-mt-[132px] desk:gap-(--ds-space-8)"
              >
                <span className="ds-text-body-2 text-(--ds-color-fg-secondary)">
                  {say(section.eyebrow)}
                  <span className="sr-only">. </span>
                </span>
                <span className="ds-text-h2">{say(section.heading)}</span>
              </h2>
              {section.body.map((item, i) =>
                isProse(item) ? <Prose key={i} block={item} say={say} /> : <Fragment key={i}>{block(item)}</Fragment>,
              )}
            </section>
          </SectionAndAfter>
        ))}
      </div>
    </div>
  );
}

function SectionAndAfter({ extra, children }: { extra: ReactNode; children: ReactNode }) {
  return (
    <>
      {children}
      {extra}
    </>
  );
}

function isProse(block: { kind: string }): block is CaseProse {
  return block.kind === "text" || block.kind === "list" || block.kind === "subheading";
}

function Prose({ block, say }: { block: CaseProse; say: Say }) {
  if (block.kind === "text") return <p className="ds-text-body-2">{say(block.text)}</p>;
  // Подзаголовок внутри раздела — `h3`, третий уровень: «Гипотезы», «Выводы».
  if (block.kind === "subheading") return <h3 className="ds-text-h3">{say(block.text)}</h3>;
  const List = block.ordered ? "ol" : "ul";
  const list = (
    <List className={`ds-text-body-2 pl-[1.5em] ${block.ordered ? "list-decimal" : "list-disc"}`}>
      {block.items.map((item) => (
        <li key={item}>{say(item)}</li>
      ))}
    </List>
  );
  if (!block.lead) return list;
  // Вступление и список в макете — один текстовый слой: между ними нет отступа.
  return (
    <div>
      <p className="ds-text-body-2">{say(block.lead)}</p>
      {list}
    </div>
  );
}

// Цифры — слой `metrics`: число `h1` цветом `color/fg/brand`, рядом по базовой линии единица
// `control/m`, если она есть, ниже подпись. Десктоп — все в ряд, у Geolog четыре, у CRM и атлета три;
// мобилка — по две в ряд. На слух — одной фразой.
// Колонки на десктопе по числу цифр: две — пополам, у итога «Как собран этот сайт»; три и четыре — в ряд.
const COLUMNS: Record<number, string> = { 2: "desk:grid-cols-2", 3: "desk:grid-cols-3" };

export function CaseMetrics({ name, metrics, say = nbsp }: { name: string; metrics: CaseMetric[]; say?: Say }) {
  return (
    // `role="list"`: без маркеров Safari перестаёт звучать списком — «список, 4 объекта» по стикерам цифр
    // кейсов, находка этапа 68.
    <ul
      role="list"
      aria-label={name}
      className={`grid grid-cols-2 gap-(--ds-space-mobile-20) desk:gap-(--ds-space-24) ${COLUMNS[metrics.length] ?? "desk:grid-cols-4"}`}
    >
      {metrics.map((metric) => (
        <li key={metric.value}>
          <Spoken says={say(metric.spoken ?? [metric.valueSpoken ?? metric.value, metric.unit, metric.label].filter(Boolean).join(" "))}>
            <span className="flex flex-col gap-(--ds-space-4)">
              <span className="flex items-baseline gap-(--ds-space-4)">
                <span className="ds-text-h1 text-(--ds-color-fg-brand)">{metric.value}</span>
                {metric.unit ? <span className="ds-text-control-m">{say(metric.unit)}</span> : null}
              </span>
              {metric.label ? <span className="ds-text-control-m">{say(metric.label)}</span> : null}
            </span>
          </Spoken>
        </li>
      ))}
    </ul>
  );
}

// Соседние кейсы — навигация «Другие кейсы» по восьми страницам клона. Картинки декоративные.
// На мобилке картинка слева; на десктопе следующий кейс показан
// зеркально: картинка справа, название выровнено вправо. Мобилка по правке Марии 2026-10-14.
export function CaseOthers({ name, prev, next }: { name: string; prev: CaseSide; next: CaseSide }) {
  const link = (side: CaseSide, mirror: boolean) => (
    <Link
      href={side.href}
      aria-label={`${side.label}: ${side.name}`}
      className="flex items-center gap-(--ds-space-12) rounded-(--ds-radius-control-xs)"
    >
      <Thumb id={side.media} cover={side.cover} mirror={mirror} />
      <span className="flex w-[218px] flex-col gap-(--ds-space-4) desk:w-[230px]">
        <span className={`ds-text-control-m text-(--ds-color-fg-secondary) ${mirror ? "desk:text-right" : ""}`}>{side.label}</span>
        <span className={`ds-text-subhead ${mirror ? "desk:text-right" : ""}`}>{nbsp(side.name)}</span>
      </span>
    </Link>
  );
  return (
    <nav
      aria-label={name}
      className="flex w-full max-w-[560px] flex-col gap-(--ds-space-mobile-20) border-t border-(--ds-color-fg-border) pt-(--ds-space-mobile-20) desk:max-w-[676px] desk:flex-row desk:justify-between desk:gap-0 desk:pt-(--ds-space-32)"
    >
      {link(prev, false)}
      {link(next, true)}
    </nav>
  );
}

// `cover` — у кейса обложка одной картинкой: миниатюра — она же, уменьшенная.
function Thumb({ id, cover, mirror }: { id: string; cover?: string; mirror: boolean }) {
  return (
    // Обводка 1 лежит поверх картинки, внутри рамки 90×48, как в макете.
    <span className={`relative block w-[90px] shrink-0 ${mirror ? "desk:order-last" : ""} overflow-hidden rounded-(--ds-radius-block-12) bg-(--ds-color-bg-default) after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-(--ds-color-fg-border-subtle)`}>
      {cover ? <Image src={cover} alt="" width={90} height={48} unoptimized className="block h-[48px] w-[90px] object-cover" /> : <CaseScreens id={id} />}
    </span>
  );
}
