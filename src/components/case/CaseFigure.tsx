"use client";

import { type ReactNode, useId, useRef, useState } from "react";
import Image from "next/image";
import { CaseViewer, ExpandButton } from "@/components/case/CaseViewer";
import { nbsp } from "@/lib/typography";

// Картинка кейса с рядом `controls` под плашкой: подпись `caption` и кнопка `expand` справа — этап 57.
// `children` — плашка со своей раскладкой; в окне просмотра — та же картинка, тот же alt.
// Подпись привязана к картинке; кнопка — «Развернуть: <подпись>», стикер UX Writer.
export type CaseImage = { src: string; alt: string; width: number; height: number };

export function CaseFigure({ caption, image, children }: { caption: string; image: CaseImage; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const plate = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const captionId = useId();
  return (
    <figure className="flex flex-col" aria-describedby={captionId}>
      <div ref={plate}>{children}</div>
      <div className="flex items-center gap-(--ds-space-mobile-10) desk:gap-(--ds-space-16)">
        <CaseCaptionText id={captionId}>{caption}</CaseCaptionText>
        <span ref={back}>
          <ExpandButton label={`Развернуть: ${caption}`} onOpen={() => setOpen(true)} />
        </span>
      </div>
      <CaseViewer
        open={open}
        onClose={() => setOpen(false)}
        name={caption}
        aspect={image.width / image.height}
        source={plate}
        back={back}
        row={<CaseCaptionText>{caption}</CaseCaptionText>}
      >
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized className="block h-auto w-full" />
      </CaseViewer>
    </figure>
  );
}

// Подпись `caption` в ряду под плашкой: `control/s`, серая, по центру, поля 16 и 4.
export function CaseCaptionText({ id, children }: { id?: string; children: string }) {
  return (
    <p id={id} className="ds-text-control-s flex-1 px-(--ds-space-16) py-(--ds-space-4) text-center text-(--ds-color-fg-secondary)">
      {nbsp(children)}
    </p>
  );
}
