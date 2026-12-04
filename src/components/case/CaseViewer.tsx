"use client";

import { type ReactNode, type RefObject, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { animate, useReducedMotion } from "motion/react";
import { Button } from "ds";

// Просмотр картинки, слайдера и видео кейса поверх страницы — секция «UI Просмотр картинок и видео
// · 14.10.2026», этап 57 плана. Стикер `motion / Кейс — просмотр картинки и видео`: паранджа и карточка —
// как у окна формы; карточка вырастает из своей плашки и уходит обратно в неё; при «уменьшить движение»
// паранджа и карточка проявляются прозрачностью. Закрытие — крестик, нажатие на паранджу, Esc.
// Слова — стикер «♿️ Доступность · UX Writer · Просмотр картинки и видео»: окно — диалог с именем
// подписи, крестик «Закрыть просмотр»; открыл — фокус на крестике; закрыл — на кнопке «Развернуть».
// Окно — родной `dialog`, как у формы: фокус внутри, Esc и закрытая для скринридера страница — браузер.
// Стоит в корне страницы, в `body`, как окно формы, а не внутри раздела кейса: внутри раздела курсор
// VoiceOver в Safari шагал из окна в погасшую страницу — «пустой объект, регион», — находка этапа 68.
// В разметке сервера окна нет: оно нужно только после нажатия.
const CLOSE_NAME = "Закрыть просмотр";

/** Листание в просмотре — стопки кейса, стикер `motion / Кейс — стопка: открыть, смахнуть, листать в просмотре`
 *  `2171:91073`: десктоп — стрелки по краям экрана и клавиши ← →, мобилка — стрелки в ряду под картинкой по бокам
 *  от подписи и смах вбок; счётчик «1 / 4» — на десктопе слева в ряду, на мобилке над подписью. Рамки
 *  «Просмотр — стопка · Desktop 1440» `2170:90915` и «· Mobile 360» `2170:92824`. */
export type ViewerPager = { index: number; total: number; prev: string; next: string; onPrev: () => void; onNext: () => void };
// Смах вбок в просмотре — дальше 40 точек и больше вбок, чем вверх-вниз.
const SWIPE = 40;
const noSubscribe = () => () => {};
// Числа движения — как у окна формы, `request-dialog` в globals.css.
const OPEN = { duration: 0.4, ease: [0.16, 1, 0.3, 1] } as const;
const CLOSE = { duration: 0.24, ease: "easeOut" } as const;

// Кнопка `expand` в ряду под плашкой: `Button` `Flat-secondary` L, иконка `Full Screen Maximize` 16 —
// на мобилке тоже L, иконки 12 в наборе нет. Иконка — декор, имя даёт `aria-label`.
export function ExpandButton({ label, onOpen }: { label: string; onOpen: () => void }) {
  return <Button view="flat-secondary" size="l" iconOnly startIcon="full-screen-maximize" aria-label={label} onClick={onOpen} />;
}

// Видимая кнопка внутри обёртки: у кнопок по ширине окна две копии, M и L, одна из них спрятана.
// Обёртка сама может быть кнопкой — фото ленты «Обо мне»: тогда фокус возвращается на неё.
const visibleButton = (root: HTMLElement | null, label?: string) =>
  !label && root instanceof HTMLButtonElement
    ? root
    : [...(root?.querySelectorAll<HTMLButtonElement>(label ? `button[aria-label="${label}"]` : "button") ?? [])].find((b) => b.offsetParent);

// Окно. `aspect` — ширина к высоте содержимого: карточка облегает картинку или видео, на десктопе
// шириной 1160 и не выше окна, на мобилке во всю ширину экрана. `source` — плашка на странице, из неё
// карточка вырастает; `back` — обёртка кнопки «Развернуть», на неё возвращается фокус. `row` — ряд под картинкой;
// у фото ленты «Обо мне» подписи на экране нет, и ряда нет.
export function CaseViewer({ open, onClose, name, aspect, source, back, row, closeOnTap = false, pager, children }: {
  open: boolean;
  onClose: () => void;
  name: string;
  aspect: number;
  source: RefObject<HTMLElement | null>;
  back: RefObject<HTMLElement | null>;
  row?: ReactNode;
  // Нажатие на саму картинку закрывает окно — фото ленты «Обо мне», решение Марии 2026-10-17.
  closeOnTap?: boolean;
  pager?: ViewerPager;
  children: ReactNode;
}) {
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  // В браузере — да, на сервере — нет: окну нужен `document.body`.
  const client = useSyncExternalStore(noSubscribe, () => true, () => false);
  // Окно закрывается нажатием на паранджу, только если нажатие и началось, и кончилось на ней —
  // как у окна формы: выделение, отпущенное за краем карточки, его не закрывает.
  const pressedOutside = useRef(false);
  const closing = useRef(false);
  // Паранджа — мимо карточки по месту щелчка, а не по тому, кому щелчок достался: пока карточка раскрывается,
  // она `inert`, и щелчок по ней браузер отдаёт самому `dialog` — находка 1 ревью этапа 70.
  const onParanja = (event: { target: EventTarget; clientX: number; clientY: number }) => {
    if (event.target !== dialog.current) return false;
    // Карточка ещё раскрывается — её место меняется на глазах; щелчок в эти 0,4 с окно не закрывает.
    if (card.current?.inert) return false;
    const box = card.current?.getBoundingClientRect();
    if (!box) return true;
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  };

  // Сдвиг и масштаб карточки, при которых она лежит ровно на плашке страницы.
  const fromSource = () => {
    const from = source.current?.getBoundingClientRect();
    const to = card.current?.getBoundingClientRect();
    if (!from || !to || !to.width) return { x: 0, y: 0, scale: 1 };
    return {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: from.width / to.width,
    };
  };

  useEffect(() => {
    const node = dialog.current;
    if (!node || !card.current) return;
    if (open && !node.open) {
      closing.current = false;
      node.dataset.phase = "open";
      // Фокус на «Закрыть просмотр» — когда карточка раскрылась: на прозрачной раскрывающейся карточке
      // VoiceOver в Safari говорил одно «кнопка» — находка этапа 68, пункт 10, как у баннера в пункте 9.
      // До того карточка `inert` — фокуса внутри не берёт, и браузер при открытии ставит фокус на само окно;
      // `autofocus` у `dialog` Chrome не слушал и ставил фокус на первую кнопку.
      const box = card.current;
      box.inert = true;
      node.showModal();
      const at = fromSource();
      animate(box, still ? { opacity: [0, 1] } : { x: [at.x, 0], y: [at.y, 0], scale: [at.scale, 1], opacity: [0, 1] }, OPEN).then(() => {
        box.inert = false;
        if (node.open && !closing.current) visibleButton(box, CLOSE_NAME)?.focus();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = async () => {
    const node = dialog.current;
    if (!node?.open || closing.current || !card.current) return;
    closing.current = true;
    node.dataset.phase = "closing";
    card.current.inert = false;
    const at = fromSource();
    await animate(card.current, still ? { opacity: 0 } : { x: at.x, y: at.y, scale: at.scale, opacity: 0 }, CLOSE);
    node.close();
    animate(card.current, { x: 0, y: 0, scale: 1, opacity: 1 }, { duration: 0 });
    visibleButton(back.current)?.focus();
    onClose();
  };

  if (!client) return null;
  return createPortal(
    <dialog
      ref={dialog}
      aria-label={name}
      // Фокус на самом окне, пока карточка раскрывается, — эффект открытия выше.
      tabIndex={-1}
      className={`case-viewer ${pager ? "case-viewer--pager" : ""}`}
      style={{ ["--viewer-aspect" as string]: aspect }}
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          const stops = [...event.currentTarget.querySelectorAll<HTMLElement>("button, a[href], [tabindex]")]
            .filter((element) => element.tabIndex >= 0 && element.offsetParent && !element.matches(":disabled") && !element.closest("[inert]"));
          const first = stops[0];
          const last = stops.at(-1);
          const active = document.activeElement;
          const wrap = !stops.some((stop) => stop === active) || (event.shiftKey ? active === first : active === last);
          if (closing.current || wrap) {
            event.preventDefault();
            if (!closing.current) (event.shiftKey ? last : first)?.focus();
          }
        }
        if (!pager || closing.current) return;
        if (event.key === "ArrowLeft") pager.onPrev();
        if (event.key === "ArrowRight") pager.onNext();
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = onParanja(event);
      }}
      onClick={(event) => {
        if (pressedOutside.current && onParanja(event)) close();
        pressedOutside.current = false;
      }}
    >
      {/* Карточка `viewer`: `color/bg/subtle`, скругление 24 на десктопе и 10 на мобилке; под картинкой
          ряд `controls` — поля 32 и 16 снизу на десктопе, 20 по бокам на мобилке. */}
      <div
        ref={card}
        className="case-viewer__card relative flex flex-col gap-(--ds-space-mobile-10) overflow-hidden rounded-(--ds-radius-mobile-10) bg-(--ds-color-bg-subtle) desk:gap-(--ds-space-16) desk:rounded-(--ds-radius-block-24) desk:pb-(--ds-space-16)"
      >
        {/* Крестик `close` поверх картинки, в углу; в разметке первый — Tab начинается с него, стикер UX Writer: `Flat-secondary` M на мобилке и L на десктопе. */}
        <div className="absolute z-10 top-(--ds-space-mobile-10) right-(--ds-space-mobile-10) desk:top-(--ds-space-16) desk:right-(--ds-space-16)">
          <Button view="flat-secondary" size="m" iconOnly startIcon="dismiss" aria-label={CLOSE_NAME} onClick={close} className="desk:hidden" />
          <Button view="flat-secondary" size="l" iconOnly startIcon="dismiss" aria-label={CLOSE_NAME} onClick={close} className="hidden desk:inline-flex" />
        </div>
        <div
          className="relative overflow-hidden rounded-(--ds-radius-mobile-10) desk:rounded-(--ds-radius-block-24)"
          style={pager ? { touchAction: "pan-y" } : undefined}
          onClick={closeOnTap ? close : undefined}
          onPointerDown={pager ? (event) => (swipe.current = { x: event.clientX, y: event.clientY }) : undefined}
          onPointerUp={
            pager
              ? (event) => {
                  const from = swipe.current;
                  swipe.current = null;
                  if (!from) return;
                  const dx = event.clientX - from.x;
                  if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(event.clientY - from.y)) (dx < 0 ? pager.onNext : pager.onPrev)();
                }
              : undefined
          }
        >
          {children}
        </div>
        {pager ? (
          <div className="flex flex-col items-center gap-(--ds-space-mobile-10) px-(--ds-space-mobile-20) desk:flex-row desk:gap-(--ds-space-16) desk:px-(--ds-space-32)">
            {/* Счётчик видимый, на слух — строка в окне ниже: «Карточка 2 из 4». */}
            <span aria-hidden="true" className="ds-text-control-s shrink-0 text-(--ds-color-fg-secondary)">
              {pager.index + 1} / {pager.total}
            </span>
            <div className="flex w-full items-center gap-0 desk:flex-1">
              <Button view="flat-secondary" size="m" iconOnly startIcon="chevron-left" aria-label={pager.prev} onClick={pager.onPrev} className="desk:hidden" />
              {row}
              <Button view="flat-secondary" size="m" iconOnly startIcon="chevron-right" aria-label={pager.next} onClick={pager.onNext} className="desk:hidden" />
            </div>
          </div>
        ) : row ? (
          <div className="flex items-center gap-(--ds-space-mobile-10) px-(--ds-space-mobile-20) desk:gap-(--ds-space-16) desk:px-(--ds-space-32)">{row}</div>
        ) : null}
      </div>
      {/* Стрелки десктопа — по краям экрана, вне карточки; L, как у стопки на странице. */}
      {pager ? (
        <>
          <div className="absolute top-1/2 left-(--ds-space-32) hidden -translate-y-1/2 desk:block">
            <Button view="flat-secondary" size="l" iconOnly startIcon="chevron-left" aria-label={pager.prev} onClick={pager.onPrev} />
          </div>
          <div className="absolute top-1/2 right-(--ds-space-32) hidden -translate-y-1/2 desk:block">
            <Button view="flat-secondary" size="l" iconOnly startIcon="chevron-right" aria-label={pager.next} onClick={pager.onNext} />
          </div>
        </>
      ) : null}
    </dialog>,
    document.body,
  );
}
