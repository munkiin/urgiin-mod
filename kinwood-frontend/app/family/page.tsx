"use client";

import {useLanguage} from "@/app/language";
import {signOut} from "../services/api";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useFamilyCode } from "../context/FamilyCodeContext";
import { treeService } from "../services/tree.service";
import { Tree } from "../types/tree.type";

export default function HomePage() {
  const {t}=useLanguage();
  const router = useRouter();
  const { setSession } = useFamilyCode();

  const [ready,setReady]=useState(false);
  useEffect(()=>{if(!localStorage.getItem("token"))router.replace("/login");else setReady(true)},[router]);
  const [joinCode, setJoinCode] = useState("");
  const [newTreeName, setNewTreeName] = useState("");
  const [loadingAction, setLoadingAction] = useState<"join" | "create" | null>(
    null
  );
  const [error, setError] = useState("");

  const handleJoinByCode = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = joinCode.trim();
    if (!trimmed) {
      setError(t("Enter your family code."));
      return;
    }

    setError("");
    setLoadingAction("join");
    try {
      const result = await treeService.verifyCode(trimmed);
      setSession(trimmed, result.role, result.tree);
      router.push("/tree");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : t("Could not verify the code.")
      );
    } finally {
      setLoadingAction(null);
    }
  };

  const handleCreateNewTree = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = newTreeName.trim();
    if (!trimmedName) {
      setError(t("Enter a name for your family tree."));
      return;
    }

    setError("");
    setLoadingAction("create");
    try {
      const res = await treeService.createTree(trimmedName);
      const createdTree: Tree =
        "tree" in res && res.tree ? res.tree : (res as Tree);
      const initialCode = createdTree.adminCode || createdTree.memberCode || "";
      setSession(initialCode, "admin", createdTree);
      router.push("/tree");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : t("Could not create the tree.")
      );
    } finally {
      setLoadingAction(null);
    }
  };

  if(!ready)return null;
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-4xl space-y-6">
        <div className="text-center space-y-1">
          <a href="/" className="text-emerald-800">← 7 Generation</a>
          <button className="ml-5" onClick={()=>{signOut()}}>{t("Log out")}</button>
          <h1 className="text-3xl font-bold text-slate-900">{t("Family tree")}</h1>
          <p className="text-sm text-slate-500">
            {t("Join with a family code or create a new tree.")}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">
            {t(error)}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={handleJoinByCode}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">
                {t("Join with a code")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Enter your admin or member code.")}
              </p>
            </div>

            <Input
              placeholder={t("Family code")}
              value={joinCode}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setJoinCode(e.target.value)
              }
            />

            <Button
              type="submit"
              disabled={loadingAction !== null}
              className="w-full"
            >
              {loadingAction === "join" ? t("Checking…") : t("Join tree")}
            </Button>
          </form>

          <form
            onSubmit={handleCreateNewTree}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">
                {t("Create a new tree")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("You’ll be the admin of the new tree.")}
              </p>
            </div>

            <Input
              placeholder={t("Family tree name")}
              value={newTreeName}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNewTreeName(e.target.value)
              }
            />

            <Button
              type="submit"
              variant="secondary"
              disabled={loadingAction !== null}
              className="w-full"
            >
              {loadingAction === "create" ? t("Creating…") : t("Create a new tree")}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}