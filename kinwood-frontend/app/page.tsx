"use client";
import {useEffect,useState} from "react";
import {signOut} from "./services/api";
import Script from "next/script";
const facts=[
  ["Sixteen branches","Go back four generations and your tree has 16 places for great-great-grandparents. The same ancestor can fill more than one place."],
  ["One generation apart","A first cousin’s child is your first cousin once removed. The word “removed” counts the generations between you."],
  ["A shared beginning","Second cousins share great-grandparents. Ask a grandparent about their siblings to start tracing those branches."]
];
export default function Home(){
  const [signed,setSigned]=useState(false);
  const [index,setIndex]=useState(0);
  useEffect(()=>{setSigned(Boolean(localStorage.getItem("token")))},[]);
  const destination=signed?"/tree":"/signup";
  return <div className="kinwood">
  <header><a className="brand" href="#home"><span className="mark">✳</span>kinwood.</a>
  <nav className="nav"><a href="#facts">Fun facts</a>
    {signed?<><button onClick={()=>{signOut()}}>Log out</button><a className="button" href="/tree">My tree</a></>:<><a className="login" href="/login">Log in</a><a className="button" href="/signup">Sign up</a></>}
  </nav></header>
  <main>
<section className="hero" id="home"><canvas id="meadow" aria-label="An animated sunlit meadow with an apple tree and a family walking together"></canvas><div className="hero-copy"><div className="eyebrow">A place for your story</div><h1>Every family<br />has <em>roots.</em></h1><p>Discover where you came from. Keep the stories that matter, and bring every branch of your family together.</p><div className="actions"><a className="button" href={destination}>{signed?"Open my tree":"Start your family tree"}</a><a className="subtle" href="#story">Discover Kinwood</a></div></div><div className="bottom-note">The little things become our stories.</div></section>
<section className="story" id="story"><div className="portrait"><canvas id="portrait" aria-label="A keepsake illustration of a person picking an apple"></canvas><div className="caption">Memories grow when we share them.</div></div><div><div className="eyebrow">A living family history</div><h2>Behind every<br /><em>name.</em></h2><p>There is a face, a memory, and a story worth telling. Kinwood gives you a home for those stories — from your grandparents' earliest memories to the new branches of your family.</p><p>Follow the connections across generations and make your family history something you can explore together.</p><a className="button secondary" href="#facts">Discover a family fact</a></div></section>

  <section id="facts" className="facts">
    <div className="eyebrow">Family facts · 0{index+1} / 03</div>
    <div aria-live="polite"><h2>{facts[index][0]}</h2><p>{facts[index][1]}</p></div>
    <button className="button secondary" onClick={()=>setIndex((index+1)%facts.length)}>Next fact →</button>
  </section>
  <section className="quote"><h2>Make your past part of your future.</h2><a className="button" href={destination}>{signed?"My tree":"Sign up"}</a></section>
  </main><footer className="footer"><a className="brand" href="#home">✳ kinwood.</a><span>Ургийн мод</span><a href="#home">Back to top ↑</a></footer>
  <Script src="/kinwood.js" strategy="afterInteractive"/>
  </div>
}
