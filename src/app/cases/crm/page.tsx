import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers } from "@/components/case/CaseParts";
import { CaseVideo } from "@/components/case/CaseVideo";
import { Page } from "@/components/Page";
import { type CrmBlock, CRM } from "@/content/case-crm";
import { nbsp } from "@/lib/typography";

// Страница кейса CRM — рамки «Кейс CRM · Desktop 1440» и «· Mobile 360», секция
// «UI Кейс CRM · 14.10.2026»; этап 55 плана. Устройство — как у кейса Geolog, общие части — `CaseParts`.
export default function CrmCase() {
  return (
    <Page>
      <CaseMain>
        <CaseHeader eyebrow={CRM.year} title={CRM.title} intro={CRM.intro} media="crm" coverSpoken={CRM.coverSpoken} />
        <CaseColumns columns={CRM.columns} />
        <CaseBody tocName={CRM.tocName} sections={CRM.sections} block={(block) => <Block block={block} />} />
        <CaseOthers name={CRM.otherName} prev={CRM.prev} next={CRM.next} />
      </CaseMain>
    </Page>
  );
}

function Block({ block }: { block: CrmBlock }) {
  if (block.kind === "video") return <CaseVideo video={CRM.video} />;
  if (block.kind === "metrics") return <CaseMetrics name={CRM.metricsName} metrics={CRM.metrics} />;
  return <Quote text={block.text} author={block.author} />;
}

// Цитата — слой `quote`: слева линия 2 `color/fg/border`, отступ 24 на десктопе и 20 на мобилке; ниже
// автор — `small`, `color/fg/secondary`. Автор звучит сразу после цитаты и привязан к ней; линия — декор.
// Текст цитаты — как на десктопе макета: размер `body-1`, начертание 900, `color/fg/secondary`.
function Quote({ text, author }: { text: string; author: string }) {
  return (
    <figure className="flex flex-col gap-(--ds-space-mobile-10) border-l-2 border-(--ds-color-fg-border) pl-(--ds-space-mobile-20) desk:gap-(--ds-space-12) desk:pl-(--ds-space-24)">
      <blockquote className="ds-text-body-1 font-black text-(--ds-color-fg-secondary)">
        <p>{nbsp(text)}</p>
      </blockquote>
      <figcaption className="ds-text-small text-(--ds-color-fg-secondary)">{author}</figcaption>
    </figure>
  );
}
