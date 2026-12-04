import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function Page({ children }: { children: ReactNode }) {
  return (
    <>
      <Header casePage />
      {children}
      <Footer />
    </>
  );
}
