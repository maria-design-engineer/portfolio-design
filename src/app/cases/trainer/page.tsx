import { Fragment } from "react";
import Image from "next/image";
import { CaseFigure } from "@/components/case/CaseFigure";
import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers, CaseProductLink, type Say, sayEnglish } from "@/components/case/CaseParts";
import { CaseVideo } from "@/components/case/CaseVideo";
import { CaseSlider } from "@/components/case/CaseSlider";
import { Page } from "@/components/Page";
import { Spoken } from "@/components/Spoken";
import { type TrainerBlock, TRAINER } from "@/content/case-trainer";

// Страница кейса тренера — рамки «Кейс Тренер · Desktop 1440» и «· Mobile 360», секция
// «UI Кейс Тренер · 14.10.2026»; этап 58 плана. Устройство — общие части `CaseParts`. Слова латиницей
// звучат по-английски, как у атлета. «КПШ» расшифровки на экране не имеет: `abbr` с подсказкой,
// скринридеру — «К П Ш, количество подъёмов штанги», стикер `1582:18935`, решение Марии 2026-10-14.
const KPSH = "КПШ";
const say: Say = (text) =>
  text.split(KPSH).map((part, i) => (
    <Fragment key={i}>
      {i > 0 ? (
        <abbr title="количество подъёмов штанги" className="no-underline">
          <Spoken says="К П Ш, количество подъёмов штанги">{KPSH}</Spoken>
        </abbr>
      ) : null}
      {sayEnglish(part)}
    </Fragment>
  ));

export default function TrainerCase() {
  return (
    <Page>
      <CaseMain>
        <CaseHeader
          eyebrow={TRAINER.year}
          title={TRAINER.title}
          intro={TRAINER.intro}
          status={TRAINER.status}
          media="trainer"
          coverSpoken={TRAINER.coverSpoken}
          say={say}
        />
        <CaseColumns columns={TRAINER.columns} say={say} />
        <CaseBody
          tocName={TRAINER.tocName}
          sections={TRAINER.sections}
          block={(block) => <Block block={block} />}
          after={(id) => (id === TRAINER.metricsAfter ? <CaseMetrics name={TRAINER.metricsName} metrics={TRAINER.metrics} say={say} /> : null)}
          say={say}
        />
        <CaseOthers name={TRAINER.otherName} prev={TRAINER.prev} next={TRAINER.next} />
      </CaseMain>
    </Page>
  );
}

function Block({ block }: { block: TrainerBlock }) {
  if (block.kind === "slider") return <CaseSlider name={TRAINER.slider.name} slides={TRAINER.slider.slides} />;
  if (block.kind === "video") return <CaseVideo video={TRAINER.video} />;
  if (block.kind === "product-link") return <CaseProductLink href={TRAINER.productLink.href}>{TRAINER.productLink.label}</CaseProductLink>;
  const { src, alt, caption } = block.kind === "persona" ? TRAINER.persona : TRAINER.journeyMap;
  // Высота — у выгрузки втрое крупнее: 1728 и 1154.
  const height = block.kind === "persona" ? 576 : 1154 / 3;
  return <Plate caption={caption} image={{ src, alt, width: 660, height }} />;
}

// Персона и карта пути — блок `media-block`: картинка на плашке `color/bg/subtle`, подпись и кнопка
// `expand` в ряду под плашкой. Выгрузка втрое крупнее места, отдаётся без пересжатия.
function Plate({ caption, image }: { caption: string; image: { src: string; alt: string; width: number; height: number } }) {
  return (
    <CaseFigure caption={caption} image={image}>
      <div className="rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-5) desk:rounded-(--ds-radius-block-24) desk:p-(--ds-space-8)">
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized className="h-auto w-full rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-16)" />
      </div>
    </CaseFigure>
  );
}
