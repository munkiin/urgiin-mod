"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LogIn() {

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);



  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");

    if (!values.email || !values.password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/login", {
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
        setError(typeof data === "string" ? data : data.message || "Login failed");
        return;
      }

      const token = typeof data === "string" ? data : data.token;
      window.localStorage.setItem("token", token);
      window.location.replace("/tree");
    } catch {
      setError("Could not reach the server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form method="post" onSubmit={login} className="max-w-sm mx-auto mt-16 space-y-4 p-6 border rounded-2xl">
      <a href="/" className="font-serif text-emerald-900 text-xl">✳ kinwood.</a><h1 className="text-xl font-bold">Log In</h1>
      <Input
        placeholder="Email"
        type="email"
        name="email" required
      />
      <Input
        placeholder="Password"
        type="password"
        name="password" required
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Logging in..." : "Login"}
      </Button>
      <p className="text-sm text-center text-slate-500">
        No account?{" "}
        <Link href="/signup" className="underline text-slate-900">
          Sign Up
        </Link>
      </p>
    </form>
  );
}