"use client";

import {useEffect,useState} from "react";
import Script from "next/script";
import {signOut} from "./services/api";
import {LanguageButton,useLanguage} from "./language";

const facts={
  mn:[
    ["Арван зургаан салаа","Өөрөөсөө дөрвөн үе дээш тоолоход ургийн модонд тань 16 өвөг дээдсийн орон зай бий. Заримдаа нэг хүн хэд хэдэн салаанд давхар багтдаг."],
    ["Нэг үеийн зөрүү","Таны үеэлийн хүүхэд танаас нэг үе доор бичигдэнэ. Харин таны хүүхэд, үеэлийн тань хүүхэд хоёр нэг үеийнхэн юм."],
    ["Нэгэн угсаа","Таны өвөө, эмээгийн ах, эгч, дүү нарын ач, зээ нар тантай нэг үеийнхэн. Тэдний тухай өвөө, эмээгээсээ асуугаарай."]
  ],
  en:[
    ["Sixteen branches","Go back four generations and your tree has 16 places for great-great-grandparents. The same ancestor can fill more than one place."],
    ["One generation apart","Your cousin’s child sits one generation below you on the tree. Your child and your cousin’s child belong to the same generation."],
    ["A shared beginning","The grandchildren of your grandparents’ siblings belong to your generation. Ask a grandparent about their siblings to start tracing those branches."]
  ]
};

export default function Home(){
  const {mn,language}=useLanguage();
  const [signed,setSigned]=useState(false);
  const [index,setIndex]=useState(0);
  useEffect(()=>{setSigned(Boolean(localStorage.getItem("token")))},[]);
  const destination=signed?"/tree":"/signup";
  const action=signed?(mn?"Миний мод":"My tree"):(mn?"Бүртгүүлэх":"Sign up");
  const [title,body]=facts[language][index];
  return <div className="kinwood" lang={language}>
    <header>
      <a className="brand" href="#home"><span className="mark">✳</span>7 Generation</a>
      <nav className="nav" aria-label={mn?"Үндсэн цэс":"Main navigation"}>
        <a href="#facts">{mn?"Сонирхолтой баримт":"Fun facts"}</a>
        <LanguageButton/>
        {signed?<button onClick={()=>signOut()}>{mn?"Гарах":"Log out"}</button>:
          <a className="login" href="/login">{mn?"Нэвтрэх":"Log in"}</a>}
        <a className="button" href={destination}>{action}</a>
      </nav>
    </header>
    <main>
      <section className="hero" id="home">
        <canvas id="meadow" aria-label={mn?"Нарлаг нугад алимны модны дэргэд алхаж буй гэр бүл":"A family walking together beside an apple tree in a sunlit meadow"}/>
        <div className="hero-copy">
          <div className="eyebrow">{mn?"Танай гэр бүлийн түүх":"A place for your story"}</div>
          <h1>{mn?"Удам нэгтэй,":"Every family"}<br/>{mn?<em>үндэс нэгтэй.</em>:<>has <em>roots.</em></>}</h1>
          <p>{mn?"Удам угсаагаа таньж, нандин дурсамжаа хадгалаарай. Гэр бүлийнхээ үе үеийнхнийг нэг модонд холбоорой.":"Discover where you came from. Keep the stories that matter, and bring every branch of your family together."}</p>
          <div className="actions">
            <a className="button" href={destination}>{signed?(mn?"Модоо нээх":"Open my tree"):(mn?"Ургийн модоо бүтээх":"Start your family tree")}</a>
            <a className="subtle" href="#story">{mn?"Дэлгэрэнгүй":"Discover 7 Generation"}</a>
          </div>
        </div>
        <div className="bottom-note">{mn?"Жижигхэн мөчүүд түүх болон үлддэг.":"The little things become our stories."}</div>
      </section>
      <section className="story" id="story">
        <div className="portrait">
          <canvas id="portrait" aria-label={mn?"Хүүхэдтэйгээ алим түүж буй хүн":"Picking apples with a child"}/>
          <div className="caption">{mn?"Хуваалцах тусам дурсамж амилдаг.":"Memories grow when we share them."}</div>
        </div>
        <div>
          <div className="eyebrow">{mn?"Үе дамжсан түүх":"A living family history"}</div>
          <h2>{mn?"Нэр бүрийн":"Behind every"}<br/><em>{mn?"цаана түүх бий.":"name."}</em></h2>
          <p>{mn?"Өвөө, эмээгийн тань багын дурсамжаас эхлээд гэр бүлд шинээр мэндэлсэн бяцхан үрс хүртэл хүн бүр өөрийн гэсэн түүхтэй.":"From your grandparents’ earliest memories to the youngest members of your family, everyone has a story worth telling."}</p>
          <p>{mn?"7 Generation дээр ураг төрлийн холбоогоо тэмдэглэж, гэр бүлийнхээ түүхийг хамтдаа нээгээрэй.":"Follow the connections across generations and explore your family history together with 7 Generation."}</p>
          <a className="button secondary" href="#facts">{mn?"Сонирхолтой баримт унших":"Discover a family fact"}</a>
        </div>
      </section>
      <section id="facts" className="facts">
        <div className="eyebrow">{mn?"Сонирхолтой баримт":"Family facts"} · 0{index+1} / 03</div>
        <div aria-live="polite"><h2>{title}</h2><p>{body}</p></div>
        <button className="button secondary" onClick={()=>setIndex((index+1)%facts[language].length)}>{mn?"Дараагийн баримт":"Next fact"} →</button>
      </section>
      <section className="quote"><h2>{mn?"Удмынхаа түүхийг хойч үедээ үлдээгээрэй.":"Make your past part of your future."}</h2><a className="button" href={destination}>{action}</a></section>
    </main>
    <footer className="footer"><a className="brand" href="#home">✳ 7 Generation</a><span>{mn?"Ургийн мод":"Family tree"}</span><a href="#home">{mn?"Дээш буцах":"Back to top"} ↑</a></footer>
    <Script src="/kinwood.js" strategy="afterInteractive"/>
  </div>
}
