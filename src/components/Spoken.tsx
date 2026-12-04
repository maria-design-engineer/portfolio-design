import type { ReactNode } from "react";

// Текст, который скринридер читает иначе, чем он написан на экране: без многоточий, без точек
// между словами. На экране стоит `children`, скринридеру отдаётся `says`.
// Формулировки `says` — из рамок «♿️ Доступность · UX Writer» у макета.
export function Spoken({ says, children }: { says: ReactNode; children: ReactNode }) {
  return (
    <>
      <span className="sr-only">{says}</span>
      <span aria-hidden="true">{children}</span>
    </>
  );
}
