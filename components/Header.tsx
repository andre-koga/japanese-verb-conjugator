"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BookOpen, PencilLine } from "lucide-react";
import LightSwitch from "@/components/LightSwitch";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Practice", icon: PencilLine },
  { href: "/jlpt/n5", label: "Verb list", icon: BookOpen },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-1 px-3 py-2 sm:gap-4 sm:px-8 sm:py-3">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 rounded-md px-1 font-semibold">
          <Image src="/koga-icon.png" unoptimized alt="" width={26} height={26} className="[image-rendering:pixelated]" />
          <span className="text-sm tracking-tight sm:text-base">Doushikei</span>
        </Link>
        <div className="flex items-center gap-0.5 sm:gap-3">
          <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Main navigation">
            {navigation.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith("/jlpt/");
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-semibold whitespace-nowrap sm:gap-2 sm:px-3 sm:text-sm",
                    active ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted",
                  )}>
                  <Icon className="hidden size-4 sm:block" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>
          <LightSwitch />
        </div>
      </div>
    </header>
  );
}
