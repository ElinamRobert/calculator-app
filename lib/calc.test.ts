import { describe, expect, it } from "vitest";
import { pressSequence, reduceCalc, initialCalcState } from "./calc";

describe("calc engine", () => {
  it("adds numbers", () => {
    expect(pressSequence(["1", "2", "+", "3", "="])).toBe("15");
  });

  it("chains operations", () => {
    expect(pressSequence(["2", "+", "3", "×", "4", "="])).toBe("20");
  });

  it("handles decimal input", () => {
    expect(pressSequence(["1", ".", "5", "+", "2", "="])).toBe("3.5");
  });

  it("backspace edits the current operand", () => {
    let s = initialCalcState;
    s = reduceCalc(s, { type: "digit", digit: "1" });
    s = reduceCalc(s, { type: "digit", digit: "2" });
    s = reduceCalc(s, { type: "backspace" });
    expect(s.display).toBe("1");
  });

  it("division by zero yields Error until cleared", () => {
    expect(pressSequence(["9", "÷", "0", "="])).toBe("Error");
    expect(pressSequence(["9", "÷", "0", "=", "1"])).toBe("1");
  });
});

