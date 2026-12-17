"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import LightSwitch from "@/components/LightSwitch";
import { verbCategories } from "@/lib/config/selectorConst";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  return (
    <header>
      <p className="bg-destructive/60 text-destructive-foreground px-2 py-1.5 text-center text-sm">
        This app is still under development!
      </p>
      <nav className="bg-background/95 supports-[backdrop-filter]:bg-background/60 border-b backdrop-blur">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/koga-icon.png" unoptimized alt="" width={32} height={32} />
              <span className="text-xl font-bold">日本語動詞活用練習</span>
            </Link>
            <div className="flex flex-wrap items-center justify-center gap-1">
              <Button asChild variant={pathname === "/" ? "default" : "ghost"} size="sm">
                <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
                  Practice
                </Link>
              </Button>
              {verbCategories.map(({ id, label }) => {
                const href = `/jlpt/${id.toLowerCase()}`;
                const active = pathname.toLowerCase() === href;
                return (
                  <Button asChild key={id} variant={active ? "default" : "ghost"} size="sm">
                    <Link href={href} aria-current={active ? "page" : undefined}>
                      {label}
                    </Link>
                  </Button>
                );
              })}
              <LightSwitch />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
