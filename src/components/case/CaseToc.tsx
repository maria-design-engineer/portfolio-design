"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Chip } from "ds";

// Оглавление кейса — слой `toc`: дорожка `color/bg/disabled`, текущий пункт — `Chip` `white`,
// остальные — `neutral`. Прилипает под шапкой и держится, пока идёт текст кейса: перед
// блоком соседних кейсов уезжает вместе со страницей — оглавление и текст стоят в одной обёртке.
// Стикер `motion / Кейс — сегмент прилипает и переключается`; на слух — стикер «оглавление toc».
// Белая плашка переезжает к текущему пункту пружиной без отскока, около 0,3 с; при «уменьшить
// движение» встаёт сразу — переезд макета общая настройка Motion не анимирует.
const PLATE = { type: "spring", duration: 0.3, bounce: 0 } as const;
// Раздел становится текущим, когда его надзаголовок поднялся до 40% высоты окна от верха — решение
// Марии 2026-10-14 на живой вёрстке: «пониже уже этап переезжал». Стикер ставил порог у низа оглавления.
const CURRENT_AT = 0.4;
// Сколько ждать конца прокрутки к разделу, если браузер не сообщил о нём сам.
const LANDING_MS = 1200;

export type TocItem = { id: string; label: string };

export function CaseToc({ name, items }: { name: string; items: TocItem[] }) {
  const [current, setCurrent] = useState(items[0].id);
  const bar = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  // Пока страница едет к нажатому разделу, текущий пункт по прокрутке не пересчитывается:
  // плашка сразу встаёт на нажатый пункт и промежуточные не пробегает.
  const jumping = useRef(false);
  // Конец прокрутки браузер сообщает событием `scrollend`; где его нет, ожидание снимает таймер.
  const landing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const still = useReducedMotion();

  // Текущий — нижний раздел, надзаголовок которого поднялся до порога; порог не выше низа оглавления.
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      if (jumping.current || !bar.current) return;
      const edge = Math.max(bar.current.getBoundingClientRect().bottom, window.innerHeight * CURRENT_AT);
      let next = items[0].id;
      for (const item of items) {
        const head = document.getElementById(item.id);
        if (head && head.getBoundingClientRect().top <= edge + 1) next = item.id;
      }
      setCurrent(next);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(look);
    };
    const onScrollEnd = () => {
      clearTimeout(landing.current);
      jumping.current = false;
      onScroll();
    };
    look();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
    };
  }, [items]);

  // Телефон: ряд листается вбок, текущий пункт сам подъезжает в видимую часть ряда.
  useEffect(() => {
    const row = track.current;
    const item = row?.querySelector<HTMLElement>(`[data-toc="${current}"]`);
    if (!row || !item || row.scrollWidth <= row.clientWidth) return;
    const left = item.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + item.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: left - 4, behavior: still ? "auto" : "smooth" });
    }
  }, [current, still]);

  // Нажатие: страница едет к разделу, надзаголовок встаёт под оглавлением; фокус — на заголовке
  // раздела, звучит заголовок. Без скриптов ссылка ведёт к разделу сама.
  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const head = document.getElementById(id);
    if (!head) return;
    event.preventDefault();
    jumping.current = true;
    clearTimeout(landing.current);
    landing.current = setTimeout(() => {
      jumping.current = false;
      window.dispatchEvent(new Event("scroll"));
    }, LANDING_MS);
    setCurrent(id);
    head.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    head.focus({ preventScroll: true });
    if (still) jumping.current = false;
  };

  return (
    <nav
      ref={bar}
      aria-label={name}
      className="sticky top-[96px] z-40 w-full desk:top-[76px] desk:flex desk:justify-center"
    >
      <ul
        ref={track}
        className="flex gap-(--ds-space-8) overflow-x-auto rounded-(--ds-radius-full) bg-(--ds-color-bg-disabled) p-(--ds-space-4) [scrollbar-width:none] desk:w-max desk:overflow-visible"
      >
        {items.map((item) => (
          <li key={item.id} className="shrink-0" data-toc={item.id}>
            <a
              href={`#${item.id}`}
              // «true», а не «location»: VoiceOver по-русски говорит «location» как «текущая геопозиция»;
              // стикер оглавления `1442:2143` — «текущий», находка этапа 68.
              aria-current={current === item.id ? "true" : undefined}
              onClick={(event) => go(event, item.id)}
              className="relative block rounded-(--ds-radius-full)"
            >
              {current === item.id ? (
                <motion.span
                  layoutId="case-toc-plate"
                  transition={PLATE}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-(--ds-radius-full) bg-(--ds-color-bg-default)"
                />
              ) : null}
              {/* Белый фон текущего пункта — сама плашка: у `Chip` он снят, чтобы плашка ехала под словом. */}
              <Chip color={current === item.id ? "white" : "neutral"} className={`relative ${current === item.id ? "bg-transparent" : ""}`}>
                {item.label}
              </Chip>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
