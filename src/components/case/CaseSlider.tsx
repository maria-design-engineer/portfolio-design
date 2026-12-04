"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "ds";
import { CaseCaptionText } from "@/components/case/CaseFigure";
import { CaseViewer, ExpandButton } from "@/components/case/CaseViewer";

// Слайдер кейса — рамка `slider-block`: плашка `slider` с экраном и под ней ряд `controls` — кнопки prev
// и next по краям, подпись `caption` и кнопка `expand` между ними. Стикер `motion / Кейс — слайдер`: листается сам раз в 5 с вперёд, после последнего — первый;
// новый слайд въезжает с той стороны, куда листают, старый уходит и гаснет; пружина. Пауза — курсор
// над слайдером, фокус клавиатуры внутри него, палец на слайде; причина ушла — отсчёт заново. При «уменьшить
// движение» слайды сменяются прозрачностью, без сдвига. Правило Марии: всё, что меняется само,
// посетитель может остановить. На слух — стикеры «слайдер «Золотой путь»» и «слайдер «Что дальше»».
// Развёрнутый просмотр — этап 57: в окне слайдер листают кнопками, сам он не листается; пока окно
// открыто, слайдер на странице тоже стоит; слайд в окне и на странице один.
const EVERY_MS = 5000;
const SLIDE = { type: "spring", duration: 0.6, bounce: 0.15 } as const;
const PREV = "Предыдущий слайд";
const NEXT = "Следующий слайд";
// Слайды — экраны шириной 660 в макете, высота своя у кейса: 385 по умолчанию, у аудита 413,
// у «Аналитического центра» 371. Пропорция считается из высоты.
const WIDTH = 660;

export type Slide = { src: string; caption: string };

// `expand` — кнопка «Развернуть» и окно просмотра; в кейсе «Аналитический центр» их нет, Т75.
export function CaseSlider({ name, slides, height = 385, expand = true }: { name: string; slides: Slide[]; height?: number; expand?: boolean }) {
  const [state, setState] = useState({ index: 0, way: 1 });
  const [hold, setHold] = useState({ cursor: false, focus: false, finger: false });
  const [open, setOpen] = useState(false);
  // Что сказать скринридеру после нажатия кнопки; сама смена слайда вслух не объявляется.
  const [spoken, setSpoken] = useState("");
  const plate = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const held = hold.cursor || hold.focus || hold.finger || open;
  const total = slides.length;

  const turn = (way: 1 | -1) => setState(({ index }) => ({ index: (index + way + total) % total, way }));

  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => turn(1), EVERY_MS);
    return () => clearTimeout(timer);
    // Отсчёт начинается заново и после каждой смены слайда, и когда пауза снята.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.index, held]);

  const press = (way: 1 | -1) => {
    const index = (state.index + way + total) % total;
    turn(way);
    setSpoken(`Слайд ${index + 1} из ${total}. ${slides[index].caption}`);
  };

  const slide = slides[state.index];

  return (
    <section
      aria-label={name}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHold((h) => ({ ...h, cursor: true }))}
      onPointerLeave={(event) => event.pointerType === "mouse" && setHold((h) => ({ ...h, cursor: false }))}
      onPointerDown={(event) => event.pointerType !== "mouse" && setHold((h) => ({ ...h, finger: true }))}
      onPointerUp={(event) => event.pointerType !== "mouse" && setHold((h) => ({ ...h, finger: false }))}
      onPointerCancel={() => setHold((h) => ({ ...h, finger: false }))}
      // Пауза по фокусу — только от клавиатуры: щелчок мышью тоже ставит фокус на кнопку, и слайдер
      // стоял бы, пока фокус не уйдёт, — Т57, К39, находка 4 ревью этапа 63.
      onFocus={(event) => setHold((h) => ({ ...h, focus: event.target.matches(":focus-visible") }))}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setHold((h) => ({ ...h, focus: false }))}
      className="flex flex-col"
    >
      <span className="sr-only" aria-live="polite">
        {spoken}
      </span>
      {/* Плашка `slider`: `color/bg/subtle`, поля 5 на мобилке и 8 на десктопе, экран во всю ширину плашки —
          макет обновлён Марией 2026-10-14, рамка `slider-block`. */}
      <div ref={plate} className="rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-5) desk:rounded-(--ds-radius-block-24) desk:p-(--ds-space-8)">
        <Stage slides={slides} state={state} height={height} className="rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-16)" />
      </div>
      {/* Ряд `controls` под плашкой: кнопка, подпись по центру, `expand`, кнопка. Зазор 10 на мобилке и 16 на десктопе. */}
      <div className="flex items-center gap-(--ds-space-mobile-10) desk:gap-(--ds-space-16)">
        <SlideButton way={-1} onPress={press} />
        <Caption text={slide.caption} />
        {expand ? (
          <span ref={back}>
            <ExpandButton label={`Развернуть: ${slide.caption}`} onOpen={() => setOpen(true)} />
          </span>
        ) : null}
        <SlideButton way={1} onPress={press} />
      </div>
      {expand ? (
        <CaseViewer
          open={open}
          onClose={() => setOpen(false)}
          name={slide.caption}
          aspect={WIDTH / height}
          source={plate}
          back={back}
          row={
            <>
              {/* Страница под окном закрыта для скринридера: что звучит после нажатия, говорит окно. */}
              <span className="sr-only" aria-live="polite">
                {open ? spoken : ""}
              </span>
              <SlideButton way={-1} onPress={press} />
              <Caption text={slide.caption} />
              <SlideButton way={1} onPress={press} />
            </>
          }
        >
          <Stage slides={slides} state={state} height={height} />
        </CaseViewer>
      ) : null}
    </section>
  );
}

