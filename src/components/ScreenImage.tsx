"use client";

import Image, { type ImageProps } from "next/image";

// Экран картинки кейса: прозрачен, пока файл не загрузился, и проявляется вместе с тенью — иначе тень
// пустой рамки видна раньше картинки, замечание Марии 2026-10-15. Отметка `data-loaded` ставится
// на загрузке; вид и случай без JavaScript — globals.css, `.case-screen`.
export function ScreenImage({ className = "", alt, ...props }: ImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      className={`case-screen ${className}`}
      onLoad={(event) => {
        event.currentTarget.dataset.loaded = "";
      }}
    />
  );
}
