import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-(--ds-color-bg-default)">
      <div className="mx-auto flex max-w-(--container-column) flex-col items-start gap-(--ds-space-mobile-20) px-(--ds-space-mobile-10) py-(--ds-space-mobile-40) desk:max-w-(--container-page) desk:flex-row desk:items-center desk:justify-between desk:px-(--ds-space-32) desk:py-[100px]">
        <Logo />
        <p className="ds-text-small text-(--ds-color-fg-secondary)">© 2026 Мария Абрамович</p>
      </div>
    </footer>
  );
}
