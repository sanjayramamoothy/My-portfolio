import { Syne, DM_Mono } from "next/font/google";
import "./globals.css";
import RefreshRedirect from "@/components/RefreshRedirect";

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata = {
  title: "Sanjay | Cloud & DevOps Portfolio",
  description:
    "Portfolio of Sanjay Ramamoorthy — Pre-Final Year CSE Student exploring Cloud Computing, DevOps practices, and practical software development.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${syne.variable} ${dmMono.variable}`}>
      <body>
        <RefreshRedirect />
        {children}
      </body>
    </html>
  );
}
