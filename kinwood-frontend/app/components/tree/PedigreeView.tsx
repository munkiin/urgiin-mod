"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Person, Gender } from "../../types/person.type";
import { personService } from "../../services/person.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/app/language";

const MAX_DEPTH = 12; // generations shown, counting the root as 1
const FULL_SLOTS_UNTIL = 4; // up to here every empty slot shows a "+"

interface PedigreeViewProps {
  people: Person[];
  canEdit: boolean;
  selectedPersonId?: string | null;
  onSelectPerson?: (person: Person) => void;
  onChanged: () => void | Promise<void>;
}

interface AddTarget {
  child: Person;
  slot: number;
  generation: number;
}

export function PedigreeView({
  people,
  canEdit,
  selectedPersonId,
  onSelectPerson,
  onChanged,
}: PedigreeViewProps) {
  const { t, mn } = useLanguage();
  const personMap = useMemo(
    () => new Map(people.map((p) => [p._id, p])),
    [people]
  );

  // Default root: the youngest person (someone with no children, latest born).
  const defaultRoot = useMemo(() => {
    const leaves = people.filter((p) => !(p.children ?? []).length);
    const pool = leaves.length ? leaves : people;
    return [...pool].sort(
      (a, b) => (b.birthYear ?? 0) - (a.birthYear ?? 0)
    )[0];
  }, [people]);

  const [rootId, setRootId] = useState<string | null>(null);
  const [adding, setAdding] = useState<AddTarget | null>(null);

  // Pan / zoom state
  const viewportRef = useRef<HTMLDivElement>(null);
  // Pan/zoom lives in a ref and is written straight to the DOM, so dragging and
  // zooming never re-render the (large) tree.
  const viewRef = useRef({ x: 0, y: 0, k: 1 });
  const labelRef = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const applyView = useCallback(() => {
    raf.current = 0;
    const { x, y, k } = viewRef.current;
    const ct = contentRef.current;
    const vp = viewportRef.current;
    if (ct) ct.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${k})`;
    if (vp) {
      vp.style.backgroundSize = `${24 * k}px ${24 * k}px`;
      vp.style.backgroundPosition = `${x}px ${y}px`;
    }
    if (labelRef.current) labelRef.current.textContent = `${Math.round(k * 100)}%`;
  }, []);
  const setView = useCallback(
    (next: { x: number; y: number; k: number }) => {
      viewRef.current = next;
      if (!raf.current) raf.current = requestAnimationFrame(applyView);
    },
    [applyView]
  );
  const contentRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const fit = useCallback(() => {
    const vp = viewportRef.current;
    const ct = contentRef.current;
    if (!vp || !ct) return;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    const cw = ct.offsetWidth;
    const ch = ct.offsetHeight;
    if (!cw || !ch) return;
    const k = Math.min(1, vw / cw, vh / ch);
    setView({ k, x: (vw - cw * k) / 2, y: Math.max(0, vh - ch * k) / 2 });
  }, [setView]);

  const zoomAt = useCallback((factor: number, cx?: number, cy?: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = cx ?? rect.width / 2;
    const py = cy ?? rect.height / 2;
    const v = viewRef.current;
    const k = Math.min(3, Math.max(0.05, v.k * factor));
    const r = k / v.k;
    setView({ k, x: px - (px - v.x) * r, y: py - (py - v.y) * r });
  }, [setView]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const root =
    (rootId && personMap.get(rootId)) || defaultRoot || undefined;

  // Re-fit when the root changes or the tree gains/loses people.
  const rootKey = root?._id;
  useEffect(() => {
    if (!rootKey) return;
    const id = requestAnimationFrame(fit);
    return () => cancelAnimationFrame(id);
  }, [rootKey, people, fit]);

  if (!root) {
    return (
      <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-sm text-slate-400">
        {t("Энэ ургийн модонд хараахан хүн бүртгэгдээгүй байна.")}
      </div>
    );
  }

  const parentOf = (child: Person, slot: number): Person | undefined => {
    const id = (child.parents ?? [])[slot];
    return id ? personMap.get(id) : undefined;
  };

  const renderSlot = (child: Person, slot: number, generation: number) => {
    const person = parentOf(child, slot);
    const inner = person ? (
      renderBranch(person, generation)
    ) : (
      <div className="flex w-full justify-center">
        <EmptyPill
          showPlus={canEdit}
          onAdd={() => setAdding({ child, slot, generation })}
          label={mn ? `${generation}-р үе нэмэх` : `Add generation ${generation}`}
        />
      </div>
    );
    return (
      <div className="flex min-w-0 flex-col justify-end px-1">
        {inner}
        <SlotConnector side={slot === 0 ? "left" : "right"} />
      </div>
    );
  };

  function renderBranch(person: Person, generation: number): React.ReactNode {
    const hasParents = (person.parents ?? []).some((id) => personMap.has(id));
    const canGrow = generation < MAX_DEPTH;
    const showSlots = canGrow && (generation < FULL_SLOTS_UNTIL || hasParents);
    const showSingleAdd = canGrow && !showSlots && canEdit;
    return (
      <div key={person._id} className="flex w-full flex-col items-center">
        {showSlots && (
          <>
            <div
              className="grid w-full"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              {renderSlot(person, 0, generation + 1)}
              {renderSlot(person, 1, generation + 1)}
            </div>
            <div
              aria-hidden
              className="h-4 w-0 border-l-2 border-dashed border-slate-800"
            />
          </>
        )}
        {showSingleAdd && (
          <>
            <button
              type="button"
              onClick={() =>
                setAdding({ child: person, slot: 0, generation: generation + 1 })
              }
              aria-label={mn ? `${generation + 1}-р үе нэмэх` : `Add generation ${generation + 1}`}
              title={mn ? `${generation + 1}-р үе нэмэх` : `Add generation ${generation + 1}`}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-base font-bold leading-none text-white shadow hover:bg-emerald-700"
            >
              +
            </button>
            <div
              aria-hidden
              className="h-3 w-0 border-l-2 border-dashed border-slate-800"
            />
          </>
        )}
        <div className="relative">
          <Pill
            person={person}
            selected={selectedPersonId === person._id}
            onClick={() => onSelectPerson?.(person)}
          />
          {!!person.linkedSiblings?.length && (
            <div className="absolute left-full top-1/2 flex -translate-y-1/2 items-center">
              {person.linkedSiblings.map((s) => (
                <div key={s._id} className="flex items-center">
                  <div aria-hidden className="w-8 border-t-2 border-dashed border-sky-600" />
                  <div
                    title={`${s.fullName} · ${mn ? "холбогдсон ах/эгч/дүү" : "linked sibling"}`}
                    className="w-[150px] rounded-full border-2 border-sky-600 bg-sky-50 px-3 py-1.5 text-center leading-tight"
                  >
                    <span className="block truncate text-xs font-bold text-slate-900">🔗 {s.fullName}</span>
                    <span className="block text-[10px] text-sky-700">{s.birthYear ?? "—"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <label htmlFor="pedigree-root" className="font-semibold">
          {t("Үндсэн хүн:")}
        </label>
        <select
          id="pedigree-root"
          value={root._id}
          onChange={(e) => {
            setRootId(e.target.value);
          }}
          className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs"
        >
          {people.map((p) => (
            <option key={p._id} value={p._id}>
              {p.fullName}
              {p.birthYear ? ` (${p.birthYear})` : ""}
            </option>
          ))}
        </select>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => zoomAt(1 / 1.25)} aria-label="Zoom out" className="h-8 w-8 rounded-md border border-slate-200 bg-white text-base hover:bg-slate-100">−</button>
          <span ref={labelRef} className="w-12 text-center tabular-nums">100%</span>
          <button type="button" onClick={() => zoomAt(1.25)} aria-label="Zoom in" className="h-8 w-8 rounded-md border border-slate-200 bg-white text-base hover:bg-slate-100">+</button>
          <button type="button" onClick={fit} className="ml-1 h-8 rounded-md border border-slate-200 bg-white px-2 hover:bg-slate-100">Reset</button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="relative flex-1 min-h-[480px] cursor-grab select-none overflow-hidden rounded-2xl border border-amber-200/70 active:cursor-grabbing touch-none"
        style={{
          backgroundColor: "#fbf8f0",
          backgroundImage: "radial-gradient(circle, #bfb7a3 1.2px, transparent 1.6px)",
          backgroundSize: "24px 24px",
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          drag.current = { x: e.clientX, y: e.clientY, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (!d.moved && Math.hypot(dx, dy) < 3) return;
          d.moved = true;
          d.x = e.clientX;
          d.y = e.clientY;
          const v = viewRef.current;
          setView({ ...v, x: v.x + dx, y: v.y + dy });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <div
          ref={contentRef}
          className="absolute left-0 top-0 flex w-max origin-top-left flex-col items-center px-8 py-8 will-change-transform"
        >
          {renderBranch(root, 1)}
        </div>
      </div>

      {adding && (
        <AddParentModal
          target={adding}
          onClose={() => setAdding(null)}
          onDone={async () => {
            setAdding(null);
            await onChanged();
          }}
        />
      )}
    </div>
  );
}

/** Stem under a parent slot plus half of the horizontal bar toward its partner. */
function SlotConnector({ side }: { side: "left" | "right" }) {
  return (
    <div aria-hidden className="relative h-4 w-full">
      <div className="absolute left-1/2 top-0 h-1/2 w-0 border-l-2 border-dashed border-slate-800" />
      <div
        className={`absolute top-1/2 h-0 border-t-2 border-dashed border-slate-800 ${
          side === "left" ? "left-1/2 right-0" : "left-0 right-1/2"
        }`}
      />
    </div>
  );
}

function Pill({
  person,
  selected,
  onClick,
}: {
  person: Person;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={person.fullName}
      className={`w-[150px] rounded-full border-2 bg-white/95 px-3 py-1.5 text-center leading-tight transition hover:bg-emerald-50 ${
        selected
          ? "border-emerald-600 ring-2 ring-emerald-200"
          : "border-slate-900"
      }`}
    >
      <span className="block truncate text-xs font-bold text-slate-900">
        {person.fullName}
      </span>
      <span className="block text-[10px] text-slate-500">
        {person.birthYear ?? "—"}
      </span>
    </button>
  );
}

function EmptyPill({
  showPlus,
  onAdd,
  label,
}: {
  showPlus: boolean;
  onAdd: () => void;
  label: string;
}) {
  return (
    <div className="flex w-[150px] flex-col items-center">
      {/* stub so ghost pills still line up with the bracket */}
      <div className="h-[46px] w-full rounded-full border-2 border-dashed border-slate-300 bg-white/70 flex items-center justify-center">
        {showPlus && (
          <button
            type="button"
            onClick={onAdd}
            aria-label={label}
            title={label}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold leading-none text-white shadow hover:bg-emerald-700"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}

function AddParentModal({
  target,
  onClose,
  onDone,
}: {
  target: AddTarget;
  onClose: () => void;
  onDone: () => void | Promise<void>;
}) {
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [gender, setGender] = useState<Gender>(
    target.slot === 0 ? "male" : "female"
  );
  const { t, mn } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    try {
      await personService.addRelative({
        targetPersonId: target.child._id,
        relationType: "parent",
        fullName: name.trim(),
        gender,
        birthYear: Number(year) || null,
      });
      await onDone();
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t("Нэмэхэд алдаа гарлаа."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5 shadow-xl"
      >
        <div>
          <h3 className="text-base font-bold text-slate-900">
            {mn ? `${target.generation}-р үеийн хүн нэмэх` : `Add a generation ${target.generation} person`}
          </h3>
          <p className="text-xs text-slate-500">
            {mn ? `${target.child.fullName}-ийн эцэг/эх` : `Parent of ${target.child.fullName}`}
          </p>
        </div>
        <Input
          autoFocus
          placeholder={t("Овог нэр *")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as Gender)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs"
          >
            <option value="male">{t("Эрэгтэй")}</option>
            <option value="female">{t("Эмэгтэй")}</option>
            <option value="other">{t("Бусад")}</option>
          </select>
          <Input
            type="number"
            placeholder={t("Төрсөн он")}
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("Болих")}
          </Button>
          <Button type="submit" disabled={busy || !name.trim()}>
            {busy ? t("Хадгалж байна...") : t("Нэмэх")}
          </Button>
        </div>
      </form>
    </div>
  );
}
