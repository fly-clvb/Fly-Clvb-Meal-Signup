import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import { MemberProvider } from "@/components/MemberProvider";

export const metadata: Metadata = {
  title: "Meal Sign-Up",
  description: "Weekly meal sign-ups",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- shared font link, correct placement for the App Router root layout */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-ink text-parchment">
        <MemberProvider>
          <Header />
          <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-6">{children}</main>
        </MemberProvider>
      </body>
    </html>
  );
}
