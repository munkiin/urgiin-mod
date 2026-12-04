
"use client";

import { useState } from "react";

export default function SignupPage() {
  const [values, setValues] = useState({
    username: "",
    email: "",
    password: "",
    age: "",
  });

  const handleValues = (event) => {
    setValues({
      ...values,
      [event.target.name]: event.target.value,
    });
  };

  const signup = async (event) => {
  event.preventDefault();

  console.log("SIGNUP FUNCTION IS WORKING!");

    try {
      const response = await fetch("http://localhost:8080/user/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: values.username,
          email: values.email,
          password: values.password,
          age: Number(values.age),
        }),
      });

      const result = await response.text();

console.log("Backend response:", result);

let data;

try {
  data = JSON.parse(result);
} catch (error) {
  alert("Your backend returned HTML instead of JSON. Check your API route!");
  return;
}
      if (!response.ok) {
        alert(data.message || "Signup failed!");
        return;
      }

      localStorage.setItem("token", data.token);

      alert("Account created successfully!");

      window.location.href = "/login";

    } catch (error) {
      console.error("Error during signup:", error);
      alert("Unable to connect to the server.");
    }
  };

  return (
    <main>
      <h1>Create your account</h1>

      <form onSubmit={signup}>

        <input
          name="username"
          type="text"
          placeholder="Username"
          value={values.username}
          onChange={handleValues}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={values.email}
          onChange={handleValues}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          value={values.password}
          onChange={handleValues}
          required
        />

        <input
          name="age"
          type="number"
          placeholder="Age"
          value={values.age}
          onChange={handleValues}
          required
        />

        <button type="submit">Sign up →</button>

      </form>
    </main>
  );
}
