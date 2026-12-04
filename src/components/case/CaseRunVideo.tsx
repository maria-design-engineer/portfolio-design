"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { Button } from "ds";
import { CaseCaptionText } from "@/components/case/CaseFigure";
import { CaseViewer, ExpandButton } from "@/components/case/CaseViewer";

// Видео прогона — блок `media-block` кейса «Как собран этот сайт»: вертикальная рамка 298×500 по центру
// плашки, на мобилке тот же размер. Т84: без звука, идёт само; курсор, палец или фокус клавиатуры на
// видео — пауза, причина ушла — идёт дальше, правило Т24. Ушло с экрана — стоит. «Уменьшить движение» —
// стоит на первом кадре. По центру видео — кнопка `pause` `2100:89965`, Button Primary-brand L: видео идёт —
// «Пауза», стоит по выбору посетителя или из-за «уменьшить движение» — «Воспроизвести». Слова — стикер
// «♿️ Доступность · UX Writer · видео прогона media-block» `2037:54226`.
const NO_SUBSCRIBE = () => () => {};

export type RunVideo = { src: string; poster: string; name: string; caption: string };

export function CaseRunVideo({ video }: { video: RunVideo }) {
  const page = useRef<HTMLVideoElement>(null);
  const big = useRef<HTMLVideoElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const captionId = useId();
  const [hold, setHold] = useState({ cursor: false, finger: false, focus: false });
  const [onScreen, setOnScreen] = useState(false);
  const [open, setOpen] = useState(false);
  // Выбор посетителя кнопкой; пока не выбирал — видео стоит только при «уменьшить движение».
  // Режим известен только в браузере, поэтому читается после первой отрисовки — разметка сервера от него не зависит.
  const [chosen, setChosen] = useState<boolean | null>(null);
  const hydrated = useSyncExternalStore(NO_SUBSCRIBE, () => true, () => false);
  const stopped = chosen ?? (hydrated && !!still);

  useEffect(() => {
    const node = page.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  const wanted = onScreen && !open && !stopped && !hold.cursor && !hold.finger && !hold.focus;
  // «Воспроизвести» запускает сразу, даже когда курсор над видео: курсор держит паузу снова со следующего захода.
  const toggle = () => {
    if (stopped) setHold((h) => ({ ...h, cursor: false, finger: false }));
    setChosen(!stopped);
  };
  useEffect(() => {
    const node = page.current;
    if (!node) return;
    if (wanted) node.play().catch(() => {});
    else node.pause();
  }, [wanted]);

  // Окно: видео в нём идёт с того же места; закрыл — на странице идёт дальше оттуда, где оставили в окне.
  const expand = () => {
    const view = big.current;
    const from = page.current?.currentTime ?? 0;
    if (view) {
      const go = () => {
        view.currentTime = from;
        if (!stopped) view.play().catch(() => {});
      };
      if (view.readyState >= 1) go();
      else view.addEventListener("loadedmetadata", go, { once: true });
    }
    setOpen(true);
  };
  const collapse = () => {
    const view = big.current;
    if (view && page.current && view.readyState >= 1) page.current.currentTime = view.currentTime;
    view?.pause();
    setOpen(false);
  };

  return (
    <figure className="flex flex-col">
      {/* Плашка `plate`: `color/bg/subtle`, поля 8, скругление 24, видео по центру — и на мобилке. */}
      <div ref={plate} className="flex justify-center rounded-(--ds-radius-block-24) bg-(--ds-color-bg-subtle) p-(--ds-space-8)">
        {/* Курсор держит паузу над всей рамкой видео, кнопка внутри неё: иначе путь к кнопке запускал бы видео. */}
        <div
          className="relative w-full max-w-[298px]"
          onPointerEnter={(event) => event.pointerType === "mouse" && setHold((h) => ({ ...h, cursor: true }))}
          onPointerLeave={(event) => event.pointerType === "mouse" && setHold((h) => ({ ...h, cursor: false }))}
        >
          <video
            ref={page}
            src={video.src}
            poster={video.poster}
            aria-label={video.name}
            aria-describedby={captionId}
            tabIndex={0}
            muted
            loop
            playsInline
            preload="metadata"
            onPointerDown={(event) => event.pointerType !== "mouse" && setHold((h) => ({ ...h, finger: true }))}
            onPointerUp={(event) => event.pointerType !== "mouse" && setHold((h) => ({ ...h, finger: false }))}
            onPointerCancel={() => setHold((h) => ({ ...h, finger: false }))}
            // Пауза по фокусу — только от клавиатуры, как у слайдера: щелчок мышью фокус тоже ставит.
            onFocus={(event) => setHold((h) => ({ ...h, focus: event.currentTarget.matches(":focus-visible") }))}
            onBlur={() => setHold((h) => ({ ...h, focus: false }))}
            className="block aspect-[298/500] w-full rounded-(--ds-radius-block-16) object-cover"
          />
          <Button
            view="primary-brand"
            size="l"
            iconOnly
            startIcon={stopped ? "play" : "pause"}
            aria-label={stopped ? "Воспроизвести" : "Пауза"}
            onClick={toggle}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          />
        </div>
      </div>
      <div className="flex items-center gap-(--ds-space-16)">
        <CaseCaptionText id={captionId}>{video.caption}</CaseCaptionText>
        <span ref={back}>
          <ExpandButton label={`Развернуть видео: ${video.caption}`} onOpen={expand} />
        </span>
      </div>
      <CaseViewer
        open={open}
        onClose={collapse}
        name={video.caption}
        aspect={298 / 500}
        source={plate}
        back={back}
        row={<CaseCaptionText>{video.caption}</CaseCaptionText>}
      >
        <video ref={big} src={video.src} poster={video.poster} aria-label={video.name} muted loop playsInline preload="none" className="block aspect-[298/500] w-full object-cover" />
      </CaseViewer>
    </figure>
  );
}
