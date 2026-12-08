import type { Metadata } from "next";
import { Gloock, Public_Sans } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const display = Gloock({ variable: "--font-display", subsets: ["latin"], weight: "400" });
const body = Public_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Loci: memory palace trainer",
  description: "Learn the method of loci and practice memorizing cards, numbers and objects.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteNav />
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-24 pt-8 sm:px-8">{children}</main>
        <Toaster position="bottom-center" theme="light" />
      </body>
    </html>
  );
}
