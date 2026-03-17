export type Operator = "+" | "-" | "×" | "÷";

export type CalcState = {
  display: string;
  accumulator: number | null;
  operator: Operator | null;
  waitingForOperand: boolean;
  error: string | null;
};

export const initialCalcState: CalcState = {
  display: "0",
  accumulator: null,
  operator: null,
  waitingForOperand: true,
  error: null,
};

type Action =
  | { type: "digit"; digit: string }
  | { type: "decimal" }
  | { type: "operator"; operator: Operator }
  | { type: "equals" }
  | { type: "clear" }
  | { type: "toggleSign" }
  | { type: "percent" }
  | { type: "backspace" };

function isFiniteNumber(n: number) {
  return Number.isFinite(n);
}

function parseDisplay(display: string): number {
  const n = Number(display);
  return Number.isNaN(n) ? 0 : n;
}

function formatNumber(n: number): string {
  if (!isFiniteNumber(n)) return "Error";
  // Keep it readable for a calculator display.
  const abs = Math.abs(n);
  const s =
    abs !== 0 && (abs >= 1e12 || abs < 1e-9)
      ? n.toExponential(9)
      : String(Number(n.toPrecision(12)));
  return s;
}

function applyOperator(a: number, b: number, op: Operator): number {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? Number.NaN : a / b;
  }
}

function clearError(state: CalcState): CalcState {
  return state.error ? { ...state, error: null, display: "0" } : state;
}

export function reduceCalc(state: CalcState, action: Action): CalcState {
  if (action.type !== "clear") {
    state = clearError(state);
  }

  switch (action.type) {
    case "clear":
      return initialCalcState;

    case "digit": {
      const digit = action.digit;
      if (!/^\d$/.test(digit)) return state;

      if (state.waitingForOperand) {
        return { ...state, display: digit, waitingForOperand: false };
      }
      if (state.display === "0") {
        return { ...state, display: digit };
      }
      return { ...state, display: state.display + digit };
    }

    case "decimal": {
      if (state.waitingForOperand) {
        return { ...state, display: "0.", waitingForOperand: false };
      }
      if (state.display.includes(".")) return state;
      return { ...state, display: state.display + "." };
    }

    case "backspace": {
      if (state.waitingForOperand) return state;
      if (state.display.length <= 1) {
        return { ...state, display: "0", waitingForOperand: true };
      }
      const next = state.display.slice(0, -1);
      if (next === "-" || next === "-0") {
        return { ...state, display: "0", waitingForOperand: true };
      }
      return { ...state, display: next };
    }

    case "toggleSign": {
      if (state.display === "0") return state;
      return state.display.startsWith("-")
        ? { ...state, display: state.display.slice(1) }
        : { ...state, display: "-" + state.display };
    }

    case "percent": {
      const current = parseDisplay(state.display);
      const next = current / 100;
      const formatted = formatNumber(next);
      if (formatted === "Error") {
        return { ...state, display: "Error", error: "Math error" };
      }
      return { ...state, display: formatted };
    }

    case "operator": {
      const op = action.operator;
      const inputValue = parseDisplay(state.display);

      if (state.accumulator == null) {
        return {
          ...state,
          accumulator: inputValue,
          operator: op,
          waitingForOperand: true,
        };
      }

      if (state.operator && !state.waitingForOperand) {
        const result = applyOperator(state.accumulator, inputValue, state.operator);
        const formatted = formatNumber(result);
        if (formatted === "Error") {
          return { ...state, display: "Error", error: "Math error" };
        }
        return {
          ...state,
          display: formatted,
          accumulator: result,
          operator: op,
          waitingForOperand: true,
        };
      }

      // User is changing operator without entering a new operand.
      return { ...state, operator: op, waitingForOperand: true };
    }

    case "equals": {
      if (state.operator == null || state.accumulator == null) return state;

      const inputValue = parseDisplay(state.display);
      const result = applyOperator(state.accumulator, inputValue, state.operator);
      const formatted = formatNumber(result);
      if (formatted === "Error") {
        return { ...state, display: "Error", error: "Math error" };
      }
      return {
        ...state,
        display: formatted,
        accumulator: null,
        operator: null,
        waitingForOperand: true,
      };
    }
  }
}

export function pressSequence(keys: Array<string>): string {
  let s = initialCalcState;
  for (const k of keys) {
    if (/^\d$/.test(k)) s = reduceCalc(s, { type: "digit", digit: k });
    else if (k === ".") s = reduceCalc(s, { type: "decimal" });
    else if (k === "=") s = reduceCalc(s, { type: "equals" });
    else if (k === "C") s = reduceCalc(s, { type: "clear" });
    else if (k === "±") s = reduceCalc(s, { type: "toggleSign" });
    else if (k === "%") s = reduceCalc(s, { type: "percent" });
    else if (k === "⌫") s = reduceCalc(s, { type: "backspace" });
    else if (k === "+" || k === "-" || k === "×" || k === "÷")
      s = reduceCalc(s, { type: "operator", operator: k });
  }
  return s.display;
}

