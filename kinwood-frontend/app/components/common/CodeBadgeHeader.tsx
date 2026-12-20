"use client";

import {useLanguage} from "@/app/language";
import { useState } from "react";
import { signOut } from "../../services/api";
import { Button } from "@/components/ui/button";
import { useFamilyCode } from "../../context/FamilyCodeContext";

interface CodeBadgeHeaderProps {
  treeName?: string;
  adminCode?: string;
  memberCode?: string;
  hideCodes?: boolean;
}

export function CodeBadgeHeader({
  treeName,
  adminCode,
  memberCode,
  hideCodes = false,
}: CodeBadgeHeaderProps) {
  const {t}=useLanguage();
  const { code, role, isAdmin, activeTree, clearSession } = useFamilyCode();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const displayTreeName = treeName || activeTree?.name || t("Family tree");
  const displayAdminCode = adminCode || activeTree?.adminCode;
  const displayMemberCode = memberCode || activeTree?.memberCode;

  const handleCopy = async (label: string, value?: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
    }
  };

  const handleLeave = () => {
    clearSession();
    window.location.assign("/family");
  };

  return (
    <header className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold text-slate-900">{displayTreeName}</h1>
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              isAdmin
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {t(isAdmin?"Admin":"Member")}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          {code ? `${t("Active code")}: ${code}` : t("No code saved")}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {!hideCodes && (
          <>
        {displayAdminCode && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleCopy("admin", displayAdminCode)}
          >
            {copiedKey === "admin"
              ? t("Copied!")
              : `${t("Admin")}: ${displayAdminCode}`}
          </Button>
        )}

        {displayMemberCode && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleCopy("member", displayMemberCode)}
          >
            {copiedKey === "member"
              ? t("Copied!")
              : `${t("Member")}: ${displayMemberCode}`}
          </Button>
        )}

          </>
        )}

        <a href="/">7 Generation</a><button onClick={()=>{signOut()}}>{t("Log out")}</button>
        <Button type="button" size="sm" variant="ghost" onClick={handleLeave}>
          {t("Switch code")}
        </Button>
      </div>
    </header>
  );
}

export function CodeCopyButtons() {
  const { activeTree } = useFamilyCode();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const items = [
    { key: "admin", label: "Admin", value: activeTree?.adminCode },
    { key: "member", label: "Member", value: activeTree?.memberCode },
  ].filter((i) => i.value);

  return (
    <div className="space-y-2">
      {items.map((i) => (
        <Button
          key={i.key}
          type="button"
          size="sm"
          variant="outline"
          className="w-full justify-start"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(i.value as string);
              setCopiedKey(i.key);
              setTimeout(() => setCopiedKey(null), 1500);
            } catch {}
          }}
        >
          {copiedKey === i.key ? "Хуулагдлаа!" : `${i.label}: ${i.value}`}
        </Button>
      ))}
    </div>
  );
}
