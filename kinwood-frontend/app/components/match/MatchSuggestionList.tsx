"use client";

import {useLanguage} from "@/app/language";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MatchSuggestion } from "../../types/suggestion.type";
import { Person } from "../../types/person.type";
import { matchService } from "../../services/match.service";

interface MatchSuggestionListProps {
  suggestions: MatchSuggestion[];
  isAdmin: boolean;
  onUpdated?: () => void;
}

function getPersonLabel(ref: string | Person): string {
  if (typeof ref === "string") return `#${ref.slice(-4)}`;
  return ref.birthYear ? `${ref.fullName} (${ref.birthYear})` : ref.fullName;
}

export function MatchSuggestionList({
  suggestions,
  isAdmin,
  onUpdated,
}: MatchSuggestionListProps) {
  const {t}=useLanguage();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleAction = async (
    id: string,
    action: "approve" | "reject"
  ) => {
    setError("");
    setBusyId(id);
    try {
      if (action === "approve") {
        await matchService.approveMatch(id);
      } else {
        await matchService.rejectMatch(id);
      }
      onUpdated?.();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : t("Could not complete this action.")
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">
          {t("Suggested matches (")}{suggestions.length})
        </h2>
        {!isAdmin && (
          <span className="text-[11px] text-slate-400">
            {t("Only admins can approve")}
          </span>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-2.5 rounded-xl">
          {t(error)}
        </div>
      )}

      {suggestions.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">
          {t("No pending suggestions.")}
        </p>
      ) : (
        <div className="space-y-3">
          {suggestions.map((item) => {
            const isBusy = busyId === item._id;
            const isPending = item.status === "pending";

            return (
              <div
                key={item._id}
                className="border border-slate-200 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {getPersonLabel(item.sourcePersonId)} ↔{" "}
                    {getPersonLabel(item.targetPersonId)}
                  </p>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">
                    {t(item.status)}
                  </span>
                </div>

                {item.reason && (
                  <p className="text-xs text-slate-600">{t(item.reason)}</p>
                )}

                {typeof item.score === "number" && (
                  <p className="text-[11px] text-slate-400">
                    {t("Match probability:")} {Math.round(item.score * 100)}%
                  </p>
                )}

                {isAdmin && isPending && (
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleAction(item._id, "approve")}
                    >
                      {isBusy ? "..." : t("Approve")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleAction(item._id, "reject")}
                    >
                      {t("Reject")}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}