import { asset } from "@/lib/asset";
import { Fragment, type ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { sayEnglish } from "@/components/case/CaseParts";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TELEGRAM_URL, TELEGRAM_CHANNEL_URL } from "@/lib/contacts";
import { Spoken } from "@/components/Spoken";
import { ABOUT, type AboutBlock } from "@/content/about";

// Страница «Обо мне» — рамки «Обо мне · Desktop 1440» `1616:2004` и «· Mobile 360» `1635:2078`, секция
// «UI Обо мне · 15.10.2026»; этап 61 плана. Сверху шапка главной, внизу подвал. Слова — стикеры UX
// Writer `1637:2076`–`1637:2152`.

// Заголовок вкладки — «Обо мне», по образцу Т49: решение Марии 2026-10-15, стикер `1637:2076`.
export const metadata: Metadata = { title: ABOUT.title };

// На слух: латиница — по-английски, «UX», «UI», «AI», «MBA», «BDO» и «НИУ ВШЭ» — по буквам, точка-
// разделитель «·» не звучит — стикер `1637:2076`.
const LETTERS: Record<string, string> = { UX: "U X", UI: "U I", AI: "A I", MBA: "M B A", BDO: "B D O", "НИУ ВШЭ": "Н И У В Ш Э" };
const SPLIT = /(·|\bUX\b|\bUI\b|\bAI\b|\bMBA\b|\bBDO\b|НИУ ВШЭ)/;
// Английское название из нескольких слов — «AI for Designers», «UX Writing» — читает целиком английский
// голос: «UX» и «AI» он сам говорит по буквам. Разбивка здесь лишняя, а на её границе VoiceOver в Safari
// съедает пробел — «A Ifor Designers». Стикер «Обо мне · страница целиком», «Слова и знаки», находка этапа 68.
const ENGLISH_NAME = /^[^А-Яа-яЁё·]* [^А-Яа-яЁё·]*$/;
function say(text: string): ReactNode {
  if (ENGLISH_NAME.test(text)) return sayEnglish(text);
  return text.split(SPLIT).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{sayEnglish(part)}</Fragment>;
    if (part === "·") return <span key={i} aria-hidden="true">·</span>;
    return (
      <span key={i} lang={part === "НИУ ВШЭ" ? undefined : "en"}>
        <Spoken says={LETTERS[part]}>{part}</Spoken>
      </span>
    );
  });
}

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="flex flex-col gap-(--ds-space-mobile-20) overflow-x-clip desk:gap-(--ds-space-24)">
        {/* Слой `Section/About`: первый экран и три блока; у слоя нижнего поля нет — его роль берёт зазор до блока «Живу». */}
        <div className="mx-auto flex w-full max-w-(--container-column) flex-col items-center gap-(--ds-space-mobile-40) px-(--ds-space-mobile-20) pt-(--ds-space-mobile-40) desk:max-w-(--container-page) desk:gap-(--ds-space-64) desk:px-(--ds-space-32) desk:pt-(--ds-space-64)">
          <FirstScreen />
          <div className="flex w-full flex-col gap-(--ds-space-mobile-20) desk:w-[676px] desk:gap-(--ds-space-24)">
            {ABOUT.blocks.map((block) => (
              <Block key={block.id} block={block} />
            ))}
          </div>
        </div>
        <Live />
      </main>
      <Footer />
    </>
  );
}

// Первый экран — слой `first-screen`: текст и фото рядом на десктопе, текст по центру высоты фото;
// фото под текстом на мобилке.
function FirstScreen() {
  return (
    <div className="flex w-full flex-col gap-(--ds-space-mobile-20) desk:w-[910px] desk:flex-row desk:items-center desk:gap-(--ds-space-24)">
      <div className="flex flex-col gap-(--ds-space-mobile-20) desk:w-[561px] desk:gap-(--ds-space-24) desk:pr-(--ds-space-16)">
        <div className="flex flex-col gap-(--ds-space-mobile-10) desk:gap-(--ds-space-16)">
          <div className="flex flex-col gap-(--ds-space-mobile-5) desk:gap-(--ds-space-8)">
            {/* Строка места — `body-2`, правка Марии в макете 2026-10-20. */}
            <p className="ds-text-body-2 text-(--ds-color-fg-secondary)">
              <Spoken says={ABOUT.placeSpoken}>{ABOUT.place}</Spoken>
            </p>
            <h1 className="ds-text-h1">{ABOUT.name}</h1>
          </div>
          <p className="ds-text-body-2">{say("Более 6 лет я проектирую пользовательский опыт в продуктах со сложной структурой, бизнес-составляющей, аналитикой и данными")}</p>
          <p className="ds-text-body-2">{say("Стараюсь сделать жизнь пользователей удобнее или хотя бы понятнее")}</p>
        </div>
        <div className="flex flex-col gap-(--ds-space-16) py-(--ds-space-mobile-5) desk:flex-row desk:items-center desk:py-(--ds-space-8)">
          <TelegramLink href={TELEGRAM_URL} text={ABOUT.write} />
          <p className="ds-text-body-2 text-(--ds-color-fg-secondary)">или WhatsApp +7 925 378-58-10</p>
        </div>
      </div>
      {/* Фото 335 × 336 на десктопе, квадрат во всю колонку на мобилке — правка Марии 2026-10-17. */}
      <div className="aspect-square w-full shrink-0 overflow-hidden rounded-(--ds-radius-mobile-20) desk:aspect-auto desk:h-[336px] desk:w-[335px] desk:rounded-(--ds-radius-block-24)">
        <Image src={asset("/about/hero-v3.jpg")} alt={ABOUT.photoAlt} width={1005} height={1008} unoptimized priority className="size-full object-cover" />
      </div>
    </div>
  );
}

