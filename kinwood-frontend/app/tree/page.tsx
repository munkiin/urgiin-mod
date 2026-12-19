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
import { CodeBadgeHeader } from "../components/common/CodeBadgeHeader";
import { RelativeForm } from "../components/tree/RelativeForm";
import {apiRequest} from "../services/api";
import type {VerifyCodeResponse} from "../services/tree.service";
import { TreeView } from "../components/tree/TreeView";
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


  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <CodeBadgeHeader />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3.5 rounded-2xl">
            {t(error)}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Зүүн/Төв хэсэг: Ургийн мод */}
          <section className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {t("Family tree")} ({people.length} {mn?"хүн":people.length===1?"person":"people"})
              </h2>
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

            {loading ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-400">
                {t("Loading family tree…")}
              </div>
            ) : (
              <TreeView
                people={people}
                selectedPersonId={selectedPersonId}
                onSelectPerson={(person) => setSelectedPersonId(person._id)}
              />
            )}
          </section>

          {/* Баруун хэсэг: Хамаатан нэмэх, Санал, Түүх */}
          <aside className="lg:col-span-5 space-y-6">
            {isAdmin && !loading && !error && (people.length ?
              <RelativeForm key={selectedPersonId} person={people.find(p=>p._id===selectedPersonId)} onSuccess={refreshAll}/> :
              <AddRelativesForm treeId={treeId || ""} onSuccess={refreshAll}/>)}

            <MatchSuggestionList
              suggestions={suggestions}
              isAdmin={isAdmin}
              onUpdated={refreshAll}
            />

            <AuditLogHistory
              logs={logs}
              isAdmin={isAdmin}
              onReverted={refreshAll}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}