import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "파이퍼 대출진단",
  description: "부동산 담보대출 규제 진단 서비스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
