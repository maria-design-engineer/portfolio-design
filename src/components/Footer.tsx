import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="rounded-t-(--ds-radius-mobile-40) bg-(--ds-color-bg-subtle) desk:rounded-none desk:bg-(--ds-color-bg-default)">
      <div className="mx-auto grid max-w-(--container-column) justify-center gap-(--ds-space-mobile-20) px-(--ds-space-mobile-20) pt-(--ds-space-mobile-10) pb-(--ds-space-mobile-20) max-desk:[&_img]:h-[15px] desk:flex desk:max-w-(--container-page) desk:items-center desk:justify-between desk:px-(--ds-space-32) desk:py-[100px]">
        <Logo />
        <p className="ds-text-small text-(--ds-color-fg-secondary)">© 2026 Мария Абрамович</p>
      </div>
    </footer>
  );
}
