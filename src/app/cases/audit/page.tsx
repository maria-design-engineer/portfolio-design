import { Fragment } from "react";
import Image from "next/image";
import { CaseFigure } from "@/components/case/CaseFigure";
import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers, type Say, sayEnglish } from "@/components/case/CaseParts";
import { CaseSlider } from "@/components/case/CaseSlider";
import { Page } from "@/components/Page";
import { Spoken } from "@/components/Spoken";
import { type AuditBlock, AUDIT } from "@/content/case-audit";

// Страница кейса аудита — рамки «Кейс Аудит · Desktop 1440» и «· Mobile 360», секция
// «UI Кейс Аудит · 14.10.2026»; этап 60 плана. Устройство — общие части `CaseParts`. Все слова латиницей
// звучат по-английски, «CRM» и «UX» — по буквам: стикер `1605:22117`.
const LETTERS: Record<string, string> = { CRM: "C R M", UX: "U X" };
const say: Say = (text) =>
  text.split(/\b(CRM|UX)\b/).map((part, i) => (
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

export default function AuditCase() {
  return (
    <Page>
      <CaseMain>
        <CaseHeader eyebrow={AUDIT.year} title={AUDIT.title} intro={AUDIT.intro} media="audit" coverSpoken={AUDIT.coverSpoken} note={AUDIT.nda} say={say} />
        <CaseColumns columns={AUDIT.columns} say={say} />
        <CaseBody
          tocName={AUDIT.tocName}
          sections={AUDIT.sections}
          block={(block) => <Block block={block} />}
          after={(id) => (id === AUDIT.metricsAfter ? <CaseMetrics name={AUDIT.metricsName} metrics={AUDIT.metrics} say={say} /> : null)}
          say={say}
        />
        <CaseOthers name={AUDIT.otherName} prev={AUDIT.prev} next={AUDIT.next} />
      </CaseMain>
    </Page>
  );
}

function Block({ block }: { block: AuditBlock }) {
  if (block.kind === "slider") return <CaseSlider name={AUDIT.slider.name} slides={AUDIT.slider.slides} height={413} />;
  return <Persona />;
}

// Персона — блок `media-block`: картинка на плашке `color/bg/subtle`, подпись и кнопка `expand` в ряду
// под плашкой. Выгрузка втрое крупнее места, 1980×1248, отдаётся без пересжатия.
function Persona() {
  const { src, alt, caption } = AUDIT.persona;
  return (
    <CaseFigure caption={caption} image={{ src, alt, width: 660, height: 416 }}>
      <div className="rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-5) desk:rounded-(--ds-radius-block-24) desk:p-(--ds-space-8)">
        <Image src={src} alt={alt} width={660} height={416} unoptimized className="h-auto w-full rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-16)" />
      </div>
    </CaseFigure>
  );
}
