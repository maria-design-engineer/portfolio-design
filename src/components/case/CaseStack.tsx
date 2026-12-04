"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { animate, motion, type MotionValue, motionValue, useReducedMotion, useTransform } from "motion/react";
import { Button } from "ds";
import { CaseCaptionText } from "@/components/case/CaseFigure";
import { CaseViewer, ExpandButton } from "@/components/case/CaseViewer";

// Стопка карточек кейса — блок `stack-block`, заметки UI `2047:54246`: плашка `slider` с рамкой `stack`,
// в ней повёрнутые карточки-растры, под плашкой ряд `controls` — prev, подпись, expand, next.
// Стикер `motion / Кейс Как собран этот сайт — стопка карточек` `2004:54070`, образец — Card stack motion.dev:
// «Вперёд» уводит верхнюю карточку вправо в конец стопки, «Назад» возвращает последнюю наверх слева, по кругу.
// Верхнюю тянут влево или вправо, она наклоняется; дальше порога или быстро — улетает в конец стопки,
// не дотянули — пружиной возвращается. Под верхней карточки лежат с поворотом и сдвигом, как в макете:
// место в стопке задаёт поворот и сдвиг, размер карточка несёт свой. «Уменьшить движение» — карточки
// сменяются сразу, без полёта и наклона. Тап или клик по верхней карточке открывает просмотр, перетаскивание
// дальше порога — нет: решение Марии 2026-10-29, стикер `motion / Кейс — стопка: открыть, смахнуть, листать
// в просмотре` `2171:91073`. В просмотре стопку листают по кругу, в её порядке; при «уменьшить движение»
// картинки сменяются проявлением. Тайминги и пружины — по умолчанию, подкрутка — на финальном
// проходе анимаций. Слова — стикер «♿️ Доступность · UX Writer · стопка карточек stack-block» `2037:54196`.

/** Карточка: картинка, её размер и место в стопке по макету — центр и поворот, в точках рамки шириной 660.
 *  `plain` — карточка без обводки, с тенью `elevation/3`: так лежат слои `image` в макете. */
export type StackCard = { src: string; w: number; h: number; x: number; y: number; rot: number; plain?: boolean };
/** Стопка: подпись, высота рамки `stack` в макете и карточки сверху вниз. */
export type Stack = { name: string; height: number; cards: StackCard[] };

const WIDTH = 660;
const PREV = "Предыдущая карточка";
const NEXT = "Следующая карточка";
const FLY = { duration: 0.25, ease: "easeIn" } as const;
const RETURN = { type: "spring", bounce: 0.25, duration: 0.5 } as const;
const SETTLE = { type: "spring", bounce: 0.15, duration: 0.5 } as const;
// Порог — четверть ширины стопки; быстрый бросок — от 500 точек в секунду.
const THRESHOLD = 0.25;
const SPEED = 500;
// Наклон при перетаскивании: 12° на 200 точек.
const TILT = 12;

