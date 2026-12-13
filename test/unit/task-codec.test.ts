import { describe, expect, it } from "vitest";
import {
  buildShareLink,
  decodeQrText,
  decodeTaskInput,
  encodeTask,
  gradeTask,
} from "~/utils/parsly/task-codec";
import { TaskDecodeError } from "~/utils/parsly/encoding";
import type { SourceLine } from "~/utils/parsly/lines";
import { DEMO_TASK_QR_TEXT } from "~/utils/parsly/samples";

// QR text produced by the design prototype (indents were set by the student then).
const DESIGN_DEMO_QR_TEXT =
  'PARSLY:1:{"v":1,"t":"Знайти максимум у списку","d":"Розташуйте рядки так, щоб функція повертала найбільше число зі списку. Не забудьте про відступи!","b":["return best","return None","for n in numbers[1:]:","def find_max(numbers):","best = n","if not numbers:","if n > best:","best = numbers[0]"],"o":{"i":1,"w":1,"n":3},"s":"k7Qm2x","a":"QCPw4OWV4j4wzSfw50a9U3Wsx7oJYtro777eHF8uWA"}';

const LINES: SourceLine[] = [
  { id: 1, text: "def find_max(numbers):" },
  { id: 2, text: "    if not numbers:" },
  { id: 3, text: "        return None" },
  { id: 4, text: "    return numbers[0]" },
];

const SETTINGS = {
  title: "Максимум",
  description: "Склади функцію",
  showWrongLines: true,
  attempts: 3,
};

describe("decodeQrText", () => {
  it("still reads the design prototype task and its order", () => {
    const task = decodeQrText(DESIGN_DEMO_QR_TEXT);

    expect(task.title).toBe("Знайти максимум у списку");
    expect(task.correct).toEqual([
      { blockIndex: 3 },
      { blockIndex: 5 },
      { blockIndex: 1 },
      { blockIndex: 7 },
      { blockIndex: 2 },
      { blockIndex: 6 },
      { blockIndex: 4 },
      { blockIndex: 0 },
    ]);
  });

  it("solves the built-in demo task in source order", () => {
    const task = decodeQrText(DEMO_TASK_QR_TEXT);
    // Blocks keep their indentation, so the sorted source reads back as the solution.
    const order = [3, 5, 1, 7, 2, 6, 4, 0];

    expect(order.map((blockIndex) => task.blocks[blockIndex]).join("\n")).toBe(
      [
        "def find_max(numbers):",
        "    if not numbers:",
        "        return None",
        "    best = numbers[0]",
        "    for n in numbers[1:]:",
        "        if n > best:",
        "            best = n",
        "    return best",
      ].join("\n"),
    );
    expect(gradeTask(task, order)).toEqual([true, true, true, true, true, true, true, true]);
  });

  it("rejects text from a foreign QR code", () => {
    expect(() => decodeQrText("https://example.com")).toThrow(TaskDecodeError);
  });

  it("rejects a task whose answer was tampered with", () => {
    const tampered = DESIGN_DEMO_QR_TEXT.replace('"a":"QCPw', '"a":"XXXw');

    expect(() => decodeQrText(tampered)).toThrow(TaskDecodeError);
  });
});

describe("encodeTask", () => {
  it("carries a valid teacher email and drops an invalid one", () => {
    const withEmail = encodeTask(
      LINES,
      [3, 1, 4, 2],
      { ...SETTINGS, teacherEmail: " t@school.ua " },
      "abc123",
    );
    const withTypo = encodeTask(
      LINES,
      [3, 1, 4, 2],
      { ...SETTINGS, teacherEmail: "t@school" },
      "abc123",
    );

    expect(decodeQrText(withEmail.qrText).teacherEmail).toBe("t@school.ua");
    expect(withTypo.payload.m).toBeUndefined();
    expect(decodeQrText(withTypo.qrText).teacherEmail).toBeNull();
  });

  it("keeps each line's indentation inside its block", () => {
    const encoded = encodeTask(LINES, [3, 1, 4, 2], SETTINGS, "abc123");

    expect(encoded.payload.b).toEqual([
      "        return None",
      "def find_max(numbers):",
      "    return numbers[0]",
      "    if not numbers:",
    ]);
    expect(encoded.payload.o.i).toBe(0);
  });

  it("produces a task that decodes back with the correct order", () => {
    const task = decodeQrText(encodeTask(LINES, [3, 1, 4, 2], SETTINGS, "abc123").qrText);

    expect(task.correct).toEqual([
      { blockIndex: 1 },
      { blockIndex: 3 },
      { blockIndex: 0 },
      { blockIndex: 2 },
    ]);
  });

  it("stores only a hash of the answer in hash-only mode", () => {
    const encoded = encodeTask(
      LINES,
      [3, 1, 4, 2],
      { ...SETTINGS, showWrongLines: false },
      "abc123",
    );

    expect(encoded.payload.a.startsWith("h:")).toBe(true);
    expect(decodeQrText(encoded.qrText).correct).toBeNull();
  });
});

describe("gradeTask", () => {
  const task = decodeQrText(encodeTask(LINES, [3, 1, 4, 2], SETTINGS, "abc123").qrText);

  it("marks every line correct for the right order", () => {
    expect(gradeTask(task, [1, 3, 0, 2])).toEqual([true, true, true, true]);
  });

  it("marks swapped lines as wrong", () => {
    expect(gradeTask(task, [1, 3, 2, 0])).toEqual([true, true, false, false]);
  });

  it("only says correct or not in hash-only mode", () => {
    const hashTask = decodeQrText(
      encodeTask(LINES, [3, 1, 4, 2], { ...SETTINGS, showWrongLines: false }, "abc123").qrText,
    );

    expect(gradeTask(hashTask, [1, 3, 0, 2])).toEqual([true, true, true, true]);
    expect(gradeTask(hashTask, [3, 1, 0, 2])).toEqual([null, null, null, null]);
  });

  describe("identical lines", () => {
    const BRACES: SourceLine[] = [
      { id: 1, text: "if (a) {" },
      { id: 2, text: "}" },
      { id: 3, text: "if (b) {" },
      { id: 4, text: "}" },
    ];

    it("accepts them in either order", () => {
      const braceTask = decodeQrText(encodeTask(BRACES, [4, 3, 2, 1], SETTINGS, "abc123").qrText);
      // blocks: ["}", "if (b) {", "}", "if (a) {"]; the student swaps the two "}" blocks.

      expect(gradeTask(braceTask, [3, 0, 1, 2])).toEqual([true, true, true, true]);
    });

    it("accepts them in either order in hash-only mode", () => {
      const hashSettings = { ...SETTINGS, showWrongLines: false };
      const braceTask = decodeQrText(
        encodeTask(BRACES, [4, 3, 2, 1], hashSettings, "abc123").qrText,
      );

      expect(gradeTask(braceTask, [3, 0, 1, 2])).toEqual([true, true, true, true]);
      expect(gradeTask(braceTask, [3, 2, 1, 0])).toEqual([true, true, true, true]);
    });
  });
});

describe("share link", () => {
  it("round-trips the task through the link", () => {
    const encoded = encodeTask(LINES, [3, 1, 4, 2], SETTINGS, "abc123");
    const link = buildShareLink(encoded.qrText, "https://parsly.app");

    expect(link.startsWith("https://parsly.app/s#t=")).toBe(true);
    expect(decodeTaskInput(link).blocks).toEqual(decodeQrText(encoded.qrText).blocks);
  });

  it("rejects a truncated link", () => {
    expect(() => decodeTaskInput("https://parsly.app/s#t=Qx7")).toThrow(TaskDecodeError);
  });
});
