import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Kinwood — Every family has roots", description: "A family tree prototype." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
