import { isValidEmail } from "~/utils/parsly/task-codec";
import type { StudentResult } from "~/utils/parsly/result-report";

const RESULTS_STORAGE_KEY = "parsly.results";
/** Oldest results drop off past this count. */
const MAX_SAVED_RESULTS = 30;

export interface SavedResult {
  id: string;
  result: StudentResult;
  /** From the task; `null` when the teacher set no email. */
  teacherEmail: string | null;
}

interface StoredResult extends Omit<SavedResult, "result"> {
  result: Omit<StudentResult, "finishedAt"> & { finishedAt: string };
}

function isStoredResult(value: unknown): value is StoredResult {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const { id, result, teacherEmail } = value as Partial<StoredResult>;
  return (
    typeof id === "string" &&
    typeof result === "object" &&
    result !== null &&
    typeof result.studentName === "string" &&
    typeof result.taskTitle === "string" &&
    typeof result.isSolved === "boolean" &&
    typeof result.tries === "number" &&
    typeof result.attemptLimit === "number" &&
    typeof result.totalLines === "number" &&
    typeof result.finishedAt === "string" &&
    (teacherEmail === null || typeof teacherEmail === "string")
  );
}

function fromStored(stored: StoredResult): SavedResult {
  return {
    id: stored.id,
    teacherEmail:
      stored.teacherEmail && isValidEmail(stored.teacherEmail) ? stored.teacherEmail : null,
    result: {
      ...stored.result,
      correctLines:
        typeof stored.result.correctLines === "number" ? stored.result.correctLines : null,
      finishedAt: new Date(stored.result.finishedAt),
    },
  };
}

function toStored(saved: SavedResult): StoredResult {
  return {
    ...saved,
    result: { ...saved.result, finishedAt: saved.result.finishedAt.toISOString() },
  };
}

function readResults(): SavedResult[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RESULTS_STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isStoredResult).map(fromStored) : [];
  } catch (error) {
    console.warn("Could not read saved results.", error);
    return [];
  }
}

function writeResults(results: SavedResult[]) {
  try {
    localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(results.map(toStored)));
  } catch (error) {
    console.warn("Could not save the result.", error);
  }
}

/** Results kept on this device, newest first, so a student can send them later. */
export function useSavedResults() {
  const results = useState<SavedResult[]>("saved-results", () => []);

  function load() {
    results.value = readResults();
  }

  function add(result: StudentResult, teacherEmail: string | null): SavedResult {
    // randomUUID needs a secure context, which a phone on the school LAN may not have.
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const saved: SavedResult = { id, result, teacherEmail };
    results.value = [saved, ...results.value].slice(0, MAX_SAVED_RESULTS);
    writeResults(results.value);
    return saved;
  }

  function remove(id: string) {
    results.value = results.value.filter((saved) => saved.id !== id);
    writeResults(results.value);
  }

  return { results, load, add, remove };
}
