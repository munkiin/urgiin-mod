"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { signOut } from "./services/api";
import { LanguageButton, useLanguage } from "./language";
import { mountHome } from "./homeMotion";
const people = [
  [
    "Дорж",
    "Dorj",
    1950,
    "Өвөө",
    "Grandfather",
    "Дорж өвөө адуугаа услахаар явах бүрдээ хүү Батдаа уулсын нэрийг зааж өгдөг байжээ.",
    "On the way to water the horses, Dorj taught his son Bat the name of every peak.",
  ],
  [
    "Оюун",
    "Oyun",
    1952,
    "Эмээ",
    "Grandmother",
    "Оюун эмээ хүүгээ төрсөн жил алимны мод тарьжээ. Өдгөө ач охин Номин нь тэр модноос алим түүдэг.",
    "Oyun planted an apple tree the year her son was born. Now her granddaughter Nomin picks its apples.",
  ],
  [
    "Болд",
    "Bold",
    1954,
    "Өвөө",
    "Grandfather",
    "Болд өвөө охин Саруулдаа зориулж бяцхан морин хуур урлажээ. Одоо Номин тэр хуураар хөгжимдөж сурч байна.",
    "Bold made a small morin khuur for his daughter Saruul. Nomin is learning to play it today.",
  ],
  [
    "Цэцэг",
    "Tsetseg",
    1956,
    "Эмээ",
    "Grandmother",
    "Цэцэг эмээ дээл оёх бүрдээ үлдсэн торгоор нь зээ охиндоо үсний тууз хийж өгдөг.",
    "After sewing a deel, Tsetseg makes ribbons for her granddaughter from the remaining silk.",
  ],
  [
    "Бат",
    "Bat",
    1981,
    "Аав",
    "Father",
    "Бат аавтайгаа морь унаж сурсан голын эрэг дээр охиндоо анх морь унуулжээ.",
    "Bat gave his daughter her first riding lesson on the riverbank where his father taught him.",
  ],
  [
    "Саруул",
    "Saruul",
    1984,
    "Ээж",
    "Mother",
    "Саруул аавынхаа тоглосон аялгууг утсандаа бичиж аваад охиндоо орой бүр сонсгодог.",
    "Saruul recorded her father playing music. She plays it for her daughter every evening.",
  ],
  [
    "Номин",
    "Nomin",
    2016,
    "Охин",
    "Daughter",
    "Номин эмээгийнхээ ярьсан түүхүүдийг ногоон дэвтэрт зурж үлдээдэг. Эхний зураг нь алимны мод.",
    "Nomin draws her grandmother’s stories in a green notebook. Her first drawing was an apple tree.",
  ],
] as const;
const memories = [
  [
    "“Эмээ хамгийн улаан алимыг надад үлдээдэг байлаа. Жил бүр би тэр алиманд арай л ойртдог байлаа.”",
    "“Grandma always saved the reddest apple for me. Each year I grew a little closer to reaching it.”",
    "Номин",
    "Nomin",
    "2023",
  ],
  [
    "“Хүүгээ төрөхөд тарьсан мод маань анх цэцэглэсэн хавар Бат сургуульд орох гэж байсан юм.”",
    "“The tree I planted when my son was born first blossomed the spring before he started school.”",
    "Оюун",
    "Oyun",
    "1989",
  ],
  [
    "“Аав надад уул бүрийн нэрийг заасан. Одоо охин минь надаас түрүүлж нэрлэдэг болсон.”",
    "“My father taught me the name of each mountain. Now my daughter calls them out before I can.”",
    "Бат",
    "Bat",
    "2025",
  ],
];
const dates = [
  [
    "Хүү Бат нь төрсөн жил Оюун хашаандаа алимны мод тарьжээ. Суулгац нь тэр үед өвдөг ч хүрэхгүй намхан байв.",
    "The year her son Bat was born, Oyun planted an apple tree in the yard. The sapling barely reached her knees.",
  ],
  [
    "Батыг сургуульд орох хавар мод анх удаа цэцэглэв. Бат өглөө бүр шинээр дэлгэрсэн цэцгийг тоолдог байлаа.",
    "The spring before Bat started school, the tree bloomed for the first time. Each morning he counted the new blossoms.",
  ],
  [
    "Батын охин Номин эмээгийнхээ тарьсан модноос хамгийн улаан алимыг өөрөө түүж чадлаа.",
    "Bat’s daughter Nomin could finally reach the reddest apple on the tree her grandmother had planted.",
  ],
];
const questions = [
  [
    "Таныг бага байхад гэрт тань ямар үнэр хамгийн их үнэртдэг байсан бэ?",
    "What smell takes you back to your childhood home?",
  ],
  ["Таны нэрийг хэн, яагаад сонгосон бэ?", "Who chose your name, and why?"],
  [
    "Та анхны цалингаараа юу авсан бэ?",
    "What did you buy with your first paycheck?",
  ],
  [
    "Танай гэрийнхэн Цагаан сараар ямар тоглоом тоглодог байсан бэ?",
    "What games did your family play during Tsagaan Sar?",
  ],
  [
    "Та хүүхэд байхдаа хэний яриаг сонсох хамгийн дуртай байсан бэ?",
    "Whose stories did you love listening to as a child?",
  ],
  [
    "Та гэр бүлийнхээ ямар заншлыг бидэнд өвлүүлмээр байна вэ?",
    "Which family tradition would you like us to carry on?",
  ],
];

