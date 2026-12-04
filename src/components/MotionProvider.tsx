"use client";

import { MotionConfig } from "motion/react";

// «Уменьшить движение» включается здесь, одной настройкой на всё приложение — plan.md,
// «Архитектурные решения»: Motion убирает сдвиги, повороты и масштаб и оставляет прозрачность.
// Анимации мимо Motion — на CSS — проверяют настройку сами, в globals.css.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
