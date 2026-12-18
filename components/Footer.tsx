import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-5 px-4 py-3 sm:px-8">
        <span lang="ja" className="text-sm font-medium text-muted-foreground">日本語動詞活用練習</span>
        <a className="koga-home" href="https://andrekoga.com/" target="_blank" rel="noopener noreferrer">
          <Image src="/koga-avatar.png" unoptimized alt="" width={22} height={22} />
          Andre Koga’s homepage <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
    </footer>
  );
}
