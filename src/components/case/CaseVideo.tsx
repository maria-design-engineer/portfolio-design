"use client";

import { type RefObject, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Button } from "ds";
import { CaseCaptionText } from "@/components/case/CaseFigure";
import { CaseViewer, ExpandButton } from "@/components/case/CaseViewer";

// Видео кейса — блок `media-block`: плашка `plate` с видео и под ней подпись `caption`, как у слайдера.
// Стикер `motion / Кейс CRM — видео`: играет само, без звука, по кругу; ушло с экрана — стоит,
// вернулось — играет с того же места. Кнопка `play` в центре — `Button` `Primary-brand`, одна иконка:
// на паузе — Play, видна всегда; пока играет — Pause, видна под курсором и при фокусе клавиатуры.
// Телефон: касание видео показывает кнопку на 3 с, касание кнопки — пауза. При «уменьшить движение»
// видео само не включается: стоит первый кадр и кнопка «Запустить видео». Правило Марии, Т24: всё,
// что меняется само, посетитель может остановить. На слух — стикер «видео в разделе «Сценарий»».
// Развёрнутый просмотр — этап 57: в окне видео играет дальше с того же места, кнопка — как на странице;
// закрыл — на странице видео стоит там же, где его оставили в окне. Кнопка — «Развернуть видео: <подпись>».
const TOUCH_SHOW_MS = 3000;

export type CaseVideoText = {
  src: string;
  poster: string;
  name: string;
  caption: string;
  pause: string;
  play: string;
  /** Видео ждёт явного запуска, даже если системная настройка разрешает движение. */
  manualPlay?: boolean;
  /** Пропорции кадра, когда они отличаются от стандартной плашки. */
  aspect?: number;
  /** `wide` — экран компьютера во всю плашку, кейс CRM; `phone` — экран телефона по центру плашки, кейс атлета;
   *  `browser` — окно браузера по центру плашки, кейс AI-агента. */
  shape: "wide" | "phone" | "browser";
  /** Видимая часть кадра долями — рамка обрезки слоя в макете: `x`, `y` — отступ, `w`, `h` — размер. */
  crop?: { x: number; y: number; w: number; h: number };
};

// Место видео в плашке по рамкам макета. Телефон — 302×598 в плашке 660 на десктопе и 142×281 в 310
// на мобилке: одна доля ширины, 45,76%. Окно браузера — 429×500 в 660 и 202×235 в 310: 65%.
const SHAPE = {
  wide: "aspect-[660/394] rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-16)",
  phone: "mx-auto aspect-[302/598] w-[45.76%] rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-24)",
  browser: "mx-auto aspect-[429/500] w-[65%] rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-16)",
};
// В окне видео во всю карточку: ширина к высоте — та же, что у места на странице.
const ASPECT = { wide: 660 / 394, phone: 302 / 598, browser: 429 / 500 };
const VIEW_SHAPE = { wide: "aspect-[660/394]", phone: "aspect-[302/598]", browser: "aspect-[429/500]" };

export function CaseVideo({ video }: { video: CaseVideoText }) {
  const ref = useRef<HTMLVideoElement>(null);
  const big = useRef<HTMLVideoElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const captionId = useId();
  // Посетитель сам остановил видео — оно не включается снова, пока он не нажмёт кнопку.
  const [stopped, setStopped] = useState(false);
  // Ручной запуск и «уменьшить движение» ждут первого нажатия.
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [bigPlaying, setBigPlaying] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [open, setOpen] = useState(false);
  // Что сказать скринридеру после нажатия: новое имя кнопки.
  const [spoken, setSpoken] = useState("");
  // Перемотка видео окна, которая ждёт его длину. Окно закрыли раньше — ждать нечего, её снимает закрытие.
  const pending = useRef<(() => void) | null>(null);

  // Видно ли видео на экране.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  const canPlay = started || (!still && !video.manualPlay);
  const wanted = onScreen && !open && !stopped && canPlay;
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (wanted) node.play().catch(() => setPlaying(false));
    else node.pause();
  }, [wanted]);

  const press = () => {
    setStopped(playing);
    if (!playing) setStarted(true);
    setSpoken(playing ? video.play : video.pause);
  };

  // Окно: видео в нём продолжает с того же места и в том же состоянии, что на странице.
  const expand = () => {
    const page = ref.current;
    const view = big.current;
    if (page && view) {
      const time = page.currentTime;
      const playOn = !page.paused;
      // Перемотка встаёт, только когда видео в окне узнало свою длину.
      const go = () => {
        pending.current = null;
        view.currentTime = time;
        if (playOn) view.play().catch(() => setBigPlaying(false));
      };
      if (view.readyState >= 1) go();
      else {
        pending.current = go;
        view.addEventListener("loadedmetadata", go, { once: true });
      }
    }
    setOpen(true);
  };
  const collapse = () => {
    const page = ref.current;
    const view = big.current;
    if (view && pending.current) {
      // Видео окна так и не узнало длину: в окне ничего не играло, страница остаётся как была.
      view.removeEventListener("loadedmetadata", pending.current);
      pending.current = null;
    } else if (page && view) {
      page.currentTime = view.currentTime;
      setStopped(view.paused);
      if (!view.paused) setStarted(true);
      view.pause();
    }
    setOpen(false);
  };
  const pressBig = () => {
    const view = big.current;
    if (!view) return;
    if (view.paused) view.play().catch(() => setBigPlaying(false));
    else view.pause();
    // Состояние уже новое: стоит — кнопка теперь «Запустить видео», играет — «Остановить видео».
    setSpoken(view.paused ? video.play : video.pause);
  };

  return (
    <figure className="flex flex-col">
      <span className="sr-only" aria-live="polite">
        {open ? "" : spoken}
      </span>
      {/* Плашка `plate`: `color/bg/subtle`, поля 5 на мобилке и 8 на десктопе — как у слайдера. */}
      <div ref={plate} className="rounded-(--ds-radius-mobile-15) bg-(--ds-color-bg-subtle) p-(--ds-space-mobile-5) desk:rounded-(--ds-radius-block-24) desk:p-(--ds-space-8)">
        <Screen
          video={video}
          videoRef={ref}
          playing={playing}
          onPlaying={setPlaying}
          onPress={press}
          describedBy={captionId}
          className={SHAPE[video.shape]}
          load="metadata"
        />
      </div>
      {/* Ряд `controls` под плашкой: подпись и кнопка `expand` справа. */}
      <div className="flex items-center gap-(--ds-space-mobile-10) desk:gap-(--ds-space-16)">
        <CaseCaptionText id={captionId}>{video.caption}</CaseCaptionText>
        <span ref={back}>
          <ExpandButton label={`Развернуть видео: ${video.caption}`} onOpen={expand} />
        </span>
      </div>
      <CaseViewer
        open={open}
        onClose={collapse}
        name={video.caption}
        aspect={video.aspect ?? ASPECT[video.shape]}
        source={plate}
        back={back}
        row={
          <>
            {/* Страница под окном закрыта для скринридера: новое имя кнопки говорит окно. */}
            <span className="sr-only" aria-live="polite">
              {open ? spoken : ""}
            </span>
            <CaseCaptionText>{video.caption}</CaseCaptionText>
          </>
        }
      >
        <Screen
          video={video}
          videoRef={big}
          playing={bigPlaying}
          onPlaying={setBigPlaying}
          onPress={pressBig}
          className={VIEW_SHAPE[video.shape]}
          load="metadata"
        />
      </CaseViewer>
    </figure>
  );
}

