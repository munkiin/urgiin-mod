"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";

export default function SignupPage() {
  const [values, setValues] = useState({
    username: '',
    email: '',
    password: '',
  });

  const handleValues = (event: ChangeEvent<HTMLInputElement>) => {
    setValues({
      ...values,
      [event.target.name]: event.target.value,
    });
  };


    const signup = async () => {
        try {
            const response = await fetch('http://localhost:3000/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: values.username,
                    email: values.email,
                    password: values.password,
                }),
            });

            const token = await response.json();    

            if (!response.ok) {
                alert(token);
            } else {
                window.localStorage.setItem('token', token);
            }
                } catch (error) {
                alert(error) 
            };
        }

       return (
    <div>
      <h1>Sign Up</h1>

      <form onSubmit={signup}>
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={values.username}
          onChange={handleValues}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={values.email}
          onChange={handleValues}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={values.password}
          onChange={handleValues}
          required
        />

        <button type="submit">Sign Up</button>
      </form>
    </div>
  );
}