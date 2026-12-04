import { Fragment } from "react";
import Image from "next/image";
import { CaseCaptionText } from "@/components/case/CaseFigure";
import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers, type Say, sayEnglish } from "@/components/case/CaseParts";
import { CaseRibbon } from "@/components/case/CaseRibbon";
import { CaseSlider } from "@/components/case/CaseSlider";
import { Page } from "@/components/Page";
import { Spoken } from "@/components/Spoken";
import { type AnalyticsCenterBlock, ANALYTICS_CENTER as AC } from "@/content/case-analytics-center";

// Страница кейса «Аналитический центр» — рамки «Кейс Аналитический центр · Desktop 1440» и «· Mobile 360»,
// секция «UI Кейс Аналитический центр · 27.10.2026»; этап 2 плана 03. Устройство — общие части `CaseParts`.
// Увеличения в кейсе нет — Т75. «NDA» и «UX» звучат по буквам, остальное латиницей — по-английски: стикер `1927:77395`.
const LETTERS: Record<string, string> = { NDA: "N D A", UX: "U X" };
const say: Say = (text) =>
  text.split(/\b(NDA|UX)\b/).map((part, i) => (
    <Fragment key={i}>
      {i % 2 ? (
        <span lang="en">
          <Spoken says={LETTERS[part]}>{part}</Spoken>
        </span>
      ) : (
        sayEnglish(part)
      )}
    </Fragment>
  ));

export default function AnalyticsCenterCase() {
  return (
    <Page>
      <CaseMain>
        <CaseHeader eyebrow={AC.year} title={AC.title} intro={AC.intro} cover={AC.cover} coverSpoken={AC.coverSpoken} note={AC.nda} say={say} />
        <CaseColumns columns={AC.columns} say={say} />
        <CaseBody
          tocName={AC.tocName}
          sections={AC.sections}
          block={(block) => <Block block={block} />}
          after={(id) => (id === AC.metricsAfter ? <CaseMetrics name={AC.metricsName} metrics={AC.metrics} say={say} /> : null)}
          say={say}
        />
        <CaseOthers name={AC.otherName} prev={AC.prev} next={AC.next} />
      </CaseMain>
    </Page>
  );
}

function Block({ block }: { block: AnalyticsCenterBlock }) {
  if (block.kind === "wall") return <CaseRibbon ribbon={AC.wall} />;
  if (block.kind === "reference") return <CaseRibbon ribbon={AC.reference} />;
  if (block.kind === "slider") return <CaseSlider name={AC.slider.name} slides={AC.slider.slides} height={371} expand={false} />;
  return <Scheme />;
}

// Схема — блок `media-block`: картинка на плашке `color/bg/subtle`, под плашкой подпись; кнопки `expand` нет, Т75.
// Подпись привязана к картинке. Исходник 3776×1440 отдаётся без пересжатия: мелкий текст схемы остаётся чётким.
function Scheme() {
  const { src, alt, caption } = AC.scheme;
  return (
    <figure className="flex flex-col">
      <div className="rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-5) desk:rounded-(--ds-radius-block-24) desk:p-(--ds-space-8)">
        <Image src={src} alt={alt} width={3776} height={1440} unoptimized loading="lazy" className="aspect-[660/252] h-auto w-full rounded-(--ds-radius-mobile-10) object-cover desk:rounded-(--ds-radius-block-16)" />
      </div>
      <figcaption className="flex">
        <CaseCaptionText>{caption}</CaseCaptionText>
      </figcaption>
    </figure>
  );
}