// Экран видео с кнопкой `play` в центре — на странице и в окне просмотра.
function Screen({ video, videoRef, playing, onPlaying, onPress, describedBy, className, load }: {
  video: CaseVideoText;
  videoRef: RefObject<HTMLVideoElement | null>;
  playing: boolean;
  onPlaying: (playing: boolean) => void;
  onPress: () => void;
  describedBy?: string;
  className: string;
  load: "metadata" | "none";
}) {
  const [cursor, setCursor] = useState(false);
  const [touched, setTouched] = useState(false);
  const touchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Палец лёг, когда кнопки не было видно: касание только показывает её. Кнопка проявляется раньше,
  // чем палец поднят, и без этой метки нажатие досталось бы ей.
  const touchShows = useRef(false);

  useEffect(() => () => clearTimeout(touchTimer.current), []);

  const showButton = !playing || cursor || touched;
  const props = {
    view: "primary-brand" as const,
    iconOnly: true,
    startIcon: playing ? ("pause" as const) : ("play" as const),
    "aria-label": playing ? video.pause : video.play,
    onClick: () => {
      if (touchShows.current) {
        touchShows.current = false;
        return;
      }
      onPress();
    },
  };
  // Пока кнопка спрятана, касание по её месту только показывает её, а не ставит паузу. С клавиатуры
  // она видна в фокусе: класс `focus-visible` показывает её, Tab её не пропускает.
  const button = `transition-opacity duration-150 ease-out focus-visible:opacity-100 ${showButton ? "opacity-100" : "pointer-events-none opacity-0"}`;

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ aspectRatio: video.aspect }}
      onPointerEnter={(event) => event.pointerType === "mouse" && setCursor(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setCursor(false)}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse") return;
        touchShows.current = !showButton;
        setTouched(true);
        clearTimeout(touchTimer.current);
        touchTimer.current = setTimeout(() => setTouched(false), TOUCH_SHOW_MS);
      }}
      // Касание закончилось — метка снята, будь палец на кнопке или мимо неё.
      onClick={() => {
        touchShows.current = false;
      }}
    >
      <video
        ref={videoRef}
        src={video.src}
        poster={video.poster}
        aria-label={video.name}
        aria-describedby={describedBy}
        muted
        loop
        playsInline
        preload={load}
        onPlay={() => onPlaying(true)}
        onPause={() => onPlaying(false)}
        className="absolute inset-0 h-full w-full max-w-none object-cover"
        // Обрезка как в макете: кадр растянут так, что в рамку попадает ровно видимая часть; кадр шире
        // рамки — базовое правило `max-width: 100%` для видео снято.
        style={
          video.crop && {
            left: `${(-video.crop.x / video.crop.w) * 100}%`,
            top: `${(-video.crop.y / video.crop.h) * 100}%`,
            width: `${100 / video.crop.w}%`,
            height: `${100 / video.crop.h}%`,
          }
        }
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <Button {...props} size="m" className={`desk:hidden ${button}`} />
        <Button {...props} size="l" className={`hidden desk:inline-flex ${button}`} />
      </div>
    </div>
  );
}
