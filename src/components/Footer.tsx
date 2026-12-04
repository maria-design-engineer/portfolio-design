import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-(--ds-color-bg-default)">
      <div className="mx-auto flex max-w-(--container-column) items-center justify-between gap-(--ds-space-mobile-10) px-(--ds-space-mobile-10) py-(--ds-space-mobile-40) desk:max-w-(--container-page) desk:px-(--ds-space-32) desk:py-[100px]">
        <Logo />
        <p className="ds-text-small text-(--ds-color-fg-secondary)">© 2026 Мария Абрамович</p>
      </div>
    </footer>
  );
}