// Подпись слайда: на экране — строка `caption`; скринридеру слайд называет себя сам.
function Caption({ text }: { text: string }) {
  return (
    <span aria-hidden="true" className="flex flex-1">
      <CaseCaptionText>{text}</CaseCaptionText>
    </span>
  );
}

// Экран слайда: новый въезжает с той стороны, куда листают, старый уходит и гаснет.
function Stage({ slides, state, height, className = "" }: { slides: Slide[]; state: { index: number; way: number }; height: number; className?: string }) {
  const still = useReducedMotion();
  const shift = still ? 0 : "100%";
  const slide = slides[state.index];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${WIDTH} / ${height}` }}>
      <AnimatePresence initial={false} custom={state.way}>
        <motion.figure
          key={state.index}
          role="group"
          aria-label={`Слайд ${state.index + 1} из ${slides.length}`}
          custom={state.way}
          variants={{
            enter: (way: number) => ({ x: way > 0 ? shift : `-${shift}`, opacity: 0 }),
            place: { x: 0, opacity: 1 },
            leave: (way: number) => ({ x: way > 0 ? `-${shift}` : shift, opacity: 0 }),
          }}
          initial="enter"
          animate="place"
          exit="leave"
          transition={SLIDE}
          className="absolute inset-0"
        >
          {/* Выгрузка втрое крупнее места, отдаётся без пересжатия: мелкий текст экрана остаётся чётким.
              Картинка — декор, звучит подпись: одного `alt=""` мало — Safari называет картинку именем файла.
              Стикеры слайдеров, находка этапа 68. */}
          <Image src={slide.src} alt="" aria-hidden="true" fill unoptimized className="object-cover" />
          <figcaption className="sr-only">{slide.caption}</figcaption>
        </motion.figure>
      </AnimatePresence>
    </div>
  );
}

// Кнопки prev и next — `Button` `Flat-secondary`: размер `L` на десктопе, `M` на мобилке.
// Стрелки в них — декор, имя кнопке даёт `aria-label`.
function SlideButton({ way, onPress }: { way: 1 | -1; onPress: (way: 1 | -1) => void }) {
  const props = {
    view: "flat-secondary" as const,
    iconOnly: true,
    startIcon: way > 0 ? ("chevron-right" as const) : ("chevron-left" as const),
    "aria-label": way > 0 ? NEXT : PREV,
    onClick: () => onPress(way),
  };
  return (
    <>
      <Button {...props} size="m" className="desk:hidden" />
      <Button {...props} size="l" className="hidden desk:inline-flex" />
    </>
  );
}
