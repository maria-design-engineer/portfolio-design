"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { CaseCaptionText } from "@/components/case/CaseFigure";
import type { Ribbon } from "@/content/case-analytics-center";

// Лента кейса — блок `ribbon-block` кейса «Аналитический центр», Т73: подложка `plate` и под ней подпись.
// Картинка — куски встык, во всю длину; правый конец уходит за край подложки, левые углы скруглены.
// Стикер `motion / Кейс Аналитический центр — ленты`: едет влево сама, по кругу, без шва — картинка стоит
// дважды, повтор скрыт от скринридера. Пауза — курсор, палец или фокус клавиатуры на ленте, Т24; причина ушла —
// едет дальше с того же места. «Уменьшить движение» — стоит, видно начало. Стрелок, протяжки и раскрытия нет.
// На слух — стикеры «лента стены» и «лента справочных данных»: область с именем, картинка звучит один раз.
// Механика движения — как у ленты «Живу», `LifeGallery.tsx`.
const SPEED = 30;
const WIDTH = 660;

const mod = (n: number, m: number) => ((n % m) + m) % m;

export function CaseRibbon({ ribbon }: { ribbon: Ribbon }) {
  const still = useReducedMotion() ?? false;
  const [hold, setHold] = useState({ cursor: false, finger: false, focus: false });
  const held = hold.cursor || hold.finger || hold.focus;
  const captionId = useId();
  const box = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const base = useMotionValue(0);
  const x = useTransform(base, (b) => (width ? -mod(b, width) : 0));

  // Ширина одной копии картинки — с неё лента начинается заново.
  useEffect(() => {
    const node = copy.current;
    if (!node) return;
    const measure = () => setWidth(node.offsetWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (still || held || !box.current?.offsetParent) return;
    base.set(base.get() + (SPEED * delta) / 1000);
  });

  // При «уменьшить движение» лента возвращается к началу.
  useEffect(() => {
    if (still) base.set(0);
  }, [still, base]);

  const part = (key: string, src: string, w: number, h: number) => (
    <Image key={key} src={src} alt="" width={w} height={h} unoptimized loading="lazy" draggable={false} className="block h-full w-auto max-w-none" />
  );

  return (
    <section
      aria-label={ribbon.name}
      aria-describedby={captionId}
      // Лента получает фокус по Tab — пауза с клавиатуры, стикер доступности.
      tabIndex={0}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHold((h) => ({ ...h, cursor: true }))}
      onPointerLeave={(event) => event.pointerType === "mouse" && setHold((h) => ({ ...h, cursor: false }))}
      onPointerDown={(event) => event.pointerType !== "mouse" && setHold((h) => ({ ...h, finger: true }))}
      onPointerUp={(event) => event.pointerType !== "mouse" && setHold((h) => ({ ...h, finger: false }))}
      onPointerCancel={() => setHold((h) => ({ ...h, finger: false }))}
      // Пауза по фокусу — только от клавиатуры, как у слайдера: щелчок мышью тоже ставит фокус.
      onFocus={(event) => setHold((h) => ({ ...h, focus: event.target.matches(":focus-visible") }))}
      onBlur={() => setHold((h) => ({ ...h, focus: false }))}
      className="flex flex-col rounded-(--ds-radius-mobile-15) outline-offset-2 desk:rounded-(--ds-radius-block-24)"
    >
      {/* Подложка `plate`: поля 10 и 5 на мобилке, 20 и 8 на десктопе; справа поля нет — лента уходит за край. */}
      <div className="overflow-hidden rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) py-(--ds-space-mobile-10) pr-(--ds-space-mobile-5) pl-(--ds-space-mobile-5) desk:rounded-(--ds-radius-block-24) desk:px-(--ds-space-8) desk:py-(--ds-space-20)">
        {/* Высота ленты — по ширине места: 416 и 150 при ширине 660 в макете, на мобилке в 310 / 660. */}
        <div className="relative" style={{ aspectRatio: `${WIDTH} / ${ribbon.height}` }}>
          <div
            ref={box}
            role="img"
            aria-label={ribbon.alt}
            className="absolute inset-y-0 left-0 right-[calc(var(--ds-space-mobile-5)*-1)] overflow-hidden rounded-l-(--ds-radius-mobile-10) desk:right-[calc(var(--ds-space-8)*-1)] desk:rounded-l-(--ds-radius-block-16)"
          >
            {/* Лента едет своим слоем — `will-change`, как у «Живу»: без него остаются полосы-следы. */}
            <motion.div style={{ x }} className="flex h-full w-max will-change-transform">
              <div ref={copy} className="flex h-full">
                {ribbon.parts.map((p, i) => part(`a${i}`, p.src, p.width, p.height))}
              </div>
              <div aria-hidden="true" className="flex h-full">
                {ribbon.parts.map((p, i) => part(`b${i}`, p.src, p.width, p.height))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <div className="flex">
        <CaseCaptionText id={captionId}>{ribbon.caption}</CaseCaptionText>
      </div>
    </section>
  );
}
