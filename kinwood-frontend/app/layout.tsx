import type { Metadata } from "next";
import "./globals.css";
import {FamilyCodeProvider} from "./context/FamilyCodeContext";

export const metadata: Metadata = { title: "Kinwood — Every family has roots", description: "Create and explore your family tree." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><FamilyCodeProvider>{children}</FamilyCodeProvider></body></html>;
}
