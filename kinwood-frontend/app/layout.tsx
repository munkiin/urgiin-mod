import {LanguageProvider} from "./language";
import "./globals.css";
import {FamilyCodeProvider} from "./context/FamilyCodeContext";


export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body><LanguageProvider><FamilyCodeProvider>{children}</FamilyCodeProvider></LanguageProvider></body></html>;
}
