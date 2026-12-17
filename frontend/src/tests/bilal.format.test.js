import { describe, it, expect } from "vitest";
import { formatDateTime, formatNumber, formatSigned } from "../utils/format.js";

describe("formatDateTime", () => {
  it("returns a non-empty string for a valid ISO timestamp", () => {
    const text = formatDateTime("2026-03-15T14:30:00Z");
    expect(typeof text).toBe("string");
    expect(text.length).toBeGreaterThan(0);
    expect(text).toMatch(/2026/);
  });

  it("returns an empty string for invalid input", () => {
    expect(formatDateTime("not a date")).toBe("");
    expect(formatDateTime("")).toBe("");
    expect(formatDateTime(undefined)).toBe("");
  });
});

describe("formatNumber", () => {
  it("keeps small numbers unchanged", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(7)).toBe("7");
  });

  it("formats large numbers with a group separator", () => {
    expect(formatNumber(1234567)).toBe(new Intl.NumberFormat().format(1234567));
    expect(formatNumber(1234567)).not.toBe("1234567");
  });
});

describe("formatSigned", () => {
  it("adds + to positive numbers", () => {
    expect(formatSigned(12)).toBe("+12");
  });

  it("leaves zero without a sign", () => {
    expect(formatSigned(0)).toBe("0");
  });

  it("keeps the minus on negative numbers and adds no +", () => {
    const text = formatSigned(-5);
    expect(text).toMatch(/5/);
    expect(text).not.toContain("+");
  });
});