function TelegramLink({ href, text, className = "" }: { href: string; text: { muted: string; brand: string }; className?: string }) {
  return (
    <p className={`ds-text-body-2 ${className}`}>
      <a href={href} target="_blank" rel="noopener noreferrer" className="rounded-(--ds-radius-control-xs)">
        <span className="text-(--ds-color-fg-secondary)">{text.muted}</span>{" "}
        <span className="text-(--ds-color-fg-brand)">{sayEnglish(text.brand)}</span>
      </a>
    </p>
  );
}

// Заголовок блока: строка над ним звучит его началом — «Работаю. Опыт в продуктовой команде», как в кейсах.
function Head({ eyebrow, heading, wide }: { eyebrow: string; heading: string; wide?: boolean }) {
  return (
    <h2 className={`flex flex-col gap-(--ds-space-mobile-5) ${wide ? "desk:gap-(--ds-space-8)" : "desk:gap-(--ds-space-4)"}`}>
      <span className="ds-text-body-2 text-(--ds-color-fg-secondary)">
        {say(eyebrow)}
        <span className="sr-only">. </span>
      </span>
      <span className="ds-text-h2">{say(heading)}</span>
    </h2>
  );
}

// Блоки «Работаю», «Учусь», «Преподаю» — плашка `color/bg/subtle`, строки — список. Строка на слух
// целиком — стикеры блоков; на экране — год столбцом, 120 на десктопе и 80 на мобилке, заголовок
// и строка под ним.
function Block({ block }: { block: AboutBlock }) {
  const work = block.id === "work";
  return (
    <section aria-labelledby={`${block.id}-head`} className="flex flex-col gap-(--ds-space-mobile-10) rounded-(--ds-radius-mobile-20) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-20) desk:gap-(--ds-space-16) desk:rounded-(--ds-radius-block-24) desk:p-(--ds-space-24)">
      <div id={`${block.id}-head`}>
        <Head eyebrow={block.eyebrow} heading={block.heading} />
      </div>
      {/* `role="list"`: без маркеров Safari не звучит списком — стикер «Работаю», находка этапа 68. */}
      <ul role="list" className={`flex flex-col ${work ? "gap-(--ds-space-mobile-20) desk:gap-(--ds-space-24)" : "gap-(--ds-space-mobile-10) desk:gap-(--ds-space-16)"}`}>
        {block.rows.map((row) => (
          <li key={row.spoken}>
            <Spoken says={say(row.spoken)}>
              <span className="flex gap-(--ds-space-mobile-20) desk:gap-(--ds-space-24)">
                {row.year ? <span className="ds-text-body-2 w-[80px] shrink-0 text-(--ds-color-fg-secondary) desk:w-[120px]">{row.year}</span> : null}
                <span className="flex flex-col gap-(--ds-space-mobile-5) desk:gap-(--ds-space-4)">
                  <span className="ds-text-body-2">{say(row.title)}</span>
                  {row.where ? <span className="ds-text-body-2 text-(--ds-color-fg-secondary)">{say(row.where)}</span> : null}
                </span>
              </span>
            </Spoken>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Live() {
  const { live } = ABOUT;
  return (
    <section aria-labelledby={`${live.id}-head`} className="flex flex-col gap-(--ds-space-mobile-20) desk:gap-(--ds-space-40)">
      <div className="mx-auto flex w-full max-w-(--container-column) justify-center px-(--ds-space-mobile-20) desk:max-w-(--container-page) desk:px-(--ds-space-32)">
        <div className="flex w-full flex-col gap-(--ds-space-mobile-10) p-(--ds-space-mobile-20) desk:w-[676px] desk:gap-(--ds-space-16) desk:p-(--ds-space-24)">
          <div id={`${live.id}-head`}>
            <Head eyebrow={live.eyebrow} heading={live.heading} wide />
          </div>
          <p className="ds-text-body-2">{say(live.text)}</p>
          <TelegramLink href={TELEGRAM_CHANNEL_URL} text={ABOUT.channel} className="py-(--ds-space-mobile-5) desk:py-(--ds-space-8)" />
        </div>
      </div>
    </section>
  );
}
