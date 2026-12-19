"use client";

import {createContext, useContext, useEffect, useState, type ReactNode} from "react";
import {usePathname} from "next/navigation";
import {messages} from "./messages";

type Language = "mn" | "en";
const LanguageContext = createContext({language:"mn" as Language, toggle:()=>{}});
const key = "7generation.language";

export function LanguageProvider({children}:{children:ReactNode}) {
  const [language,setLanguage]=useState<Language>("mn");
  const pathname=usePathname();
  useEffect(()=>{
    try { if(localStorage.getItem(key)==="en") setLanguage("en"); } catch {}
  },[]);
  useEffect(()=>{
    document.documentElement.lang=language;
  },[language,pathname]);
  function toggle(){
    const next=language==="mn"?"en":"mn";
    setLanguage(next);
    try { localStorage.setItem(key,next); } catch {}
  }
  return <LanguageContext.Provider value={{language,toggle}}>
    <title>{language==="mn"?"7 Generation — Ургийн мод":"7 Generation — Family tree"}</title>
    <meta name="description" content={language==="mn"?"Ургийн модоо бүтээж, гэр бүлийнхээ түүхийг хадгалаарай.":"Build your family tree and preserve your family history."}/>
    {pathname!=="/" && <div className="language-bar"><LanguageButton/></div>}
    {children}
  </LanguageContext.Provider>;
}

export function useLanguage(){
  const {language}=useContext(LanguageContext);
  const mn=language==="mn";
  function t(text:string){
    const pair=messages.get(text);
    if(pair)return pair[mn?0:1];
    if(/^(Failed to fetch|Load failed|NetworkError)/.test(text))
      return mn?"Сервертэй холбогдож чадсангүй.":"Could not reach the server.";
    return text;
  }
  return {mn,t,language};
}

export function LanguageButton(){
  const {language,toggle}=useContext(LanguageContext);
  const mn=language==="mn";
  return <button type="button" className="language-switch" onClick={toggle}
    lang={mn?"en":"mn"} aria-label={mn?"English":"Монгол"}>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>
    </svg>
    <span>{mn?"English":"Монгол"}</span><b aria-hidden="true">{mn?"EN":"MN"}</b>
  </button>;
}
