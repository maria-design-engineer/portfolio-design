import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-(--ds-color-bg-default)">
      <div className="mx-auto grid max-w-(--container-column) justify-center gap-(--ds-space-mobile-20) p-(--ds-space-mobile-40) max-desk:[&_img]:h-[15px] desk:flex desk:max-w-(--container-page) desk:items-center desk:justify-between desk:px-(--ds-space-32) desk:py-[100px]">
        <Logo />
        <p className="ds-text-small text-(--ds-color-fg-secondary)">© 2026 Мария Абрамович</p>
      </div>
    </footer>
  );
}
