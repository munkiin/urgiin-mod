"use client";

import {useLanguage} from "@/app/language";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SignUp() {
  const {t}=useLanguage();
  const router = useRouter();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);



  const signup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");

    if (!values.name || !values.email || !values.password) {
      setError(t("All fields are required"));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(typeof data === "string" ? data : data.message || t("Signup failed"));
        return;
      }

      if (typeof data === "string") {
        window.localStorage.setItem("token", data);
        window.location.replace("/tree");
      } else if (data.token) {
        window.localStorage.setItem("token", data.token);
        window.location.replace("/tree");
      } else {
        router.push("/login");
      }
    } catch {
      setError(t("Could not reach the server"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <form method="post"
        onSubmit={signup}
        className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-sm border space-y-4"
      >
        <a href="/" className="font-serif text-emerald-900 text-xl">✳ 7 Generation</a><h1 className="text-2xl font-bold text-center">{t("Sign Up")}</h1>

        <Input
          placeholder={t("Name")}
          type="text"
          name="name" required
        />
        <Input
          placeholder={t("Email")}
          type="email"
          name="email" required
        />
        <Input
          placeholder={t("Password (8+ characters)")} minLength={8}
          type="password"
          name="password" required
        />

        {error && <p className="text-sm text-red-500">{t(error)}</p>}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? t("Signing up...") : t("Sign Up")}
        </Button>

        <p className="text-center text-sm text-slate-500">
          {t("Already have an account?")}{" "}
          <Link href="/login" className="text-slate-900 font-medium underline">
            {t("Log In")}
          </Link>
        </p>
      </form>
    </main>
  );
}