"use client";

import Link from "next/link";
import { CaseCard, type CaseCardProps } from "ds";
import type { Case } from "@/content/cases";
import { nbsp } from "@/lib/typography";
import { FRAME, MEDIA, screenSrc } from "./CaseScreens";
import { ScreenImage } from "./ScreenImage";

// Рамка картинки не уменьшается и стоит по центру карточки; лишнее по бокам обрезает карточка.
function Media({ item, device }: { item: Case; device: "desk" | "mob" }) {
  const frame = FRAME[device];
  return (
    <div
      // На слух картинка читается после описания, отдельной строкой под карточкой.
      aria-hidden="true"
      // Наведение на карточку: картинки чуть увеличиваются — решение Марии 2026-10-10.
      // Только при мыши и только когда «уменьшить движение» выключено. Увеличение ждёт 300 мс:
      // курсор, проведённый мимо, карточку не дёргает; ушёл — возврат сразу. Решение Марии 2026-10-11.
      className="absolute top-0 left-1/2 -translate-x-1/2 transition-[scale] duration-300 ease-out motion-safe:[@media(hover:hover)]:[.ds-case-card:hover_&]:scale-[1.03] motion-safe:[@media(hover:hover)]:[.ds-case-card:hover_&]:delay-300"
      style={{ width: frame.width, height: frame.height }}
    >
      {/* Картинка одним растром во всю рамку: 676×360 на десктопе, 330×273 на мобилке — слои компонентов
          `.Case / media` и `.Case / media-mobile` с тенями, фон прозрачный. Правка Марии в макете 2026-10-28. */}
      {item.cover ? (
        <ScreenImage
          src={device === "desk" ? item.cover : (item.coverMobile ?? item.cover)}
          alt=""
          width={device === "desk" ? 676 : 330}
          height={device === "desk" ? 360 : 273}
          unoptimized
          className={`absolute top-0 left-0 max-w-none select-none ${device === "desk" ? "h-[360px] w-[676px]" : "h-[273px] w-[330px]"}`}
        />
      ) : null}
      {(item.cover ? [] : MEDIA[item.id][device]).map((layer) => (
        <ScreenImage
          key={layer.n}
          src={screenSrc(item.id, layer)}
          alt=""
          width={layer.w}
          height={layer.h}
          unoptimized
          className="absolute top-0 left-0 max-w-none origin-top-left select-none"
          style={{
            width: layer.w,
            height: layer.h,
            ...(layer.top && { objectFit: "cover", objectPosition: "top" }),
            transform: `matrix(${layer.m[0]}, ${layer.m[2]}, ${layer.m[1]}, ${layer.m[3]}, ${layer.x}, ${layer.y})`,
            borderRadius: frame.radius,
            boxShadow: frame.shadow,
          }}
        />
      ))}
    </div>
  );
}

function Card({ item, device, name }: { item: Case; device: "desk" | "mob"; name: string }) {
  return (
    <CaseCard
      render={<Link href={item.href} aria-label={name} />}
      device={device === "desk" ? "desktop" : "mobile"}
      title={nbsp(item.title)}
      teaser={nbsp(item.teaser)}
      status={item.status}
      statusIcon="circle-small"
      domain={nbsp(item.domain)}
      tags={item.tags.map((tag) => ({ ...tag, label: nbsp(tag.label) }))}
      // В типах ds 1.0.4 проп `media` пересёкся с атрибутом `media` у ссылки и требует строку.
      // Компонент принимает картинку; приведение снимается, когда тип поправят в библиотеке.
      media={(<Media item={item} device={device} />) as unknown as CaseCardProps["media"]}
    />
  );
}

// Карточка на слух — рамка «♿️ Доступность · Блок кейсов»: «Кейс, 1 из 6» и заголовок, следом вся
// карточка — область, метка «В работе», теги, описание, картинка. На экране картинка первая, на слух
// последняя: сначала человек узнаёт, что это за кейс. Видимая карточка от скринридера скрыта —
// порядок чтения у неё свой, и звучала бы она словом «article» без имени.
const CASE_WORD = "Кейс";

export function CaseItem({ item, device, className }: { item: Case; device: "desk" | "mob"; className?: string }) {
  return (
    <li className={className}>
      {/* Карточка — ссылка, имя ссылки — слово «Кейс» и заголовок карточки; в обход клавишей Tab входит.
          Номер в имени не стоит: место в списке VoiceOver называет сам — стикер «Блок кейсов» `1008:7199`,
          находка этапа 68. Следом на слух читается вся карточка: область, метка, теги, описание, картинка. */}
      <Card item={item} device={device} name={`${CASE_WORD}. ${item.title}`} />
      <div className="sr-only">
        <p>{item.domain}</p>
        {item.status ? <p>{item.status}</p> : null}
        <p>{item.tags.map((tag) => tag.label).join(", ")}</p>
        <p>{item.teaser}</p>
        <span role="img" aria-label={item.alt} />
      </div>
    </li>
  );
}
