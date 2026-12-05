
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const initialFamily = [
  { id: "me", generation: 1, relation: "You", name: "", surname: "" },

  { id: "mother", generation: 2, relation: "Mother", name: "", surname: "" },
  { id: "father", generation: 2, relation: "Father", name: "", surname: "" },

  { id: "maternal-grandmother", generation: 3, relation: "Maternal Grandmother", name: "", surname: "" },
  { id: "maternal-grandfather", generation: 3, relation: "Maternal Grandfather", name: "", surname: "" },
  { id: "paternal-grandmother", generation: 3, relation: "Paternal Grandmother", name: "", surname: "" },
  { id: "paternal-grandfather", generation: 3, relation: "Paternal Grandfather", name: "", surname: "" },

  { id: "mm", generation: 4, relation: "Great-grandmother", name: "", surname: "", side: "Maternal" },
  { id: "mf", generation: 4, relation: "Great-grandfather", name: "", surname: "", side: "Maternal" },
  { id: "fm", generation: 4, relation: "Great-grandmother", name: "", surname: "", side: "Maternal" },
  { id: "ff", generation: 4, relation: "Great-grandfather", name: "", surname: "", side: "Maternal" },

  { id: "pm", generation: 4, relation: "Great-grandmother", name: "", surname: "", side: "Paternal" },
  { id: "pf", generation: 4, relation: "Great-grandfather", name: "", surname: "", side: "Paternal" },
  { id: "fm2", generation: 4, relation: "Great-grandmother", name: "", surname: "", side: "Paternal" },
  { id: "ff2", generation: 4, relation: "Great-grandfather", name: "", surname: "", side: "Paternal" },
];

const generations = [
  { number: 1, title: "Myself", subtitle: "Generation 1" },
  { number: 2, title: "Parents", subtitle: "Generation 2" },
  { number: 3, title: "Grandparents", subtitle: "Generation 3" },
  { number: 4, title: "Great-grandparents", subtitle: "Generation 4" },
];

export default function Home() {
  const [family, setFamily] = useState(initialFamily);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const savedFamily = localStorage.getItem("family-tree-data");

    if (savedFamily) {
      try {
        const parsed = JSON.parse(savedFamily);
        if (Array.isArray(parsed)) {
          setFamily(parsed);
        }
      } catch {
        console.error("Could not load family data");
      }
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("family-tree-data", JSON.stringify(family));
    }
  }, [family, loaded]);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

useEffect(() => {
  const token = localStorage.getItem("token");
  setIsLoggedIn(!!token);
}, []);

