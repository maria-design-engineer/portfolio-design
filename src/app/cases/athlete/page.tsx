import Image from "next/image";
import { CaseFigure } from "@/components/case/CaseFigure";
import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers, CaseProductLink, sayEnglish } from "@/components/case/CaseParts";
import { CaseVideo } from "@/components/case/CaseVideo";
import { Page } from "@/components/Page";
import { type AthleteBlock, ATHLETE } from "@/content/case-athlete";

// Страница кейса атлета — рамки «Кейс Атлет · Desktop 1440» и «· Mobile 360», секция
// «UI Кейс Атлет · 14.10.2026»; этап 56 плана. Устройство — общие части `CaseParts`. Слова латиницей
// звучат по-английски, «КПШ» — по буквам: `sayEnglish`.
export default function AthleteCase() {
  const say = sayEnglish;
  return (
    <Page>
      <CaseMain>
        <CaseHeader eyebrow={ATHLETE.year} title={ATHLETE.title} intro={ATHLETE.intro} media="athlete" coverSpoken={ATHLETE.coverSpoken} say={say} />
        <CaseColumns columns={ATHLETE.columns} say={say} />
        <CaseBody
          tocName={ATHLETE.tocName}
          sections={ATHLETE.sections}
          block={(block) => <Block block={block} />}
          after={(id) => (id === ATHLETE.metricsAfter ? <CaseMetrics name={ATHLETE.metricsName} metrics={ATHLETE.metrics} say={say} /> : null)}
          say={say}
        />
        <CaseOthers name={ATHLETE.otherName} prev={ATHLETE.prev} next={ATHLETE.next} />
      </CaseMain>
    </Page>
  );
}

function Block({ block }: { block: AthleteBlock }) {
  if (block.kind === "video") {
    return (
      <>
        <CaseVideo video={ATHLETE.video} />
        <CaseProductLink href="https://weightly.ru/login">Открыть приложение атлета</CaseProductLink>
      </>
    );
  }
  return <JourneyMap />;
}

// Карта пути атлета — блок `media-block`: картинка на плашке `color/bg/subtle`; подпись и кнопка `expand` —
// в ряду под плашкой, этап 57. Мелкий текст карты скринридер не читает: имя картинки — суть карты.
// Выгрузка втрое крупнее места, отдаётся без пересжатия.
function JourneyMap() {
  const { src, alt, caption } = ATHLETE.journeyMap;
  return (
    <CaseFigure caption={caption} image={{ src, alt, width: 660, height: 629 }}>
      <div className="rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-5) desk:rounded-(--ds-radius-block-24) desk:p-(--ds-space-8)">
        <Image src={src} alt={alt} width={660} height={629} unoptimized className="h-auto w-full rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-16)" />
      </div>
    </CaseFigure>
  );
}
