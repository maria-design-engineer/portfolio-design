"use client";

import { asset } from "@/lib/asset";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "ds";
import { Logo } from "./Logo";
import { TELEGRAM_LABEL, TELEGRAM_URL } from "@/lib/contacts";

const POSITION_SPOKEN = "AI-native, design, code";
const NAV_LABEL = "Главное меню";
const ABOUT_PATH = "/about/";
const ABOUT_LABEL = "Обо мне";

const MENU_OPEN_LABEL = "Меню";
const MENU_NAV_LABEL = "Разделы сайта";
const MENU_CLOSE_LABEL = "Закрыть меню";
// Закрытие окна — 240 мс, как у окна формы: стикер `motion / mobile / Меню бургера` `2221:21926`.
const MENU_CLOSE_MS = 240;

// С какой прокрутки шапка считается прилипшей. Стикер числа не называет, взято 8 px.
const STUCK_AFTER = 8;

// Шапка — слой `nav` макетов `Landing — Desktop 1446` и `Landing — Mobile 360`.
// Стоит слоем выше всего содержимого страницы: карточки и картинки блоков уходят под неё.
// При прокрутке остаётся наверху и меняет вид на прилипший — стикеры `motion / Шапка nav`,
// образцы `nav-sticky` и `nav-sticky-mobile`. Место под шапку при этом не меняется: страница не дёргается.
// Виды и переход описаны в globals.css, классы `site-header`.
export function Header({ casePage = false }: { casePage?: boolean }) {
  const [stuck, setStuck] = useState(false);
  const pathname = usePathname();
  const aboutCurrent = pathname === ABOUT_PATH || pathname === "/about";
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > STUCK_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="site-header sticky top-0 z-50" data-stuck={stuck} data-case={casePage}>
      <div className="site-header__panel">
        <div className="shrink-0 desk:hidden">
          <Button
            view="flat"
            size="m"
            iconOnly
            startIcon="line-horizontal-3-regular"
            aria-label={MENU_OPEN_LABEL}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          />
        </div>
        <div className="site-header__brand">
          <Link href="/" aria-label="Мария Абрамович, на главную" className="block rounded-(--ds-radius-control-xs)">
            <Logo />
          </Link>
          <p>
            <span className="sr-only">{POSITION_SPOKEN}</span>
            <Image src={asset("/brand/tagline-mobile.png")} alt="" width={147} height={16} unoptimized className="block h-[16px] w-[147px] object-contain desk:hidden" />
            <Image src={asset("/brand/tagline-desktop.png")} alt="" width={201} height={20} unoptimized className="hidden h-[20px] w-[201px] object-contain desk:block" />
          </p>
        </div>
        <nav aria-label={NAV_LABEL} className="ml-auto shrink-0 desk:flex desk:items-center desk:gap-(--ds-space-24)">
          <span className="hidden desk:contents">
            <Button view="flat" size="xl" href={asset(ABOUT_PATH)} aria-current={aboutCurrent ? "page" : undefined}>
              {ABOUT_LABEL}
            </Button>
            <Button view="primary-brand" size="xl" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              {TELEGRAM_LABEL}
            </Button>
          </span>
          {!casePage && (
            <span className="contents desk:hidden">
              <Button view="primary-brand" size="m" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={TELEGRAM_LABEL}>
                <Image src={asset("/brand/telegram.svg")} alt="" width={12} height={12} unoptimized />
              </Button>
            </span>
          )}
        </nav>
        {casePage && (
          <span className="site-header__case-contact desk:hidden">
            <Button view="primary-brand" size="m" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              <span className="flex items-center gap-(--ds-space-8)">
                <Image src={asset("/brand/telegram-case.svg")} alt="" width={12} height={12} unoptimized />
                {TELEGRAM_LABEL}
              </span>
            </Button>
          </span>
        )}
      </div>
      <MobileMenu open={menuOpen} onClose={closeMenu} pathname={pathname} aboutCurrent={aboutCurrent} />
    </header>
  );
}

function MobileMenu({ open, onClose, pathname, aboutCurrent }: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  aboutCurrent: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Нажатие по парандже закрывает окно, только если и началось, и кончилось на ней — как у окна формы.
  const pressedOutside = useRef(false);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    clearTimeout(closing.current);
    if (open && !node.open) {
      node.showModal();
      setPhase("open");
    } else if (!open && node.open) {
      setPhase("closing");
      closing.current = setTimeout(() => {
        node.close();
        setPhase("closed");
      }, MENU_CLOSE_MS);
    }
  }, [open]);

  // Переход на другую страницу закрывает окно сразу. Окно открыто, а окно браузера стало шире 1023 —
  // бургера там нет, окно закрывается.
  const shownOn = useRef(pathname);
  useEffect(() => {
    if (shownOn.current === pathname) return;
    shownOn.current = pathname;
    clearTimeout(closing.current);
    dialog.current?.close();
    setPhase("closed");
    onClose();
  }, [pathname, onClose]);
  useEffect(() => {
    const desk = window.matchMedia("(min-width: 1024px)");
    const onChange = () => desk.matches && onClose();
    desk.addEventListener("change", onChange);
    return () => desk.removeEventListener("change", onChange);
  }, [onClose]);

  return (
    <dialog
      ref={dialog}
      aria-label={MENU_OPEN_LABEL}
      data-phase={phase}
      className="nav-menu"
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const firstLink = event.currentTarget.querySelector<HTMLAnchorElement>("nav a");
        const closeButton = event.currentTarget.querySelector<HTMLButtonElement>("button");
        const focused = document.activeElement;
        if (event.shiftKey && focused === firstLink) {
          event.preventDefault();
          closeButton?.focus();
        } else if (!event.shiftKey && focused === closeButton) {
          event.preventDefault();
          firstLink?.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === dialog.current;
      }}
      onClick={(event) => event.target === dialog.current && pressedOutside.current && onClose()}
    >
      <div className="nav-menu__panel relative flex flex-col gap-(--ds-space-mobile-10) rounded-(--ds-radius-mobile-40) bg-(--ds-color-bg-subtle) px-(--ds-space-mobile-20) py-(--ds-space-mobile-40)">
        {/* Нажатый пункт закрывает окно сразу, без перехода: прежнюю страницу Next держит спрятанной, и окно,
            оставшееся открытым в её шапке, открылось бы снова по «Назад». Пункт открытой страницы адрес не меняет —
            закрывается так же. Обработчик на `nav`: `Button` со ссылкой своё `onClick` на `a` не переносит. */}
        <nav
          aria-label={MENU_NAV_LABEL}
          onClick={(event) => {
            if (!(event.target as Element).closest("a[href]")) return;
            clearTimeout(closing.current);
            dialog.current?.close();
            setPhase("closed");
            onClose();
          }}
        >
          <ul role="list" className="flex flex-col gap-(--ds-space-mobile-10)">
            <li className="flex">
              <Button view="flat" size="m" href={asset(ABOUT_PATH)} aria-current={aboutCurrent ? "page" : undefined} className="w-full">
                {ABOUT_LABEL}
              </Button>
            </li>
          </ul>
        </nav>
        <span className="absolute top-(--ds-space-mobile-10) right-(--ds-space-mobile-10)">
          <Button view="flat-secondary" size="m" iconOnly startIcon="dismiss" aria-label={MENU_CLOSE_LABEL} onClick={onClose} />
        </span>
      </div>
    </dialog>
  );
}