const handleLogout = () => {
  localStorage.removeItem("token");
  setIsLoggedIn(false);
  window.location.href = "/";
};

  const updateMember = (id, field, value) => {
    setFamily((previous) =>
      previous.map((member) =>
        member.id === id
          ? { ...member, [field]: value }
          : member
      )
    );
  };

  const filledMembers = family.filter(
    (member) => member.name.trim() || member.surname.trim()
  ).length;

  const filteredFamily = family.filter((member) => {
    const fullName = `${member.name} ${member.surname}`.toLowerCase();
    return fullName.includes(search.toLowerCase());
  });

  const resetTree = () => {
    if (window.confirm("Are you sure you want to clear your family tree?")) {
      setFamily(initialFamily);
      localStorage.removeItem("family-tree-data");
    }
  };

  return (
    <main className="page">
      
<nav className="navbar">
  <div className="brand">
    <div className="brand-icon">✳</div>
    <span>ROOTS</span>
  </div>

  <div className="nav-links">
    <Link href="/">Home</Link>
    <Link href="#tree">My Family</Link>
    <Link href="#about">About</Link>
  </div>

  <div className="auth-buttons">
    {isLoggedIn ? (
      <>
        <span className="welcome-text">Welcome back!</span>
        <button className="login-button" onClick={handleLogout}>
          Log out
        </button>
      </>
    ) : (
      <>
        <Link href="/login" className="login-button">
          Log in
        </Link>

        <Link href="/signup" className="signup-button">
          Sign up
        </Link>
      </>
    )}
  </div>
</nav>


      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">YOUR HISTORY, YOUR ROOTS</p>
          <h1>
            Every family has
            <br />
            <span>a story.</span>
          </h1>

          <p className="hero-description">
            Discover your roots, connect generations, and preserve the
            stories of the people who came before you.
          </p>

          <a href="#tree" className="primary-button">
            Build my family tree →
          </a>
        </div>

        <div className="hero-art">
          <div className="circle circle-one"></div>
          <div className="circle circle-two"></div>
          <div className="tree-symbol">🌳</div>
          <div className="floating-note note-one">Your roots</div>
          <div className="floating-note note-two">Your legacy</div>
        </div>
      </section>

      <section className="stats">
        <div>
          <h2>{filledMembers}</h2>
          <p>Family members added</p>
        </div>
        <div>
          <h2>4</h2>
          <p>Generations available</p>
        </div>
        <div>
          <h2>{Math.round((filledMembers / 15) * 100)}%</h2>
          <p>Tree completion</p>
        </div>
      </section>

      <section className="tree-section" id="tree">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE YOUR ANCESTRY</p>
            <h2>My Family Tree</h2>
            <p className="section-description">
              Start with yourself and work your way back through generations.
            </p>
          </div>

          <button className="reset-button" onClick={resetTree}>
            Reset tree ↻
          </button>
        </div>

        <div className="search-container">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search family members by name or surname..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="generation-container">
          {generations.map((generation) => {
            const members = family.filter(
              (member) => member.generation === generation.number
            );

            const visibleMembers = members.filter((member) =>
              filteredFamily.some((filtered) => filtered.id === member.id)
            );

            return (
              <div className="generation" key={generation.number}>
                <div className="generation-heading">
                  <span className="generation-number">
                    0{generation.number}
                  </span>
                  <div>
                    <h3>{generation.title}</h3>
                    <p>{generation.subtitle}</p>
                  </div>
                </div>

                <div className={`members-grid generation-${generation.number}`}>
                  {visibleMembers.map((member) => (
                    <div className="member-card" key={member.id}>
                      <div className="member-top">
                        <div className="avatar">
                          {member.name
                            ? member.name.charAt(0).toUpperCase()
                            : "?"}
                        </div>
                        <span className="member-dot"></span>
                      </div>

                      <p className="relationship">{member.relation}</p>

                      <input
                        type="text"
                        placeholder="First name"
                        value={member.name}
                        onChange={(e) =>
                          updateMember(member.id, "name", e.target.value)
                        }
                      />

                      <input
                        type="text"
                        placeholder="Surname"
                        value={member.surname}
                        onChange={(e) =>
                          updateMember(member.id, "surname", e.target.value)
                        }
                      />

                      {member.name || member.surname ? (
                        <p className="member-status">Information added ✓</p>
                      ) : (
                        <p className="member-status empty">
                          Add family member
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {filteredFamily.length === 0 && (
            <p className="no-results">No matching family members found.</p>
          )}
        </div>
      </section>

      <section className="bottom-section" id="about">
        <p className="eyebrow">PRESERVE YOUR HERITAGE</p>
        <h2>Your roots connect you to the past.</h2>
        <p>
          Every name carries a story. Start documenting your family history
          today so future generations can discover where they came from.
        </p>
        <a href="#tree" className="primary-button">
          Continue building →
        </a>
      </section>

      <footer>
        <div className="brand">
          <div className="brand-icon">✳</div>
          <span>ROOTS</span>
        </div>
        <p>Connecting generations, one story at a time.</p>
        <p>© 2026 ROOTS Family Tree</p>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .page {
          min-height: 100vh;
          background: #faf9f6;
          color: #263b32;
          font-family: Arial, sans-serif;
        }

        .navbar {
          height: 76px;
          padding: 0 8%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e9e7df;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 800;
          letter-spacing: 3px;
          font-size: 18px;
        }

        .brand-icon {
          background: #304c3c;
          color: white;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 23px;
        }

        .nav-links {
          display: flex;
          gap: 35px;
        }

        .nav-links a {
          color: #526258;
          text-decoration: none;
          font-size: 14px;
        }

        .save-button {
          border: 1px solid #d8dfd6;
          background: #eef3ec;
          color: #365442;
          border-radius: 30px;
          padding: 11px 20px;
          cursor: pointer;
        }

        .hero {
          padding: 90px 10%;
          min-height: 470px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 50px;
          background: #f0f1e9;
        }

        .hero-content {
          max-width: 550px;
        }

        .eyebrow {
          color: #8b956d;
          letter-spacing: 3px;
          font-size: 11px;
          font-weight: bold;
        }

        .hero h1 {
          font-family: Georgia, serif;
          font-size: clamp(45px, 6vw, 76px);
          line-height: 1.08;
          font-weight: 400;
          margin: 20px 0;
        }

        .hero h1 span {
          color: #81936f;
          font-style: italic;
        }

        .hero-description {
          max-width: 450px;
          color: #727b70;
          line-height: 1.8;
          font-size: 15px;
          margin-bottom: 30px;
        }

        .primary-button {
          display: inline-block;
          padding: 15px 25px;
          background: #304c3c;
          color: white;
          text-decoration: none;
          border-radius: 5px;
          font-size: 14px;
        }

        .hero-art {
          position: relative;
          width: 320px;
          height: 300px;
          display: grid;
          place-items: center;
        }

        .circle {
          position: absolute;
          border: 1px solid #b8c3a9;
          border-radius: 50%;
        }

        .circle-one {
          width: 280px;
          height: 280px;
        }

        .circle-two {
          width: 210px;
          height: 210px;
        }

        .tree-symbol {
          font-size: 110px;
          z-index: 1;
        }

        .floating-note {
          position: absolute;
          background: white;
          padding: 12px 18px;
          border-radius: 5px;
          font-size: 12px;
          box-shadow: 0 5px 20px #00000010;
        }

        .note-one {
          top: 30px;
          right: -15px;
        }

        .note-two {
          bottom: 35px;
          left: -15px;
        }

        .stats {
          padding: 35px 10%;
          display: flex;
          justify-content: space-around;
          border-bottom: 1px solid #e9e7df;
        }

        .stats h2 {
          font-family: Georgia, serif;
          font-size: 30px;
          margin: 0;
        }

        .stats p {
          color: #899087;
          font-size: 12px;
        }

        .tree-section {
          padding: 90px 8%;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 20px;
          margin-bottom: 35px;
        }

        .section-heading h2 {
          font-family: Georgia, serif;
          font-size: 42px;
          font-weight: 400;
          margin: 10px 0;
        }

        .section-description {
          color: #899087;
          font-size: 14px;
        }

        .reset-button {
          padding: 12px 18px;
          border: 1px solid #d8dfd6;
          background: white;
          border-radius: 5px;
          cursor: pointer;
          color: #526258;
        }

        .search-container {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 18px;
          height: 50px;
          background: white;
          border: 1px solid #e8e8df;
          border-radius: 5px;
          margin-bottom: 45px;
          color: #83917c;
        }

        .search-container input {
          width: 100%;
          border: none;
          outline: none;
          font-size: 14px;
          background: transparent;
        }

        .generation {
          margin-bottom: 50px;
        }

        .generation-heading {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 22px;
        }

        .generation-number {
          color: #82946e;
          font-family: Georgia, serif;
          font-size: 30px;
        }

        .generation-heading h3 {
          font-size: 17px;
          margin: 0 0 5px;
        }

        .generation-heading p {
          margin: 0;
          color: #9b9f94;
          font-size: 11px;
        }

        .members-grid {
          display: grid;
          gap: 15px;
        }

        .generation-1 {
          grid-template-columns: minmax(200px, 280px);
        }

        .generation-2 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .generation-3 {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .generation-4 {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .member-card {
          background: white;
          border: 1px solid #e9e9e1;
          border-radius: 7px;
          padding: 20px;
          min-width: 0;
          transition: border 0.2s, transform 0.2s;
        }

        .member-card:focus-within {
          border-color: #81936f;
          transform: translateY(-2px);
        }

        .member-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #edf1e7;
          display: grid;
          place-items: center;
          color: #58704f;
          font-family: Georgia, serif;
          font-size: 18px;
        }

        .member-dot {
          width: 7px;
          height: 7px;
          background: #a7b891;
          border-radius: 50%;
        }

        .relationship {
          font-size: 12px;
          font-weight: bold;
          color: #53634f;
          margin: 15px 0;
        }

        .member-card input {
          display: block;
          width: 100%;
          min-width: 0;
          padding: 10px;
          margin-bottom: 9px;
          border: 1px solid #edede7;
          border-radius: 4px;
          outline: none;
          font-size: 12px;
          background: #fdfdfb;
        }

        .member-card input:focus {
          border-color: #81936f;
        }

        .member-status {
          color: #718c65;
          font-size: 10px;
          margin: 12px 0 0;
        }

        .member-status.empty {
          color: #aaa99e;
        }

        .no-results {
          text-align: center;
          color: #899087;
          padding: 30px;
        }

        .bottom-section {
          text-align: center;
          padding: 85px 20px;
          background: #edf0e7;
        }

        .bottom-section h2 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: 38px;
        }

        .bottom-section p:not(.eyebrow) {
          color: #7d8679;
          line-height: 1.8;
          max-width: 550px;
          margin: 0 auto 25px;
          font-size: 14px;
        }

        footer {
          padding: 30px 8%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          color: #858d80;
          font-size: 11px;
        }

        @media (max-width: 750px) {
          .navbar {
            padding: 0 5%;
          }

          .nav-links {
            display: none;
          }

          .hero {
            padding: 65px 7%;
            flex-direction: column;
            text-align: center;
          }

          .hero-art {
            transform: scale(0.85);
          }

          .stats {
            padding: 30px 5%;
            gap: 15px;
            text-align: center;
          }

          .stats h2 {
            font-size: 24px;
          }

          .stats p {
            font-size: 10px;
          }

          .tree-section {
            padding: 60px 5%;
          }

          .generation-3,
          .generation-4 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .section-heading {
            align-items: start;
            flex-direction: column;
          }

          .section-heading h2 {
            font-size: 34px;
          }

          footer {
            flex-direction: column;
            text-align: center;
          }
        }

        @media (max-width: 400px) {
          .generation-2,
          .generation-3,
          .generation-4 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}

