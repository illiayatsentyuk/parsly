import { describe, expect, it } from "vitest";
import { moveItem, splitIntoLines } from "~/utils/parsly/lines";

const OPTIONS = { trimEnd: true, skipEmpty: true };

describe("splitIntoLines", () => {
  it("keeps each line's indentation exactly as in the source", () => {
    const lines = splitIntoLines("def f():\n    if x:\n\t\treturn 1", OPTIONS);

    expect(lines).toEqual([
      { id: 1, text: "def f():" },
      { id: 2, text: "    if x:" },
      { id: 3, text: "\t\treturn 1" },
    ]);
  });

  it("skips empty lines and trims trailing spaces", () => {
    const lines = splitIntoLines("a = 1   \n\n   \n  b = 2", OPTIONS);

    expect(lines).toEqual([
      { id: 1, text: "a = 1" },
      { id: 2, text: "  b = 2" },
    ]);
  });

  it("keeps empty lines and trailing spaces when asked", () => {
    const lines = splitIntoLines("a = 1 \n\nb = 2", { trimEnd: false, skipEmpty: false });

    expect(lines).toEqual([
      { id: 1, text: "a = 1 " },
      { id: 2, text: "" },
      { id: 3, text: "b = 2" },
    ]);
  });
});

describe("moveItem", () => {
  it("moves an item down and shifts the others up", () => {
    expect(moveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
  });
});
