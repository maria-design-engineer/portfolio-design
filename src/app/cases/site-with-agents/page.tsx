import { Fragment, useId } from "react";
import Image from "next/image";
import { CaseCaptionText, CaseFigure } from "@/components/case/CaseFigure";
import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers, type Say, sayEnglish } from "@/components/case/CaseParts";
import { CaseRunVideo } from "@/components/case/CaseRunVideo";
import { CaseStack } from "@/components/case/CaseStack";
import { Page } from "@/components/Page";
import { Spoken } from "@/components/Spoken";
import { type SiteWithAgentsBlock, SITE_WITH_AGENTS as SA } from "@/content/case-site-with-agents";

// Страница кейса «Как собран этот сайт» — рамки «Кейс Как собран этот сайт · Desktop 1440» и «· Mobile 360»,
// секция «UI Кейс Как собран этот сайт · 27.10.2026»; этап 6 плана 03. Устройство — общие части `CaseParts`.
// «AI», «UX», «UI», «MCP», «PRD», «e2e» звучат по буквам, остальное латиницей — по-английски: стикер `2037:54179`.
const LETTERS: Record<string, string> = { AI: "A I", UX: "U X", UI: "U I", MCP: "M C P", PRD: "P R D", e2e: "e 2 e" };
const say: Say = (text) =>
  text.split(/\b(AI|UX|UI|MCP|PRD|e2e)\b/).map((part, i) => (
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

export default function SiteWithAgentsCase() {
  return (
    <Page>
      <CaseMain>
        <CaseHeader eyebrow={SA.year} title={SA.title} intro={SA.intro} cover={SA.cover} coverSpoken={SA.coverSpoken} say={say} />
        <CaseColumns columns={SA.columns} say={say} />
        <CaseBody
          tocName={SA.tocName}
          sections={SA.sections}
          block={(block) => <Block block={block} />}
          after={(id) => (id === SA.metricsAfter ? <CaseMetrics name={SA.metricsName} metrics={SA.metrics} say={say} /> : null)}
          say={say}
        />
        <CaseOthers name={SA.otherName} prev={SA.prev} next={SA.next} />
      </CaseMain>
    </Page>
  );
}

function Block({ block }: { block: SiteWithAgentsBlock }) {
  if (block.kind === "stack") return <CaseStack stack={block.stack} />;
  if (block.kind === "metrics") return <CaseMetrics name={block.name} metrics={block.metrics} say={say} />;
  if (block.kind === "role-chain") return <Drawing drawing={SA.roleChain} />;
  if (block.kind === "timeline") return <Drawing drawing={SA.timeline} />;
  if (block.kind === "video") return <CaseRunVideo video={SA.video} />;
  return <Storybook />;
}

type Picture = { src: string; width: number; height: number };
type SpokenPart = { name: string; items: string[] } | { line: string };

// Схема «Цепочка ролей в срезе» и таймлайн — блоки `role-chain` и `timeline`: неподвижный рисунок на плашке
// и подпись под ней, без кнопки `expand`; у десктопа и мобилки своя раскладка, Т83. Рисунок — растр плашки
// макета втрое крупнее места, фон плашки в нём — `color/bg/subtle`. Для скринридера рисунок звучит
// списками из стикера, сам растр скрыт: стрелки, иконки и полосы — декор.
function Drawing({ drawing }: { drawing: { caption: string; desktop: Picture; mobile: Picture; spoken: SpokenPart[] } }) {
  const captionId = useId();
  const { desktop, mobile } = drawing;
  return (
    <figure role="figure" aria-label={drawing.caption} aria-describedby={captionId} className="flex flex-col">
      <div aria-hidden="true" className="overflow-hidden rounded-(--ds-radius-block-24)">
        <Image src={mobile.src} alt="" width={mobile.width} height={mobile.height} unoptimized loading="lazy" className="block h-auto w-full desk:hidden" />
        <Image src={desktop.src} alt="" width={desktop.width} height={desktop.height} unoptimized loading="lazy" className="hidden h-auto w-full desk:block" />
      </div>
      <div className="sr-only">
        {drawing.spoken.map((part) =>
          "line" in part ? (
            <p key={part.line}>{say(part.line)}</p>
          ) : (
            <ul key={part.name} role="list" aria-label={part.name}>
              {part.items.map((item) => (
                <li key={item}>{say(item)}</li>
              ))}
            </ul>
          ),
        )}
      </div>
      <figcaption className="flex">
        <CaseCaptionText id={captionId}>{drawing.caption}</CaseCaptionText>
      </figcaption>
    </figure>
  );
}

// Витрина Storybook — блок `media-block`: картинка на плашке, подпись и `expand` под ней. На десктопе
// плашка 405 срезает картинку 660×416 сверху и снизу — видно 660×389; на мобилке картинка целиком, 304×192.
function Storybook() {
  const { src, alt, caption, width, height } = SA.storybook;
  return (
    <CaseFigure caption={caption} image={{ src, alt, width, height }}>
      <div className="rounded-(--ds-radius-block-24) bg-(--ds-color-bg-subtle) p-(--ds-space-8)">
        <Image src={src} alt={alt} width={width} height={height} unoptimized loading="lazy" className="aspect-[304/192] h-auto w-full rounded-(--ds-radius-block-16) object-cover desk:aspect-[660/389]" />
      </div>
    </CaseFigure>
  );
}