export function CaseStack({ stack }: { stack: Stack }) {
  const { name, height, cards } = stack;
  const total = cards.length;
  const still = useReducedMotion();
  // Порядок: номера карточек сверху вниз. Номер карточки — её место в макете.
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [xs] = useState(() => cards.map(() => motionValue(0)));
  const [open, setOpen] = useState(false);
  // Карточка в просмотре и сторона, откуда пришла: 1 — «вперёд», −1 — «назад».
  const [view, setView] = useState({ card: 0, turn: 0 });
  const [spoken, setSpoken] = useState("");
  const busy = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const captionId = useId();
  const top = order[0];
  const label = (index: number) => `Карточка ${index + 1} из ${total}`;
  const far = () => (box.current?.clientWidth ?? WIDTH) * 0.7;

  // Верхняя улетает в сторону и уходит в конец стопки.
  const sendBack = async (way: 1 | -1) => {
    if (busy.current) return;
    busy.current = true;
    const card = order[0];
    const next = [...order.slice(1), card];
    if (!still) await animate(xs[card], way * far(), FLY);
    setOrder(next);
    if (still) xs[card].set(0);
    else animate(xs[card], 0, RETURN);
    busy.current = false;
    return next[0];
  };
  // Последняя выходит из-под стопки слева и ложится наверх.
  const bringBack = async () => {
    if (busy.current) return;
    busy.current = true;
    const card = order[total - 1];
    const next = [card, ...order.slice(0, total - 1)];
    if (!still) await animate(xs[card], -far(), FLY);
    setOrder(next);
    if (still) xs[card].set(0);
    else animate(xs[card], 0, RETURN);
    busy.current = false;
    return next[0];
  };

  const press = async (way: 1 | -1) => {
    const now = way > 0 ? await sendBack(1) : await bringBack();
    if (now !== undefined) setSpoken(label(now));
  };

  const drop = (offset: number, velocity: number) => {
    const width = box.current?.clientWidth ?? WIDTH;
    if (Math.abs(offset) > width * THRESHOLD || Math.abs(velocity) > SPEED) sendBack(Math.sign(offset || velocity) as 1 | -1);
    else animate(xs[top], 0, RETURN);
  };

  const openView = () => {
    setView({ card: top, turn: 0 });
    setOpen(true);
  };
  const turn = (way: 1 | -1) => setView((v) => ({ card: (v.card + way + total) % total, turn: way }));
  const shown = cards[view.card];

  return (
    <section aria-label={`${name}, стопка из ${total} карточек`} aria-describedby={captionId} className="flex flex-col">
      <p className="sr-only">{label(top)}</p>
      <span className="sr-only" aria-live="polite">
        {open ? "" : spoken}
      </span>
      {/* Плашка `slider`: `color/bg/subtle`, поля 8, скругление 24 — и на мобилке: там стопка — уменьшенная
          копия десктопа, 304 / 660, заметки UI. */}
      <div ref={plate} className="rounded-(--ds-radius-block-24) bg-(--ds-color-bg-subtle) p-(--ds-space-8)">
        <div ref={box} aria-hidden="true" className="@container relative" style={{ aspectRatio: `${WIDTH} / ${height}` }}>
          {order.map((card, place) => (
            <Card
              key={card}
              card={cards[card]}
              slot={cards[place]}
              height={height}
              layer={total - place}
              x={xs[card]}
              // Тянуть можно и при «уменьшить движение»: карточка тогда сменяется сразу, без полёта.
              // Режим известен только в браузере — от него не зависит разметка сервера.
              draggable={place === 0}
              still={!!still}
              onDrop={drop}
              onOpen={place === 0 ? openView : undefined}
            />
          ))}
        </div>
      </div>
      {/* Ряд `controls`: кнопки L и на мобилке, зазор 16 — макет. */}
      <div className="flex items-center gap-(--ds-space-16)">
        <Button view="flat-secondary" size="l" iconOnly startIcon="chevron-left" aria-label={PREV} onClick={() => press(-1)} />
        <CaseCaptionText id={captionId}>{name}</CaseCaptionText>
        <span ref={back}>
          <ExpandButton label="Развернуть карточку" onOpen={openView} />
        </span>
        <Button view="flat-secondary" size="l" iconOnly startIcon="chevron-right" aria-label={NEXT} onClick={() => press(1)} />
      </div>
      <CaseViewer
        open={open}
        onClose={() => setOpen(false)}
        name={`${name}, ${label(view.card).toLowerCase()}`}
        aspect={shown.w / shown.h}
        source={plate}
        back={back}
        row={<CaseCaptionText>{name}</CaseCaptionText>}
        pager={{ index: view.card, total, prev: PREV, next: NEXT, onPrev: () => turn(-1), onNext: () => turn(1) }}
      >
        {/* На слух — какая карточка открыта, после каждого листания. */}
        <span className="sr-only" aria-live="polite">
          {open && view.turn ? label(view.card) : ""}
        </span>
        <motion.div
          key={view.card}
          initial={view.turn ? (still ? { opacity: 0 } : { opacity: 0, x: view.turn * 40 }) : false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <Image src={shown.src} alt="" aria-hidden="true" width={Math.round(shown.w * 3)} height={Math.round(shown.h * 3)} unoptimized className="block h-auto w-full" />
        </motion.div>
      </CaseViewer>
    </section>
  );
}

// Карточка на своём месте в стопке. Внешний слой — место: центр и поворот из макета, переход пружиной;
// внутренний — полёт и перетаскивание: сдвиг и наклон в сторону движения.
function Card({ card, slot, height, layer, x, draggable, still, onDrop, onOpen }: {
  card: StackCard;
  slot: StackCard;
  height: number;
  layer: number;
  x: MotionValue<number>;
  draggable: boolean;
  still: boolean;
  onDrop: (offset: number, velocity: number) => void;
  // Тап или клик по верхней карточке: если карточку потянули дальше порога Motion, просмотр не открывается.
  onOpen?: () => void;
}) {
  const tilt = useTransform(x, [-200, 200], [-TILT, TILT]);
  // Карточку потянули — нажатие уже не клик: Motion после перетаскивания мышью тап всё равно засчитывает.
  const dragged = useRef(false);
  return (
    <motion.div
      className="absolute"
      initial={false}
      animate={{ left: `${(slot.x / WIDTH) * 100}%`, top: `${(slot.y / height) * 100}%`, rotate: slot.rot }}
      transition={still ? { duration: 0 } : SETTLE}
      style={{ width: `${(card.w / WIDTH) * 100}%`, aspectRatio: `${card.w} / ${card.h}`, translate: "-50% -50%", zIndex: layer }}
    >
      <motion.div
        drag={draggable ? "x" : false}
        dragMomentum={false}
        onPointerDown={() => (dragged.current = false)}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={(_, info) => onDrop(info.offset.x, info.velocity.x)}
        onTap={() => !dragged.current && onOpen?.()}
        style={{ x, rotate: still ? 0 : tilt, touchAction: "pan-y" }}
        // Скругление 16 и обводка `border-subtle` — в долях ширины стопки, чтобы на мобилке уменьшаться вместе с ней.
        className={`relative h-full w-full overflow-hidden rounded-[2.4242cqw] ${draggable ? "cursor-grab active:cursor-grabbing" : ""} ${
          card.plain ? "shadow-(--ds-elevation-3)" : "border border-(--ds-color-fg-border-subtle) shadow-(--ds-elevation-2)"
        }`}
      >
        <Image src={card.src} alt="" fill unoptimized draggable={false} className="pointer-events-none object-cover select-none" />
      </motion.div>
    </motion.div>
  );
}
