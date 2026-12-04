import { asset } from "@/lib/asset";
// Соседи для блока `prev-next`, которые нужны двум кейсам сразу: отдельным файлом, чтобы файлы кейсов
// не ссылались друг на друга по кругу.
import type { CaseSide } from "./case";

// «Как собран этот сайт» — название с карточки витрины `2046:54191`, миниатюра — из растра обложки
// `.Case / media / site-build` `2011:54068`, Т85.
export const SITE_WITH_AGENTS_SIDE: Omit<CaseSide, "label"> = {
  name: "Портфолио, собранное командой AI-агентов",
  media: "site-with-agents",
  href: "/cases/site-with-agents",
  cover: asset("/case-site-with-agents/thumb-v3.png"),
};

export const TRAINER_SIDE: Omit<CaseSide, "label"> = {
  name: "Умное планирование и опора на данные",
  media: "trainer",
  href: "/cases/trainer",
};
