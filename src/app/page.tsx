import type { Metadata } from "next";
import { CaseItem } from "@/components/Cases";
import { PORTFOLIO_CASES } from "@/content/cases";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { nbsp } from "@/lib/typography";

export const metadata: Metadata = { title: "Работы" };

const TITLE = "Мои работы";
const LEAD = [
  "Я продуктовый дизайнер и сама доставляю дизайн в код. Навыки разработчика добираю с AI-агентами, им же отдаю рутину в UX/UI-дизайне и анализе.",
  "Люблю и умею вникать в новую область знаний: учусь у экспертов и по первоисточникам, а их знания превращаю в интерфейс. Так было в геологии, нефтегазе, аудите и других областях.",
];

export default function WorksPage() {
  return (
    <>
      <Header />
      <main className="overflow-x-clip">
        <div className="mx-auto w-full max-w-(--container-column) desk:max-w-(--container-page)">
          <div className="flex flex-col gap-(--ds-space-16) px-(--ds-space-mobile-20) py-(--ds-space-mobile-40) desk:mx-auto desk:w-[676px] desk:box-content desk:px-0 desk:pt-(--ds-space-64) desk:pb-0">
            <h1 className="ds-text-h1">{nbsp(TITLE)}</h1>
            {LEAD.map((text) => (
              <p key={text} className="ds-text-body-2">
                {nbsp(text)}
              </p>
            ))}
          </div>
          <div className="relative px-(--ds-space-mobile-10) py-(--ds-space-mobile-20) desk:px-(--ds-space-32) desk:py-(--ds-space-64)">
            <ul role="list" className="relative flex flex-col gap-(--ds-space-mobile-10) desk:hidden">
              {PORTFOLIO_CASES.map((item) => (
                <CaseItem key={item.id} item={item} device="mob" className="flex min-h-[524px] w-[calc(100%-var(--ds-space-mobile-10))]" />
              ))}
            </ul>
            <ul role="list" className="relative hidden grid-cols-2 gap-(--ds-space-24) desk:grid">
              {PORTFOLIO_CASES.map((item) => (
                <CaseItem key={item.id} item={item} device="desk" className="flex" />
              ))}
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
