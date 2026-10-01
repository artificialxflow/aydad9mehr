import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "آیداد | سامانه هوشمند امنیت و حمایت حقوقی",
  description:
    "آیداد؛ پلتفرم امنیت شخصی، هشدار اضطراری و مشاوره حقوقی و روانشناسی.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
