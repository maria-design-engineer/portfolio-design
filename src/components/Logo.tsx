import { asset } from "@/lib/asset";
import Image from "next/image";

export function Logo() {
  return (
    <span aria-hidden="true" className="block">
      <Image src={asset("/brand/wordmark-mobile.png")} alt="" width={158} height={15} unoptimized className="block desk:hidden" />
      <Image src={asset("/brand/wordmark-desktop.png")} alt="" width={248} height={24} unoptimized className="hidden desk:block" />
    </span>
  );
}
