
"use client";

import { useState } from "react";

export default function LoginPage() {
  const [values, setValues] = useState({
    email: "",
    password: "",
  });

  const handleValues = (event) => {
    setValues({
      ...values,
      [event.target.name]: event.target.value,
    });
  };

  const login = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch("http://localhost:8080/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed. Please try again.");
        return;
      }

      // Save authentication token
      localStorage.setItem("token", data.token);

      alert("Login successful!");

      // Redirect to family tree homepage
      window.location.href = "/";

    } catch (error) {
      console.error("Error during login:", error);
      alert("Unable to connect to the server. Please try again.");
    }
  };

  return (
    <main className="signup-page">
      <div className="signup-card">

        <div className="logo">✳ ROOTS</div>

        <p className="eyebrow">WELCOME BACK</p>

        <h1>Welcome back</h1>

        <p className="description">
          Log in to ROOTS and continue discovering your family history.
        </p>

        <form onSubmit={login}>

          <label>Email address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={values.email}
            onChange={handleValues}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={values.password}
            onChange={handleValues}
            required
          />

          <button type="submit">
            Log In →
          </button>

        </form>

        <p className="login-text">
          Don't have an account? <a href="/signup">Sign up</a>
        </p>

      </div>

      <style jsx>{`
        .signup-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          background: #f0f1e9;
          font-family: Arial, sans-serif;
        }

        .signup-card {
          width: 100%;
          max-width: 440px;
          padding: 45px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.07);
        }

        .logo {
          color: #304c3c;
          font-size: 20px;
          font-weight: bold;
          letter-spacing: 3px;
          margin-bottom: 35px;
        }

        .eyebrow {
          color: #89966e;
          font-size: 11px;
          letter-spacing: 2px;
          font-weight: bold;
        }

        h1 {
          color: #304c3c;
          font-family: Georgia, serif;
          font-size: 34px;
          font-weight: normal;
          margin-bottom: 10px;
        }

        .description {
          color: #858b81;
          font-size: 14px;
          line-height: 1.6;
          margin-bottom: 30px;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        label {
          color: #435448;
          font-size: 13px;
          font-weight: bold;
          margin-top: 10px;
        }

        input {
          width: 100%;
          padding: 14px;
          border: 1px solid #e1e5dc;
          border-radius: 6px;
          background: #fafbf8;
          font-size: 14px;
          outline: none;
          box-sizing: border-box;
        }

        input:focus {
          border-color: #81936f;
        }

        button {
          width: 100%;
          padding: 15px;
          margin-top: 18px;
          background: #304c3c;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.2s;
        }

        button:hover {
          background: #496b54;
        }

        .login-text {
          margin-top: 25px;
          text-align: center;
          color: #858b81;
          font-size: 13px;
        }

        .login-text a {
          color: #304c3c;
          font-weight: bold;
          text-decoration: none;
        }

        @media (max-width: 480px) {
          .signup-card {
            padding: 30px 22px;
          }
        }
      `}</style>
    </main>
  );
}
