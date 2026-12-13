import { describe, expect, it } from "vitest";
import {
  buildResultMailto,
  buildResultText,
  type StudentResult,
} from "~/utils/parsly/result-report";

const base: StudentResult = {
  studentName: "Олена Коваль",
  taskTitle: "Знайти максимум",
  isSolved: true,
  tries: 2,
  attemptLimit: 3,
  correctLines: 6,
  totalLines: 6,
  finishedAt: new Date(2026, 11, 8, 9, 5),
};

describe("buildResultText", () => {
  it("describes a solved task", () => {
    expect(buildResultText(base)).toBe(
      [
        "Parsly — результат учня",
        "Учень: Олена Коваль",
        "Задача: Знайти максимум",
        "Результат: ✅ розв’язано",
        "Спроби: 2 з 3",
        "Завершено: 08.12.2026 09:05",
      ].join("\n"),
    );
  });

  it("shows correct lines when attempts ran out", () => {
    const text = buildResultText({ ...base, isSolved: false, tries: 3, correctLines: 4 });

    expect(text).toContain("Результат: ❌ не розв’язано (на місці 4/6 рядків)");
    expect(text).toContain("Спроби: 3 з 3");
  });

  it("hides line counts in hash-only tasks and pluralizes unlimited tries", () => {
    const text = buildResultText({
      ...base,
      isSolved: false,
      correctLines: null,
      attemptLimit: 0,
      tries: 5,
    });

    expect(text).toContain("Результат: ❌ не розв’язано\n");
    expect(text).toContain("Спроби: 5 спроб");
  });
});

describe("buildResultMailto", () => {
  it("addresses the teacher and carries the result as the body", () => {
    const link = buildResultMailto(base, "teacher@school.ua");
    const [address, query] = link.slice("mailto:".length).split("?");
    const params = new URLSearchParams(query);

    expect(address).toBe("teacher@school.ua");
    expect(link).not.toContain("+");
    expect(params.get("subject")).toBe("Parsly: Олена Коваль — Знайти максимум");
    expect(params.get("body")).toBe(buildResultText(base));
  });

  it("leaves the recipient empty when the teacher set no email", () => {
    expect(buildResultMailto(base, null).startsWith("mailto:?subject=")).toBe(true);
  });
});