function Brand() {
  return (
    <a className="brand" href="#film" aria-label="7 Generation">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="wordmark"
        width="268"
        height="44"
        viewBox="0 0 268 44"
        aria-hidden="true"
      >
        <g transform="translate(22 22)">
          <circle r="21.1" stroke="#d5ae67" strokeWidth="1.3" fill="#14392c" />
          <path
            transform="rotate(0)"
            fill="#ffedbb"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path
            transform="rotate(45)"
            fill="#e2b667"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path
            transform="rotate(90)"
            fill="#ffedbb"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path
            transform="rotate(135)"
            fill="#e2b667"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path
            transform="rotate(180)"
            fill="#ffedbb"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path
            transform="rotate(225)"
            fill="#e2b667"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path
            transform="rotate(270)"
            fill="#ffedbb"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path
            transform="rotate(315)"
            fill="#e2b667"
            d="M0 -4.5C-2 -7 -5.3 -11 0 -17C5.3 -11 2 -7 0 -4.5L0 -12Z"
          />
          <path fill="#fff2c7" d="M0 -5Q0 0 5 0Q0 0 0 5Q0 0 -5 0Q0 0 0 -5" />
        </g>
        <path
          transform="translate(54 22) scale(.037)"
          fill="currentColor"
          d="M200 366Q169 366 156.5 348.0Q144 330 144 308Q144 288 153.5 257.0Q163 226 178.0 188.5Q193 151 209 114Q226 74 248.0 22.0Q270 -30 299.0 -97.0Q328 -164 364 -249L154 -251Q120 -252 99.0 -236.5Q78 -221 78 -180H15L22 -350H448V-259Q414 -190 389.5 -125.0Q365 -60 345.5 5.0Q326 70 308.5 140.0Q291 210 271 290Q264 318 246.5 342.5Q229 367 200 366ZM989 366Q881 366 805.0 318.5Q729 271 689.0 190.0Q649 109 649 10Q649 -58 670.5 -125.0Q692 -192 735.0 -246.5Q778 -301 843.5 -333.5Q909 -366 996 -366Q1023 -366 1057.0 -360.5Q1091 -355 1125.5 -344.0Q1160 -333 1187 -317L1183 -359H1260V-126H1195Q1186 -182 1160.0 -219.0Q1134 -256 1095.0 -275.0Q1056 -294 1009 -294Q957 -294 918.5 -270.0Q880 -246 855.0 -206.0Q830 -166 817.5 -115.0Q805 -64 805 -10Q805 76 829.0 143.0Q853 210 899.5 248.5Q946 287 1014 287Q1033 287 1059.0 284.0Q1085 281 1111.0 275.0Q1137 269 1155 260V167Q1155 140 1156.5 115.0Q1158 90 1159 77Q1143 78 1119.0 78.5Q1095 79 1084 80V3H1350V69Q1333 70 1320.5 73.0Q1308 76 1299.5 84.5Q1291 93 1287.0 110.0Q1283 127 1283 156V316H1259Q1230 316 1201.0 324.0Q1172 332 1139 342Q1108 351 1071.0 358.5Q1034 366 989 366ZM1619 366Q1546 366 1490.0 333.5Q1434 301 1403.0 241.5Q1372 182 1372 101Q1372 31 1403.0 -30.0Q1434 -91 1490.5 -128.5Q1547 -166 1622 -166Q1664 -166 1704.0 -154.5Q1744 -143 1776.5 -115.0Q1809 -87 1828.5 -39.0Q1848 9 1847 81L1519 87Q1519 141 1532.5 184.0Q1546 227 1577.0 252.0Q1608 277 1660 277Q1680 277 1705.5 270.0Q1731 263 1757.5 246.5Q1784 230 1807 202L1852 244Q1816 295 1775.0 321.5Q1734 348 1693.5 357.0Q1653 366 1619 366ZM1525 17H1709Q1708 -25 1697.5 -49.5Q1687 -74 1669.0 -85.0Q1651 -96 1627 -96Q1583 -96 1558.0 -64.5Q1533 -33 1525 17ZM1894 350V285Q1922 285 1934.0 274.0Q1946 263 1949.5 242.5Q1953 222 1953 196V28Q1953 10 1954.0 -12.5Q1955 -35 1957 -57Q1941 -56 1919.5 -55.5Q1898 -55 1887 -54V-130Q1933 -130 1965.0 -135.0Q1997 -140 2015.5 -147.0Q2034 -154 2041 -160H2090Q2092 -147 2092.0 -141.0Q2092 -135 2092.5 -129.5Q2093 -124 2096 -110Q2116 -126 2142.0 -138.5Q2168 -151 2194.0 -158.5Q2220 -166 2240 -166Q2332 -166 2370.5 -113.5Q2409 -61 2409 55V189Q2409 203 2408.0 228.5Q2407 254 2405 277Q2422 275 2441.0 274.5Q2460 274 2470 274V350H2208V285Q2236 285 2248.5 274.0Q2261 263 2264.5 242.5Q2268 222 2268 196L2267 54Q2267 -11 2248.5 -42.5Q2230 -74 2186 -74Q2161 -74 2136.5 -63.0Q2112 -52 2095 -37Q2095 -23 2095.0 -8.5Q2095 6 2095 20V189Q2095 203 2094.0 228.5Q2093 254 2091 277Q2107 275 2126.5 274.5Q2146 274 2156 274V350ZM2743 366Q2670 366 2614.0 333.5Q2558 301 2527.0 241.5Q2496 182 2496 101Q2496 31 2527.0 -30.0Q2558 -91 2614.5 -128.5Q2671 -166 2746 -166Q2788 -166 2828.0 -154.5Q2868 -143 2900.5 -115.0Q2933 -87 2952.5 -39.0Q2972 9 2971 81L2643 87Q2643 141 2656.5 184.0Q2670 227 2701.0 252.0Q2732 277 2784 277Q2804 277 2829.5 270.0Q2855 263 2881.5 246.5Q2908 230 2931 202L2976 244Q2940 295 2899.0 321.5Q2858 348 2817.5 357.0Q2777 366 2743 366ZM2649 17H2833Q2832 -25 2821.5 -49.5Q2811 -74 2793.0 -85.0Q2775 -96 2751 -96Q2707 -96 2682.0 -64.5Q2657 -33 2649 17ZM3018 285Q3046 285 3058.0 274.0Q3070 263 3073.5 242.5Q3077 222 3077 196V28Q3077 10 3078.0 -12.5Q3079 -35 3081 -57Q3065 -56 3043.5 -55.5Q3022 -55 3011 -54V-130H3051Q3090 -130 3122.5 -140.0Q3155 -150 3165 -160H3214Q3216 -150 3217.0 -122.5Q3218 -95 3218 -74Q3245 -107 3269.0 -127.0Q3293 -147 3316.5 -156.5Q3340 -166 3364 -166Q3399 -166 3425.0 -146.5Q3451 -127 3451 -83Q3451 -68 3444.0 -51.5Q3437 -35 3422.0 -24.0Q3407 -13 3381 -13Q3361 -13 3340.0 -25.0Q3319 -37 3316 -71Q3296 -71 3276.0 -54.5Q3256 -38 3240.5 -15.5Q3225 7 3219 26V189Q3219 203 3218.0 228.5Q3217 254 3215 277Q3231 275 3250.5 274.5Q3270 274 3280 274V350H3018ZM3750 350Q3748 336 3747.5 326.5Q3747 317 3746 304Q3712 338 3674.0 352.0Q3636 366 3597 366Q3533 366 3497.0 328.0Q3461 290 3461 233Q3461 185 3485.5 151.0Q3510 117 3550.5 95.5Q3591 74 3640.5 62.5Q3690 51 3740 49V-3Q3740 -29 3733.5 -50.0Q3727 -71 3711.5 -83.0Q3696 -95 3668 -94Q3649 -93 3631.0 -86.0Q3613 -79 3600 -66Q3608 -57 3610.0 -46.5Q3612 -36 3612 -28Q3612 -8 3596.0 13.5Q3580 35 3545 34Q3515 33 3499.0 13.0Q3483 -7 3483 -34Q3483 -74 3511.5 -103.5Q3540 -133 3588.0 -149.5Q3636 -166 3694 -166Q3782 -166 3830.5 -120.5Q3879 -75 3879 25Q3879 59 3879.0 83.0Q3879 107 3878.5 131.0Q3878 155 3878 189Q3878 203 3877.0 228.5Q3876 254 3874 277Q3891 275 3910.0 274.5Q3929 274 3939 274V350ZM3739 120Q3711 123 3686.0 130.0Q3661 137 3642.5 149.0Q3624 161 3613.5 178.0Q3603 195 3603 216Q3604 244 3621.0 256.0Q3638 268 3660 268Q3683 268 3703.0 258.0Q3723 248 3739 232Q3739 222 3739.0 212.5Q3739 203 3739 193Q3739 175 3739.0 156.5Q3739 138 3739 120ZM4168 366Q4138 366 4110.0 359.0Q4082 352 4060.0 332.5Q4038 313 4025.0 275.0Q4012 237 4012 174L4014 -67H3946V-150Q3977 -151 4006.0 -171.0Q4035 -191 4055.5 -223.0Q4076 -255 4083 -290H4157L4156 -150H4283V-73L4156 -70L4155 176Q4155 199 4159.5 221.5Q4164 244 4177.0 258.5Q4190 273 4215 273Q4229 273 4253.5 263.0Q4278 253 4306 213L4354 258Q4327 298 4298.0 320.0Q4269 342 4242.5 352.0Q4216 362 4196.0 364.0Q4176 366 4168 366ZM4357 285Q4385 285 4397.0 274.0Q4409 263 4412.5 242.5Q4416 222 4416 196V30Q4416 12 4417.0 -11.5Q4418 -35 4420 -57Q4404 -56 4382.5 -55.5Q4361 -55 4350 -54V-130Q4396 -130 4428.0 -135.0Q4460 -140 4478.5 -147.0Q4497 -154 4504 -160H4558V189Q4558 203 4557.0 228.5Q4556 254 4554 277Q4570 275 4589.5 274.5Q4609 274 4619 274V350H4357ZM4482 -239Q4448 -239 4426.0 -263.0Q4404 -287 4404 -321Q4404 -355 4427.0 -379.0Q4450 -403 4481 -403Q4513 -403 4534.5 -379.0Q4556 -355 4556 -321Q4556 -287 4536.0 -263.0Q4516 -239 4482 -239ZM4903 366Q4831 366 4773.0 335.0Q4715 304 4681.5 246.5Q4648 189 4648 111Q4648 28 4682.5 -34.5Q4717 -97 4774.5 -131.5Q4832 -166 4900 -166Q4972 -166 5029.0 -135.0Q5086 -104 5119.0 -46.5Q5152 11 5152 91Q5152 175 5120.0 237.0Q5088 299 5032.0 332.5Q4976 366 4903 366ZM4907 295Q4947 294 4967.5 267.0Q4988 240 4996.0 199.0Q5004 158 5004 116Q5004 79 4998.5 41.0Q4993 3 4981.0 -28.0Q4969 -59 4948.5 -78.0Q4928 -97 4898 -96Q4859 -95 4836.5 -68.0Q4814 -41 4804.5 -0.5Q4795 40 4795 84Q4795 135 4806.0 184.0Q4817 233 4841.5 264.5Q4866 296 4907 295ZM5198 350V285Q5226 285 5238.0 274.0Q5250 263 5253.5 242.5Q5257 222 5257 196V28Q5257 10 5258.0 -12.5Q5259 -35 5261 -57Q5245 -56 5223.5 -55.5Q5202 -55 5191 -54V-130Q5237 -130 5269.0 -135.0Q5301 -140 5319.5 -147.0Q5338 -154 5345 -160H5394Q5396 -147 5396.0 -141.0Q5396 -135 5396.5 -129.5Q5397 -124 5400 -110Q5420 -126 5446.0 -138.5Q5472 -151 5498.0 -158.5Q5524 -166 5544 -166Q5636 -166 5674.5 -113.5Q5713 -61 5713 55V189Q5713 203 5712.0 228.5Q5711 254 5709 277Q5726 275 5745.0 274.5Q5764 274 5774 274V350H5512V285Q5540 285 5552.5 274.0Q5565 263 5568.5 242.5Q5572 222 5572 196L5571 54Q5571 -11 5552.5 -42.5Q5534 -74 5490 -74Q5465 -74 5440.5 -63.0Q5416 -52 5399 -37Q5399 -23 5399.0 -8.5Q5399 6 5399 20V189Q5399 203 5398.0 228.5Q5397 254 5395 277Q5411 275 5430.5 274.5Q5450 274 5460 274V350Z"
        />
      </svg>
    </a>
  );
}
export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const { mn, language } = useLanguage();
  const lang = mn ? 0 : 1;
  const [signed, setSigned] = useState(false);
  const [slide, setSlide] = useState(0);
  const [year, setYear] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [copy, setCopy] = useState("idle");
  const [chosen, setChosen] = useState(1);
  const [expanded, setExpanded] = useState(true);
  const memory = memories[slide],
    person = people[chosen],
    question = questions[questionIndex][lang];
  useEffect(() => {
    function sync() {
      setSigned(Boolean(localStorage.getItem("token")));
    }
    sync();
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    const dispose = mountHome(root.current);
    return () => {
      dispose();
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    if (copy === "manual") field.current?.select();
    if (copy !== "copied") return;
    const timer = setTimeout(() => setCopy("idle"), 1800);
    return () => clearTimeout(timer);
  }, [copy, question]);
  async function copyQuestion() {
    try {
      await navigator.clipboard.writeText(question);
      setCopy("copied");
    } catch {
      setCopy("manual");
      field.current?.select();
    }
  }
  const destination = signed ? "/tree" : "/signup";
  const start = (
    <a href={destination} className="cta">
      {signed
        ? mn
          ? "Модоо нээх"
          : "Open my tree"
        : mn
          ? "Ургийн модоо бүтээх"
          : "Start your tree"}{" "}
      <span>→</span>
    </a>
  );
  return (
    <div ref={root} className="generation-home" lang={language}>
      <link rel="stylesheet" href="/home/home.css" precedence="home" />
      <link rel="icon" href="/home/mark.svg" />
      <header>
        <Brand />
        <nav>
          <a href="#album">{mn ? <>Дурсамж</> : <>Memories</>}</a>
          <a href="#tree">{mn ? <>Ургийн мод</> : <>Family tree</>}</a>
          <LanguageButton />
          {signed ? (
            <button className="account" onClick={() => signOut()}>
              {mn ? "Гарах" : "Log out"}
            </button>
          ) : (
            <a className="account" href="/login">
              {mn ? "Нэвтрэх" : "Log in"}
            </a>
          )}
          <a className="cta" href={destination}>
            {signed
              ? mn
                ? "Миний мод"
                : "My tree"
              : mn
                ? "Бүртгүүлэх"
                : "Sign up"}
          </a>
        </nav>
      </header>
      <div id="steps">
        <button aria-label="Өмнөх хэсэг / Previous section" hidden>
          ↑
        </button>
        <button aria-label="Дараах хэсэг / Next section">↓</button>
      </div>
      <main>
        <div className="paper" id="chapters">
          <div className="clouds" aria-hidden="true">
            <i style={{ top: "6%" }}></i>
            <i style={{ top: "17%" }}></i>
            <i style={{ top: "29%" }}></i>
            <i style={{ top: "40%" }}></i>
            <i style={{ top: "52%" }}></i>
            <i style={{ top: "63%" }}></i>
            <i style={{ top: "74%" }}></i>
            <i style={{ top: "85%" }}></i>
            <i style={{ top: "95%" }}></i>
          </div>
          <section id="film" aria-labelledby="title">
            <div id="intro">
              <small>
                {mn ? <>01 ・ Удам угсаа</> : <>01 ・ Family origins</>}
              </small>
              <h1 id="title">
                {mn ? (
                  <>
                    Удам нэгтэй,
                    <br />
                    <em>үндэс нэгтэй.</em>
                  </>
                ) : (
                  <>
                    Every family
                    <br />
                    <em>has roots.</em>
                  </>
                )}
              </h1>
              <p>
                {mn ? (
                  <>
                    Удам угсаагаа таньж, гэр бүлийнхээ түүхийг хойч үедээ
                    өвлүүлээрэй.
                  </>
                ) : (
                  <>
                    Trace your roots and keep the stories of your family alive
                    for the next generation.
                  </>
                )}
              </p>
              <div className="actions">
                {start}
                <a href="#tree">
                  {mn ? <>Жишээ мод үзэх</> : <>Explore a tree</>}
                </a>
              </div>
            </div>
            <button
              id="living"
              aria-label={mn ? "Хөдөлгөөн" : "Animation"}
              type="button"
            >
              <canvas
                id="meadow"
                width="1080"
                height="1080"
                aria-hidden="true"
              ></canvas>
            </button>
          </section>
          <section id="album" className="spread">
            <div className="reveal">
              <small>{mn ? <>02 ・ Дурсамж</> : <>02 ・ Memories</>}</small>
              <h2>
                {mn ? (
                  <>
                    Нэр бүрийн
                    <br />
                    <em>цаана түүх бий.</em>
                  </>
                ) : (
                  <>
                    Behind every name,
                    <br />
                    <em>a story.</em>
                  </>
                )}
              </h2>
              <p id="quote" aria-live="polite">
                {memory[lang]}
              </p>
              <div className="row">
                <button
                  aria-label="Өмнөх / Previous"
                  onClick={() => setSlide((slide + 2) % 3)}
                >
                  ←
                </button>
                <span id="count">0{slide + 1} / 03</span>
                <button
                  aria-label="Дараах / Next"
                  onClick={() => setSlide((slide + 1) % 3)}
                >
                  →
                </button>
              </div>
            </div>
            <div className="reveal">
              <figure
                style={{ transform: "rotate(" + [-4, 3, -2][slide] + "deg)" }}
              >
                <Image
                  unoptimized
                  width={960}
                  height={640}
                  src={"/home/" + ["photo.jpg", "sky.jpg", "hills.jpg"][slide]}
                  alt={memory[lang]}
                  style={{ filter: slide === 2 ? "sepia(.9)" : undefined }}
                />
                <figcaption>
                  {memory[2 + lang]} · {memory[4]}
                </figcaption>
              </figure>
            </div>
          </section>
          <section className="spread" id="years">
            <div className="plate" aria-hidden="true">
              <div
                id="specimen"
                style={{ backgroundPosition: year * 50 + "% center" }}
              ></div>
            </div>
            <div className="reveal">
              <small>
                {mn ? <>03 ・ Он цагийн хэлхээ</> : <>03 ・ Family timeline</>}
              </small>
              <h2>
                {mn ? (
                  <>
                    Нэг алимны мод,
                    <br />
                    <em>гурван үе.</em>
                  </>
                ) : (
                  <>
                    One apple tree,
                    <br />
                    <em>three generations.</em>
                  </>
                )}
              </h2>
              <div id="dates">
                {[1981, 1989, 2023].map((date, i) => (
                  <button
                    key={date}
                    aria-pressed={i === year}
                    onClick={() => {
                      setYear(i);
                      if (
                        !matchMedia("(prefers-reduced-motion: reduce)").matches
                      )
                        root.current?.querySelector("#specimen")?.animate(
                          [
                            { opacity: 0, transform: "translateY(12px)" },
                            { opacity: 1, transform: "none" },
                          ],
                          { duration: 420 },
                        );
                    }}
                  >
                    {date}
                  </button>
                ))}
              </div>
              <p id="yearStory" aria-live="polite">
                {dates[year][lang]}
              </p>
            </div>
          </section>
          <section id="ask">
            <div className="reveal">
              <small>
                {mn ? (
                  <>04 ・ Гэр бүлийн яриа</>
                ) : (
                  <>04 ・ A question for home</>
                )}
              </small>
              <p>
                {mn ? (
                  <>Гэрийнхнээсээ асуугаад, ямар дурсамж сэргэхийг сонсоорой.</>
                ) : (
                  <>Ask someone in your family and see what they remember.</>
                )}
              </p>
              <h2 aria-live="polite" id="question">
                {question}
              </h2>
              <div className="row">
                <button
                  className="cta"
                  id="nextQuestion"
                  onClick={() => {
                    setQuestionIndex((questionIndex + 1) % questions.length);
                    setCopy("idle");
                  }}
                >
                  {mn ? (
                    <>
                      Дараагийн асуулт <span>→</span>
                    </>
                  ) : (
                    <>
                      Next question <span>→</span>
                    </>
                  )}
                </button>
                <button id="copyQuestion" onClick={copyQuestion}>
                  {copy === "copied"
                    ? mn
                      ? "Хууллаа ✓"
                      : "Copied ✓"
                    : copy === "manual"
                      ? mn
                        ? "Текстийг сонгоод хуулна уу"
                        : "Select and copy the text"
                      : mn
                        ? "Асуултыг хуулах"
                        : "Copy question"}
                </button>
              </div>
              <textarea
                ref={field}
                hidden={copy !== "manual"}
                value={question}
                readOnly
                aria-label="Асуулт / Question"
              ></textarea>
            </div>
          </section>
          <section className="spread" id="tree">
            <div className="reveal">
              <small>
                {mn ? <>05 ・ Жишээ гэр бүл</> : <>05 ・ A sample family</>}
              </small>
              <h2>
                {mn ? (
                  <>
                    Өнгөрсөн, одоо,
                    <br />
                    <em>ирээдүй.</em>
                  </>
                ) : (
                  <>
                    Past, present,
                    <br />
                    <em>future.</em>
                  </>
                )}
              </h2>
              <div id="bio" aria-live="polite">
                <h3>
                  {person[lang]}{" "}
                  <span>
                    {person[3 + lang]} · {person[2]}
                  </span>
                </h3>
                <p>{person[5 + lang]}</p>
              </div>
              <button
                id="toggle"
                aria-expanded={expanded}
                onClick={() => {
                  if (expanded && chosen < 4) setChosen(chosen < 2 ? 4 : 5);
                  setExpanded(!expanded);
                }}
              >
                {expanded
                  ? mn
                    ? "− Өвөө, эмээг нуух"
                    : "− Hide grandparents"
                  : mn
                    ? "+ Өвөө, эмээг харах"
                    : "+ Show grandparents"}
              </button>
            </div>
            <div id="chart" className="reveal">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  vectorEffect="non-scaling-stroke"
                  d={
                    (expanded
                      ? "M12.5 13V31H37.5V13M25 31V49M62.5 13V31H87.5V13M75 31V49"
                      : "") + "M25 49V69H75V49M50 69V86"
                  }
                />
              </svg>
              {people.map((a, i) =>
                i < 4 && !expanded ? null : (
                  <button
                    key={a[1]}
                    aria-pressed={chosen === i}
                    style={{
                      left: [12.5, 37.5, 62.5, 87.5, 25, 75, 50][i] + "%",
                      top: (i < 4 ? 13 : i < 6 ? 49 : 86) + "%",
                    }}
                    onClick={() => setChosen(i)}
                  >
                    <i
                      className="face"
                      style={{
                        backgroundPosition:
                          (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
                      }}
                    />
                    {a[lang]}
                  </button>
                ),
              )}
            </div>
          </section>
        </div>
        <section id="end">
          <div id="horizon" aria-hidden="true">
            <svg viewBox="0 0 1440 230" preserveAspectRatio="none">
              <path
                fill="#275143"
                d="M0 12Q170 20 335 82T755 79Q1075 -13 1440 26V230H0Z"
              />
              <path
                fill="#53735a"
                d="M0 94Q224 9 535 84T1070 86Q1260 35 1440 78V230H0Z"
              />
              <path
                fill="#90a17c"
                d="M0 84Q170 160 500 118T970 102Q1250 144 1440 58V230H0Z"
              />
              <path
                fill="#d5cea5"
                d="M0 148Q325 78 616 144T1114 130Q1300 75 1440 124V230H0Z"
              />
              <path
                fill="#faf5e6"
                d="M0 143Q268 208 610 164T1136 162Q1280 183 1440 137V230H0Z"
              />
            </svg>
          </div>
          <div>
            <svg
              className="knot"
              aria-hidden="true"
              viewBox="-160 -31 320 62"
              fill="none"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <defs>
                <g id="vine">
                  <path d="M26 0H150M68 5H125M68 -5H125" strokeWidth=".85" />
                  <path
                    d="M33 0C47 -1 47 -15 59 -15C71 -15 70 -3 62 -4C56 -5 59 -11 62 -9M33 0C47 1 47 15 59 15C71 15 70 3 62 4C56 5 59 11 62 9"
                    strokeWidth="1.45"
                  />
                  <path
                    d="M51 -1Q37 -5 39 -14Q49 -12 51 -1M51 1Q37 5 39 14Q49 12 51 1M149 0L154 -3L159 0L154 3Z"
                    fill="currentColor"
                    stroke="none"
                  />
                  <path
                    d="M0 -28L11 -17L-6 0L0 6L17 -11L28 0"
                    strokeWidth="1.65"
                  />
                </g>
              </defs>
              <g className="arm right">
                <use href="#vine" />
              </g>
              <g className="arm left">
                <use href="#vine" transform="rotate(180)" />
              </g>
              <path
                d="M28 0L17 11L0 -6L-6 0L11 17L0 28L-11 17L6 0L0 6L-17 -11L-28 0L-17 11L0 -6L6 0L-11 -17L0 -28"
                strokeWidth="1.65"
              />
              <path
                d="M0 -21L4 -17L0 -13L-4 -17ZM0 21L4 17L0 13L-4 17ZM-21 0L-17 4L-13 0L-17 -4ZM21 0L17 4L13 0L17 -4Z"
                fill="currentColor"
                stroke="none"
              />
            </svg>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="script"
              role="img"
              aria-label="Монгол Улс"
              lang="mn-Mong"
              viewBox="33 3 782 5726"
              width="41.446"
              height="303.478"
            >
              <title>ᠮᠣᠩᠭᠣᠯ ᠤᠯᠤᠰ</title>
              <path
                fill="#885829"
                d="M575 118Q575 72 550 10H623Q653 81 653 139Q653 154 651.0 166.5Q649 179 646 189Q690 172 716 144H773V265Q773 341 782.5 381.0Q792 421 808 444H731Q714 424 705.5 400.0Q697 376 695.0 336.5Q693 297 693 229Q625 260 539.0 269.5Q453 279 361 281V285Q444 318 444 444V522H364V445Q364 390 350.0 360.5Q336 331 304.5 318.5Q273 306 219 302L74 292V226L437 200Q501 196 538.0 180.5Q575 165 575 118ZM40 689Q40 592 95.0 542.0Q150 492 249 492Q316 492 364 512V492H444V1095H364V865Q316 887 249 887Q155 887 97.5 835.5Q40 784 40 689ZM123 689Q123 745 155.0 776.5Q187 808 251 808Q316 808 364 788V591Q316 571 251 571Q123 571 123 689ZM96 1084Q163 1079 206.0 1076.0Q249 1073 276.0 1071.0Q303 1069 320.5 1067.5Q338 1066 354.0 1065.5Q370 1065 390.5 1065.0Q411 1065 444 1065V1379H364V1169L96 1150ZM70 1443Q244 1347 400 1347Q503 1347 564.5 1402.0Q626 1457 626 1549Q626 1618 590.5 1661.5Q555 1705 496.0 1727.5Q437 1750 364 1753V1679Q455 1673 499.0 1638.0Q543 1603 543 1549Q543 1489 505.0 1457.5Q467 1426 400 1426Q321 1426 252.0 1450.0Q183 1474 112 1517ZM40 2141Q40 2041 104.0 1991.0Q168 1941 275 1941Q316 1941 362.5 1951.0Q409 1961 444 1979V2246Q677 2204 677 1997Q677 1920 643.0 1866.0Q609 1812 547.5 1784.0Q486 1756 405 1756Q336 1756 251.5 1778.5Q167 1801 73 1851L42 1778Q125 1733 222.5 1705.0Q320 1677 408 1677Q512 1677 591.5 1716.5Q671 1756 715.5 1828.0Q760 1900 760 1997Q760 2132 679.0 2215.5Q598 2299 444 2325V2547H364V2334Q349 2336 333.5 2336.0Q318 2336 302 2336Q224 2336 165.0 2311.0Q106 2286 73.0 2242.0Q40 2198 40 2141ZM123 2134Q123 2176 147.5 2203.0Q172 2230 213.0 2243.5Q254 2257 303 2257Q319 2257 334.0 2257.0Q349 2257 364 2255V2036Q347 2029 324.5 2024.5Q302 2020 275 2020Q123 2020 123 2134ZM45 2761Q47 2701 73.5 2650.5Q100 2600 144.0 2562.5Q188 2525 244.5 2504.5Q301 2484 364 2484H444V2565Q379 2565 324.0 2574.0Q269 2583 227.5 2608.0Q186 2633 159 2682Q438 2682 634 2757V2679Q634 2609 641.5 2568.5Q649 2528 672 2499H750Q727 2537 720.5 2577.0Q714 2617 714 2679V2855H653Q575 2821 504.0 2802.0Q433 2783 362.5 2774.0Q292 2765 214.5 2763.0Q137 2761 45 2761ZM74 3452V3386L437 3360Q501 3356 538.0 3340.5Q575 3325 575 3278Q575 3232 550 3170H623Q653 3241 653 3299Q653 3349 633.0 3377.0Q613 3405 575.5 3417.5Q538 3430 484.0 3434.0Q430 3438 361 3441V3445Q444 3478 444 3604V3682H364V3605Q364 3551 350.5 3521.5Q337 3492 305.5 3479.0Q274 3466 219 3462ZM40 3849Q40 3752 95.0 3702.0Q150 3652 249 3652Q316 3652 364 3672V3652H444V4255H364V4025Q316 4047 249 4047Q155 4047 97.5 3995.5Q40 3944 40 3849ZM123 3849Q123 3905 155.0 3936.5Q187 3968 251 3968Q316 3968 364 3948V3751Q316 3731 251 3731Q123 3731 123 3849ZM96 4244Q163 4239 206.0 4236.0Q249 4233 276.0 4231.0Q303 4229 320.5 4227.5Q338 4226 354.0 4225.5Q370 4225 390.5 4225.0Q411 4225 444 4225V4241Q552 4246 639 4287V4253Q639 4192 645.0 4147.5Q651 4103 677 4073H755Q730 4111 724.5 4155.5Q719 4200 719 4253V4373H653Q599 4344 549.5 4328.5Q500 4313 444 4311V4539H364V4329L96 4310ZM40 4706Q40 4609 95.0 4559.0Q150 4509 249 4509Q316 4509 364 4529V4509H444V5112H364V4882Q316 4904 249 4904Q155 4904 97.5 4852.5Q40 4801 40 4706ZM123 4706Q123 4762 155.0 4793.5Q187 4825 251 4825Q316 4825 364 4805V4608Q316 4588 251 4588Q123 4588 123 4706ZM73 5109Q130 5099 175.5 5093.5Q221 5088 262.0 5085.5Q303 5083 346.5 5082.5Q390 5082 444 5082V5114Q518 5130 591.0 5161.0Q664 5192 734 5239V5320Q606 5320 481.5 5346.0Q357 5372 223 5436V5440Q337 5466 444.0 5513.5Q551 5561 642 5625V5722Q519 5632 388.5 5576.5Q258 5521 106 5490V5410Q219 5347 341.5 5306.5Q464 5266 613 5252V5248Q525 5207 445.0 5187.5Q365 5168 276 5168Q148 5168 73 5187Z"
              />
            </svg>
            <h2>
              {mn ? (
                <>
                  Та ямар түүх
                  <br />
                  <em>үлдээх вэ?</em>
                </>
              ) : (
                <>
                  What story will
                  <br />
                  <em>you leave behind?</em>
                </>
              )}
            </h2>
            {start}
          </div>
        </section>
      </main>
      <footer>
        <Brand />
        <a href="#film">{mn ? <>Дээш буцах ↑</> : <>Back to top ↑</>}</a>
      </footer>
    </div>
  );
}
