/**
 * Student result QR text.
 *
 * Plain, human-readable text, so the teacher can scan it with any phone camera
 * and read the result without opening Parsly.
 */
import { pluralizeUk } from "./plural";

export interface StudentResult {
  studentName: string;
  taskTitle: string;
  isSolved: boolean;
  /** Checks used. */
  tries: number;
  /** 0 = unlimited. */
  attemptLimit: number;
  /** Lines in the right place on the last check; `null` when the task hides wrong lines. */
  correctLines: number | null;
  totalLines: number;
  finishedAt: Date;
}

function formatDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return (
    `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

function formatTries(result: StudentResult): string {
  if (result.attemptLimit > 0) {
    return `${result.tries} з ${result.attemptLimit}`;
  }
  return `${result.tries} ${pluralizeUk(result.tries, "спроба", "спроби", "спроб")}`;
}

function formatOutcome(result: StudentResult): string {
  if (result.isSolved) {
    return "✅ розв’язано";
  }
  if (result.correctLines === null) {
    return "❌ не розв’язано";
  }
  return `❌ не розв’язано (на місці ${result.correctLines}/${result.totalLines} рядків)`;
}

export function buildResultText(result: StudentResult): string {
  return [
    "Parsly — результат учня",
    `Учень: ${result.studentName}`,
    `Задача: ${result.taskTitle}`,
    `Результат: ${formatOutcome(result)}`,
    `Спроби: ${formatTries(result)}`,
    `Завершено: ${formatDateTime(result.finishedAt)}`,
  ].join("\n");
}

export function buildResultSubject(result: StudentResult): string {
  return `Parsly: ${result.studentName} — ${result.taskTitle}`;
}

/** `mailto:` link with the result as the letter body. `to` must be a validated address. */
export function buildResultMailto(result: StudentResult, to: string | null): string {
  const query = new URLSearchParams({
    subject: buildResultSubject(result),
    body: buildResultText(result),
  });
  // mailto expects %20 for spaces, not "+".
  return `mailto:${to ?? ""}?${query.toString().replace(/\+/g, "%20")}`;
}
