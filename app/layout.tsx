import type { Metadata } from "next";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Japanese Verbs | Andre Koga",
  description: "Japanese Verb Conjugation Practice",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <a href="#main" className="sr-only z-50 rounded-md bg-card px-4 py-3 focus:not-sr-only focus:absolute focus:top-2 focus:left-2">Skip to content</a>
          <Header />

          <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pt-7 pb-12 sm:px-8 sm:pt-11">
            {children}
          </main>

          <Footer />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
