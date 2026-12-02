import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs'
import { cookies } from 'next/headers'
import { THEME_COOKIE_NAME, parseThemePreference, themeToDataAttribute } from '@/lib/theme'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pierson Fantasy",
  description: "Fantasy sports for the Pierson Family",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies()
  const themePreference = parseThemePreference(cookieStore.get(THEME_COOKIE_NAME)?.value)

  return (
    <ClerkProvider>
      <html
        lang="en"
        data-theme={themeToDataAttribute(themePreference)}
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col">{children}</body>
      </html>
    </ClerkProvider>
  );
}
