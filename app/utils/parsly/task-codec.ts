/**
 * Parsly task format.
 *
 * QR code text: `PARSLY:1:{json}` where json is
 *   { v: 1, t: title, d: description, b: shuffled blocks, o: { i, w, n }, s: salt, a: answer }
 *   - o.i = 0: blocks keep their source indentation, only the order is checked.
 *     (1 marked tasks whose indents the student set; such tasks are still read.)
 *   - o.w = 1 when wrong lines are shown; then `a` is the answer XOR-ed with the salt,
 *     otherwise `a` is `h:` + a hash of the answer (only "correct / not correct").
 *   - o.n = attempts, 0 = unlimited
 *   - m = optional teacher email that receives student results
 * The answer lists, in the correct order, each block's index in `b`.
 *
 * Share link: `<origin>/s#t=<base64url(xor(qr text))>`. The fragment never reaches a server.
 */
import {
  TaskDecodeError,
  fromBase64Url,
  fromUtf8Bytes,
  hashString,
  toBase64Url,
  toUtf8Bytes,
  xorWithKey,
} from "./encoding";
import type { SourceLine } from "./lines";

const QR_PREFIX = "PARSLY:1:";
const LINK_KEY = "parsly-link-v1";
const LINK_PARAM = "t=";

export interface TaskSettings {
  title: string;
  description: string;
  showWrongLines: boolean;
  /** 0 = unlimited. */
  attempts: number;
  /** Where students send their results; empty = not set. */
  teacherEmail?: string;
}

interface TaskPayload {
  v: 1;
  t: string;
  d: string;
  b: string[];
  o: { i: 0 | 1; w: 0 | 1; n: number };
  s: string;
  a: string;
  m?: string;
}

export interface EncodedTask {
  payload: TaskPayload;
  /** Text stored in the QR code. */
  qrText: string;
  /** UTF-8 size of `qrText`. */
  byteLength: number;
}

export interface CorrectPosition {
  /** Index in `DecodedTask.blocks`. */
  blockIndex: number;
}

export interface DecodedTask {
  title: string;
  description: string;
  /** Blocks in the order the student receives them. */
  blocks: string[];
  hashOnly: boolean;
  /** 0 = unlimited. */
  attempts: number;
  salt: string;
  answer: string;
  /** Correct order; `null` in hash-only mode. */
  correct: CorrectPosition[] | null;
  teacherEmail: string | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** `true` / `false` per line, or `null` for every line in hash-only mode when the answer is wrong. */
export type LineMark = boolean | null;

export function createSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (byte) => (byte % 36).toString(36)).join("");
}

function serializeAnswer(blockIndexes: number[]): string {
  return blockIndexes.join(",");
}

/**
 * Identical lines (several `}` or `else:`) are interchangeable. For each text, hands out
 * its block indexes in ascending order, so equivalent arrangements serialize the same.
 */
function canonicalizeDuplicates(order: number[], blocks: string[]): number[] {
  const indexesByText = new Map<string, number[]>();
  for (const blockIndex of order.slice().sort((first, second) => first - second)) {
    const text = blocks[blockIndex] ?? "";
    indexesByText.set(text, [...(indexesByText.get(text) ?? []), blockIndex]);
  }
  return order.map((blockIndex) => indexesByText.get(blocks[blockIndex] ?? "")!.shift()!);
}

function hashAnswer(answer: string, salt: string): string {
  return `h:${hashString(answer + salt)}${hashString(salt + answer)}`;
}

/**
 * @param lines Source lines in the correct order.
 * @param studentOrder Line ids in the order the student receives them.
 */
export function encodeTask(
  lines: SourceLine[],
  studentOrder: number[],
  settings: TaskSettings,
  salt: string,
): EncodedTask {
  const linesById = new Map(lines.map((line) => [line.id, line]));
  const shuffledIds = studentOrder.filter((id) => linesById.has(id));
  if (shuffledIds.length !== lines.length) {
    throw new Error("The student order must contain every line id exactly once.");
  }

  const blocks = shuffledIds.map((id) => linesById.get(id)!.text);
  const answer = serializeAnswer(
    canonicalizeDuplicates(
      lines.map((line) => shuffledIds.indexOf(line.id)),
      blocks,
    ),
  );
  const encodedAnswer = settings.showWrongLines
    ? toBase64Url(xorWithKey(toUtf8Bytes(answer), salt))
    : hashAnswer(answer, salt);

  const payload: TaskPayload = {
    v: 1,
    t: settings.title,
    d: settings.description,
    b: blocks,
    o: {
      i: 0,
      w: settings.showWrongLines ? 1 : 0,
      n: settings.attempts,
    },
    s: salt,
    a: encodedAnswer,
  };
  const teacherEmail = settings.teacherEmail?.trim() ?? "";
  if (isValidEmail(teacherEmail)) {
    payload.m = teacherEmail;
  }
  const qrText = QR_PREFIX + JSON.stringify(payload);
  return { payload, qrText, byteLength: toUtf8Bytes(qrText).length };
}

