import { Fragment } from "react";
import { CaseBody, CaseColumns, CaseHeader, CaseMain, CaseMetrics, CaseOthers, type Say, sayEnglish } from "@/components/case/CaseParts";
import { CaseVideo } from "@/components/case/CaseVideo";
import { Page } from "@/components/Page";
import { type AgentBlock, AGENT } from "@/content/case-ai-agent";

// Страница кейса AI-агента — рамки «Кейс AI-агент · Desktop 1440» и «· Mobile 360», секция
// «UI Кейс AI-агент · 14.10.2026»; этап 57 плана. Устройство — общие части `CaseParts`. Слова латиницей
// звучат по-английски, как у атлета; имя модели «gpt‑oss‑120b» читается как написано — стикер `1543:5565`.
const MODEL = "gpt‑oss‑120b";
const say: Say = (text) =>
  text.split(MODEL).map((part, i) => (
    <Fragment key={i}>
      {i > 0 ? MODEL : null}
      {sayEnglish(part)}
    </Fragment>
  ));

export default function AgentCase() {
  return (
    <Page>
      <CaseMain>
        <CaseHeader eyebrow={AGENT.year} title={AGENT.title} intro={AGENT.intro} media="ai-agent" coverSpoken={AGENT.coverSpoken} say={say} />
        <CaseColumns columns={AGENT.columns} say={say} />
        <CaseBody
          tocName={AGENT.tocName}
          sections={AGENT.sections}
          block={(block) => <Block block={block} />}
          after={(id) => (id === AGENT.metricsAfter ? <CaseMetrics name={AGENT.metricsName} metrics={AGENT.metrics} say={say} /> : null)}
          say={say}
        />
        <CaseOthers name={AGENT.otherName} prev={AGENT.prev} next={AGENT.next} />
      </CaseMain>
    </Page>
  );
}

function Block({ block }: { block: AgentBlock }) {
  if (block.kind === "video") return <CaseVideo video={AGENT.video} />;
  return null;
}
