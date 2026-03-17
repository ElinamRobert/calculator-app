"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "./Button";
import Display from "./Display";
import { initialCalcState, reduceCalc, type Operator } from "@/lib/calc";

type KeyDef =
  | { kind: "digit"; label: string; span?: number; tone?: "base" | "op" | "util" }
  | { kind: "decimal"; label: "."; tone?: "base" | "op" | "util" }
  | { kind: "operator"; label: Operator; tone?: "base" | "op" | "util" }
  | { kind: "equals"; label: "="; tone?: "base" | "op" | "util" }
  | { kind: "clear"; label: "C"; tone?: "base" | "op" | "util" }
  | { kind: "toggleSign"; label: "±"; tone?: "base" | "op" | "util" }
  | { kind: "percent"; label: "%"; tone?: "base" | "op" | "util" }
  | { kind: "backspace"; label: "⌫"; tone?: "base" | "op" | "util" };

const keys: KeyDef[] = [
  { kind: "clear", label: "C", tone: "util" },
  { kind: "toggleSign", label: "±", tone: "util" },
  { kind: "percent", label: "%", tone: "util" },
  { kind: "operator", label: "÷", tone: "op" },

  { kind: "digit", label: "7" },
  { kind: "digit", label: "8" },
  { kind: "digit", label: "9" },
  { kind: "operator", label: "×", tone: "op" },

  { kind: "digit", label: "4" },
  { kind: "digit", label: "5" },
  { kind: "digit", label: "6" },
  { kind: "operator", label: "-", tone: "op" },

  { kind: "digit", label: "1" },
  { kind: "digit", label: "2" },
  { kind: "digit", label: "3" },
  { kind: "operator", label: "+", tone: "op" },

  { kind: "digit", label: "0", span: 2 },
  { kind: "decimal", label: "." },
  { kind: "equals", label: "=", tone: "op" },
];

function keyClass(tone: KeyDef["tone"] | undefined) {
  if (tone === "op") return "bg-orange-500 hover:bg-orange-400 active:bg-orange-300";
  if (tone === "util") return "bg-gray-500 hover:bg-gray-400 active:bg-gray-300";
  return "";
}

export default function Calculator() {
  const [state, setState] = useState(initialCalcState);

  const subValue = useMemo(() => {
    if (state.accumulator == null || state.operator == null) return undefined;
    return `${state.accumulator} ${state.operator}`;
  }, [state.accumulator, state.operator]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const k = e.key;

      if (/^\d$/.test(k)) {
        e.preventDefault();
        setState((s) => reduceCalc(s, { type: "digit", digit: k }));
        return;
      }
      if (k === ".") {
        e.preventDefault();
        setState((s) => reduceCalc(s, { type: "decimal" }));
        return;
      }
      if (k === "Enter" || k === "=") {
        e.preventDefault();
        setState((s) => reduceCalc(s, { type: "equals" }));
        return;
      }
      if (k === "Escape") {
        e.preventDefault();
        setState((s) => reduceCalc(s, { type: "clear" }));
        return;
      }
      if (k === "Backspace") {
        e.preventDefault();
        setState((s) => reduceCalc(s, { type: "backspace" }));
        return;
      }

      const op: Operator | null =
        k === "+" ? "+" : k === "-" ? "-" : k === "*" ? "×" : k === "/" ? "÷" : null;
      if (op) {
        e.preventDefault();
        setState((s) => reduceCalc(s, { type: "operator", operator: op }));
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="w-[22rem] max-w-[90vw] rounded-2xl bg-neutral-900 p-4 shadow-2xl">
      <Display value={state.display} subValue={subValue} />

      <div className="grid grid-cols-4 gap-3">
        {keys.map((k, idx) => {
          const span = "span" in k && k.span ? `col-span-${k.span}` : "";

          const onClick =
            k.kind === "digit"
              ? () => setState((s) => reduceCalc(s, { type: "digit", digit: k.label }))
              : k.kind === "decimal"
                ? () => setState((s) => reduceCalc(s, { type: "decimal" }))
                : k.kind === "operator"
                  ? () =>
                      setState((s) => reduceCalc(s, { type: "operator", operator: k.label }))
                  : k.kind === "equals"
                    ? () => setState((s) => reduceCalc(s, { type: "equals" }))
                    : k.kind === "clear"
                      ? () => setState((s) => reduceCalc(s, { type: "clear" }))
                      : k.kind === "toggleSign"
                        ? () => setState((s) => reduceCalc(s, { type: "toggleSign" }))
                        : k.kind === "percent"
                          ? () => setState((s) => reduceCalc(s, { type: "percent" }))
                          : () => setState((s) => reduceCalc(s, { type: "backspace" }));

          return (
            <Button
              key={`${k.kind}-${k.label}-${idx}`}
              label={k.label}
              ariaLabel={k.label}
              onClick={onClick}
              className={[keyClass(("tone" in k && k.tone) || undefined), span]
                .filter(Boolean)
                .join(" ")}
            />
          );
        })}
      </div>

      <div className="mt-3 text-xs text-white/40">
        Keyboard: 0-9, <span className="font-mono">+ - * /</span>,{" "}
        <span className="font-mono">Enter</span>, <span className="font-mono">Backspace</span>,{" "}
        <span className="font-mono">Esc</span>
      </div>
    </div>
  );
}