export function buildShareLink(qrText: string, origin: string): string {
  const fragment = toBase64Url(xorWithKey(toUtf8Bytes(qrText), LINK_KEY));
  return `${origin}/s#${LINK_PARAM}${fragment}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function decodeCorrectOrder(payload: TaskPayload, blockCount: number): CorrectPosition[] {
  const plain = fromUtf8Bytes(xorWithKey(fromBase64Url(payload.a), payload.s));
  if (plain === null) {
    throw new TaskDecodeError("The answer is not valid UTF-8.");
  }

  // Older tasks append ":indent" to each index; only the order is used now.
  const correct = plain.split(",").map((part) => ({ blockIndex: Number(part.split(":")[0]) }));

  const seen = new Set<number>();
  for (const { blockIndex } of correct) {
    const isValidIndex = Number.isInteger(blockIndex) && blockIndex >= 0 && blockIndex < blockCount;
    if (!isValidIndex || seen.has(blockIndex)) {
      throw new TaskDecodeError("The answer is not a permutation of the blocks.");
    }
    seen.add(blockIndex);
  }
  if (correct.length !== blockCount) {
    throw new TaskDecodeError("The answer does not cover every block.");
  }
  return correct;
}

/** Parses QR code text. Throws `TaskDecodeError` for anything that is not a valid task. */
export function decodeQrText(text: string): DecodedTask {
  if (!text.startsWith(QR_PREFIX)) {
    throw new TaskDecodeError("The text is not a Parsly task.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text.slice(QR_PREFIX.length));
  } catch {
    throw new TaskDecodeError("The task is not valid JSON.");
  }

  const isValidShape =
    isRecord(parsed) &&
    parsed.v === 1 &&
    Array.isArray(parsed.b) &&
    parsed.b.length >= 2 &&
    typeof parsed.a === "string" &&
    typeof parsed.s === "string" &&
    isRecord(parsed.o);
  if (!isValidShape) {
    throw new TaskDecodeError("The task has an unexpected shape.");
  }

  const payload = parsed as unknown as TaskPayload;
  const blocks = payload.b.map(String);
  const hashOnly = payload.o.w !== 1;
  const attempts = Number(payload.o.n);

  return {
    title: String(payload.t ?? "").trim() || "Задача",
    description: String(payload.d ?? ""),
    blocks,
    hashOnly,
    attempts: Number.isInteger(attempts) && attempts > 0 ? attempts : 0,
    salt: payload.s,
    answer: payload.a,
    correct: hashOnly ? null : decodeCorrectOrder(payload, blocks.length),
    teacherEmail:
      typeof payload.m === "string" && isValidEmail(payload.m) ? payload.m.trim() : null,
  };
}

/** Accepts QR code text, a share link or a bare `t=` fragment. */
export function decodeTaskInput(input: string): DecodedTask {
  const value = input.trim();
  if (value.startsWith(QR_PREFIX)) {
    return decodeQrText(value);
  }

  const paramIndex = value.indexOf(LINK_PARAM);
  if (paramIndex < 0) {
    throw new TaskDecodeError("The input contains no task.");
  }

  const fragment = (value.slice(paramIndex + LINK_PARAM.length).split("&")[0] ?? "").replace(
    /[^A-Za-z0-9_-]/g,
    "",
  );
  const qrText = fromUtf8Bytes(xorWithKey(fromBase64Url(fragment), LINK_KEY));
  if (qrText === null) {
    throw new TaskDecodeError("The link is damaged.");
  }
  return decodeQrText(qrText);
}

/**
 * Grades the student's arrangement.
 * @param order Block indexes in the student's order.
 */
export function gradeTask(task: DecodedTask, order: number[]): LineMark[] {
  if (!task.correct) {
    const answer = serializeAnswer(canonicalizeDuplicates(order, task.blocks));
    const isCorrect = hashAnswer(answer, task.salt) === task.answer;
    return order.map(() => (isCorrect ? true : null));
  }

  const correct = task.correct;
  return order.map((blockIndex, position) => {
    const expected = correct[position];
    // Compared by text, so swapping two identical lines is not a mistake.
    return expected !== undefined && task.blocks[blockIndex] === task.blocks[expected.blockIndex];
  });
}

export function isTaskSolved(marks: LineMark[]): boolean {
  return marks.every((mark) => mark === true);
}
