import Image from "next/image";
import { CaseSlider } from "@/components/case/CaseSlider";
import { CaseFigure } from "@/components/case/CaseFigure";
import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers } from "@/components/case/CaseParts";
import { Page } from "@/components/Page";
import { Spoken } from "@/components/Spoken";
import { type GeologBlock, GEOLOG } from "@/content/case-geolog";
import { nbsp } from "@/lib/typography";

// Страница кейса Geolog — рамки «Кейс Geolog · Desktop 1440» и «· Mobile 360», секция
// «UI Кейс Geolog · 14.10.2026»; этап 54 плана. Сверху панель с «На главную», внизу подвал — как
// у страниц политики и согласия. Общие части страницы кейса — `CaseParts`.
export default function GeologCase() {
  return (
    <Page>
      <CaseMain>
        <CaseHeader eyebrow={GEOLOG.years} title={GEOLOG.title} intro={GEOLOG.intro} media="geology" coverSpoken={GEOLOG.coverSpoken} note={GEOLOG.nda} />
        <CaseColumns columns={GEOLOG.columns} />
        <CaseBody tocName={GEOLOG.tocName} sections={GEOLOG.sections} block={(block) => <Block block={block} />} after={(id) => <After id={id} />} />
        <CaseOthers name={GEOLOG.otherName} prev={GEOLOG.prev} next={GEOLOG.next} />
      </CaseMain>
    </Page>
  );
}

// Цифры и карта историй стоят отдельными блоками после своих разделов.
function After({ id }: { id: string }) {
  const extra = GEOLOG.after[id];
  if (extra === "metrics") return <CaseMetrics name={GEOLOG.metricsName} metrics={GEOLOG.metrics} />;
  if (extra === "story-map") return <StoryMap />;
  return null;
}

// Карта историй — плашка `media / story-map` с полями 16 сверху и снизу на десктопе и 10 на мобилке;
// подпись и кнопка `expand` — в ряду под плашкой, этап 57.
function StoryMap() {
  const { src, alt, caption } = GEOLOG.storyMap;
  return (
    <CaseFigure caption={caption} image={{ src, alt, width: 639, height: 225 }}>
      <div className="flex justify-center rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-10) desk:rounded-(--ds-radius-block-24) desk:px-0 desk:py-(--ds-space-16)">
        <Image src={src} alt={alt} width={639} height={225} unoptimized className="h-auto w-full desk:w-[639px]" />
      </div>
    </CaseFigure>
  );
}

function Block({ block }: { block: GeologBlock }) {
  if (block.kind === "persona") return <Persona />;
  if (block.kind === "slider") {
    const slider = GEOLOG.sliders[block.slider];
    return <CaseSlider name={slider.name} slides={slider.slides} />;
  }
  return <PlanFact />;
}

// Картинки страницы — выгрузка из Figma втрое крупнее места и отдаются как есть, без пересжатия:
// пересжатый экран с мелким текстом выглядит мыльным — замечание Марии 2026-10-14.
// Картинка персоны: экран на белой подложке посреди плашки; подпись и кнопка `expand` — в ряду под
// плашкой, этап 57. Скругления подложки и экрана и поля плашки в макете вписаны числами.
function Persona() {
  const { src, alt, caption } = GEOLOG.persona;
  return (
    <CaseFigure caption={caption} image={{ src, alt, width: 479, height: 288 }}>
      <div className="overflow-hidden rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-10) pb-[16px] desk:h-[336px] desk:rounded-(--ds-radius-block-24) desk:p-0">
        <div className="rounded-[9px] bg-(--ds-color-bg-default) p-[6px] desk:mx-auto desk:mt-[22px] desk:w-[499px] desk:rounded-[15px] desk:p-[10px]">
          <Image src={src} alt={alt} width={479} height={288} unoptimized className="h-auto w-full rounded-[9.6px] desk:rounded-[16px]" />
        </div>
      </div>
    </CaseFigure>
  );
}

// Таблица «План и факт» — слой `plan-fact`. У ячейки звучат показатель и столбец; знаки — словами.
function PlanFact() {
  const { caption, head, rows } = GEOLOG.planFact;
  const cell = "border-b border-(--ds-color-fg-border) py-(--ds-space-12) pr-(--ds-space-mobile-10) text-left align-top last:pr-0 desk:pr-(--ds-space-16)";
  return (
    <table className="w-full table-fixed border-collapse">
      <caption className="sr-only">{caption}</caption>
      <colgroup>
        <col className="w-[43.125%] desk:w-[54.73%]" />
        <col className="w-[25.625%] desk:w-[20.12%]" />
        <col />
      </colgroup>
      <thead>
        <tr className="text-(--ds-color-fg-secondary)">
          <th scope="col" className={`${cell} ds-text-small`}>{head.metric}</th>
          <th scope="col" className={`${cell} ds-text-small`}>{head.plan}</th>
          <th scope="col" className={`${cell} ds-text-small`}>{head.fact}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.metric}>
            <th scope="row" className={`${cell} ds-text-body-2`}>{nbsp(row.metric)}</th>
            <td className={`${cell} ds-text-body-2`}>{row.planSpoken ? <Spoken says={row.planSpoken}>{nbsp(row.plan)}</Spoken> : nbsp(row.plan)}</td>
            <td className={`${cell} ds-text-control-l-strong`}>{row.factSpoken ? <Spoken says={row.factSpoken}>{nbsp(row.fact)}</Spoken> : nbsp(row.fact)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
