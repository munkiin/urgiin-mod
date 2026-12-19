"use client";

import {useLanguage} from "@/app/language";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFamilyCode } from "../context/FamilyCodeContext";
import { personService } from "../services/person.service";
import { matchService } from "../services/match.service";
import { Person } from "../types/person.type";
import { MatchSuggestion } from "../types/suggestion.type";
import { AuditLog } from "../types/audit-log.type";
import { CodeBadgeHeader, CodeCopyButtons } from "../components/common/CodeBadgeHeader";
import { RelativeForm } from "../components/tree/RelativeForm";
import {apiRequest} from "../services/api";
import type {VerifyCodeResponse} from "../services/tree.service";
import { TreeView } from "../components/tree/TreeView";
import { PedigreeView } from "../components/tree/PedigreeView";
import { AddRelativesForm } from "../components/tree/AddRelativesForm";
import { MatchSuggestionList } from "../components/match/MatchSuggestionList";
import { AuditLogHistory } from "../components/match/AuditLogHistory";

function unwrapList<T>(res: T[] | Record<string, unknown>, key: string): T[] {
  if (Array.isArray(res)) return res;
  const candidate = res?.[key];
  return Array.isArray(candidate) ? (candidate as T[]) : [];
}

export default function TreePage() {
  const {t,mn}=useLanguage();
  const router = useRouter();
  const { setSession, isAdmin, activeTree } = useFamilyCode();

  const [people, setPeople] = useState<Person[]>([]);
  const [suggestions, setSuggestions] = useState<MatchSuggestion[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [view, setView] = useState<"pedigree" | "list">("pedigree");
  const [menu, setMenu] = useState<"add" | "matches" | "history" | "codes" | null>("add");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const treeId = activeTree?._id;

  const refreshAll = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [peopleRes, suggestionsRes, logsRes] = await Promise.allSettled([
        personService.getPeople(treeId),
        personService.getMatchSuggestions(treeId),
        matchService.getAuditLogs(treeId),
      ]);

      if (peopleRes.status === "fulfilled") {
        setPeople(unwrapList<Person>(peopleRes.value, "people"));
      } else {
        setPeople([]);
        setError(
          peopleRes.reason instanceof Error
            ? peopleRes.reason.message
            : t("Could not load family members.")
        );
      }

      if (suggestionsRes.status === "fulfilled") {
        setSuggestions(
          unwrapList<MatchSuggestion>(suggestionsRes.value, "suggestions")
        );
      } else {
        setSuggestions([]);
      }

      if (logsRes.status === "fulfilled") {
        setLogs(unwrapList<AuditLog>(logsRes.value, "logs"));
      } else {
        setLogs([]);
      }
    } finally {
      setLoading(false);
    }
  }, [treeId]);


  const [ready,setReady]=useState(false);
  useEffect(()=>{
    if(!localStorage.getItem("token")){router.replace("/login");return}
    let paused=false;
    apiRequest<VerifyCodeResponse>("/tree/my").then(({tree,role})=>{
      if(paused)return;
      if(!tree){router.replace("/family");return}
      setSession(tree.adminCode||tree.memberCode||"",role,tree);
      setReady(true);
    }).catch(()=>{if(!paused)setError(t("Cannot open your tree. Check the server and reload."))});
    return ()=>{paused=true};
  },[router,setSession]);
  useEffect(()=>{if(ready && treeId)refreshAll()},[ready,treeId,refreshAll]);
  if(!ready)return <main className="p-10">{t(error)||t("Opening your family tree…")}</main>;


  const menuItems = [
    ...(isAdmin ? [{ key: "add" as const, label: t("Add relatives") }] : []),
    ...(isAdmin ? [{ key: "codes" as const, label: t("Login codes") }] : []),
    { key: "matches" as const, label: `${t("Match suggestions")} (${suggestions.length})` },
    { key: "history" as const, label: `${t("Change history")} (${logs.length})` },
  ];
  const activeMenu = menuItems.some((m) => m.key === menu) ? menu : null;

  return (
    <main className="flex h-screen bg-slate-50">
      {sidebarOpen && (
        <aside className="w-[360px] max-w-[85vw] shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">{t("Menu")}</h2>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              {t("Close")} ✕
            </button>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t("View")}
            </p>
            <div className="flex rounded-full border border-slate-200 bg-white p-0.5 text-xs">
              {(["pedigree", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={`flex-1 rounded-full px-3 py-1.5 ${view === v ? "bg-emerald-600 text-white" : "text-slate-600"}`}
                >
                  {v === "pedigree" ? t("Tree") : t("By generation")}
                </button>
              ))}
            </div>
          </div>

          <nav className="space-y-1">
            {menuItems.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMenu(activeMenu === m.key ? null : m.key)}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium ${
                  activeMenu === m.key
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {m.label}
              </button>
            ))}
          </nav>

          <div>
            {activeMenu === "add" && isAdmin && !loading && !error && (
              people.length ? (
                <RelativeForm
                  key={selectedPersonId}
                  person={people.find((p) => p._id === selectedPersonId)}
                  onSuccess={refreshAll}
                />
              ) : (
                <AddRelativesForm treeId={treeId || ""} onSuccess={refreshAll} />
              )
            )}
            {activeMenu === "codes" && isAdmin && <CodeCopyButtons />}
            {activeMenu === "matches" && (
              <MatchSuggestionList
                suggestions={suggestions}
                isAdmin={isAdmin}
                onUpdated={refreshAll}
              />
            )}
            {activeMenu === "history" && (
              <AuditLogHistory
                logs={logs}
                isAdmin={isAdmin}
                onReverted={refreshAll}
              />
            )}
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <CodeBadgeHeader hideCodes />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3.5 rounded-2xl">
            {t(error)}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                ☰ {t("Menu")}
              </button>
            )}
            <h2 className="text-base font-bold text-slate-900">
              {t("Family tree")} ({people.length} {mn?"хүн":people.length===1?"person":"people"})
            </h2>
          </div>
          {selectedPersonId && (
            <button
              type="button"
              onClick={() => setSelectedPersonId(null)}
              className="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              {t("Clear selection")}
            </button>
          )}
        </div>

        <section className="min-h-[560px] flex-1">
          {loading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-400">
              {t("Loading family tree…")}
            </div>
          ) : view === "pedigree" ? (
            <PedigreeView
              people={people}
              canEdit={isAdmin}
              selectedPersonId={selectedPersonId}
              onSelectPerson={(person) => {
                setSelectedPersonId(person._id);
                if (isAdmin) { setMenu("add"); setSidebarOpen(true); }
              }}
              onChanged={refreshAll}
            />
          ) : (
            <TreeView
              people={people}
              selectedPersonId={selectedPersonId}
              onSelectPerson={(person) => setSelectedPersonId(person._id)}
            />
          )}
        </section>
      </div>
    </main>
  );
}
