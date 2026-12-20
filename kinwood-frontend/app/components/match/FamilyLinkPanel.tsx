"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/app/language";
import { Button } from "@/components/ui/button";
import { linkService } from "../../services/link.service";
import { FamilyLink, LinkParent, LinkSuggestion } from "../../types/link.type";

function parents(list: LinkParent[], t: (s: string) => string) {
  return list
    .map((p) => `${p.role === "father" ? t("Father") : t("Mother")}: ${p.fullName}`)
    .join(" · ");
}

export function FamilyLinkPanel({ onCount }: { onCount?: (n: number) => void }) {
  const { t } = useLanguage();
  const [suggestions, setSuggestions] = useState<LinkSuggestion[]>([]);
  const [links, setLinks] = useState<FamilyLink[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [s, l] = await Promise.all([linkService.getSuggestions(), linkService.getLinks()]);
      setSuggestions(s);
      setLinks(l);
      onCount?.(s.length + l.filter((x) => x.direction === "incoming").length);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Could not complete this action."));
    }
  }, [onCount, t]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(key: string, action: () => Promise<unknown>) {
    setBusy(key);
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Could not complete this action."));
    } finally {
      setBusy(null);
    }
  }

  const incoming = links.filter((l) => l.direction === "incoming");
  const outgoing = links.filter((l) => l.direction === "outgoing");
  const linked = links.filter((l) => l.direction === "linked");
  const box = "border border-slate-200 rounded-xl p-3.5 space-y-2";
  const empty = !suggestions.length && !links.length;

  const Person = ({ p, matched }: { p: { fullName: string; birthYear?: number }; matched: LinkParent[] }) => (
    <>
      <p className="text-xs font-bold text-slate-900">
        {p.fullName}
        {p.birthYear ? ` (${p.birthYear})` : ""}
      </p>
      <p className="text-xs text-slate-600">{parents(matched, t)}</p>
    </>
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900">{t("Linked family members")}</h2>
      <p className="text-xs text-slate-500">
        {t("People in other trees who entered the same father and mother as you. Both sides must approve before trees are linked.")}
      </p>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-2.5 rounded-xl">{t(error)}</div>
      )}
      {empty && !error && (
        <p className="text-xs text-slate-400 py-4 text-center">{t("No matching relatives found yet.")}</p>
      )}

      {incoming.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t("Waiting for your approval")}</h3>
          {incoming.map((l) => (
            <div key={l._id} className={box}>
              <Person p={l.other} matched={l.matchedOn} />
              <div className="flex gap-2 pt-1">
                <Button size="sm" disabled={busy === l._id} onClick={() => run(l._id, () => linkService.approve(l._id))}>
                  {t("Approve")}
                </Button>
                <Button size="sm" variant="outline" disabled={busy === l._id} onClick={() => run(l._id, () => linkService.reject(l._id))}>
                  {t("Reject")}
                </Button>
              </div>
            </div>
          ))}
        </section>
      )}

      {suggestions.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t("Possible siblings")}</h3>
          {suggestions.map((s) => (
            <div key={s.personId} className={box}>
              <Person p={s} matched={s.matchedOn} />
              <Button size="sm" disabled={busy === s.personId} onClick={() => run(s.personId, () => linkService.sendRequest(s.personId))}>
                {busy === s.personId ? "..." : t("Send request")}
              </Button>
            </div>
          ))}
        </section>
      )}

      {outgoing.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t("Request sent, waiting for them")}</h3>
          {outgoing.map((l) => (
            <div key={l._id} className={box}>
              <Person p={l.other} matched={l.matchedOn} />
              <Button size="sm" variant="outline" disabled={busy === l._id} onClick={() => run(l._id, () => linkService.cancel(l._id))}>
                {t("Cancel request")}
              </Button>
            </div>
          ))}
        </section>
      )}

      {linked.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t("Linked")}</h3>
          {linked.map((l) => (
            <div key={l._id} className={box}>
              <Person p={l.other} matched={l.matchedOn} />
              <Button size="sm" variant="outline" disabled={busy === l._id} onClick={() => run(l._id, () => linkService.unlink(l._id))}>
                {t("Unlink")}
              </Button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
