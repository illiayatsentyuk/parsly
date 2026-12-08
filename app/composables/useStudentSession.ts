import { moveItem, shuffleIds } from "~/utils/parsly/lines";
import {
  decodeTaskInput,
  gradeTask,
  isTaskSolved,
  type DecodedTask,
  type LineMark,
} from "~/utils/parsly/task-codec";
import type { CameraErrorKind } from "./useQrScanner";

export type StudentScreen =
  | "ask"
  | "scan"
  | "decoding"
  | "denied"
  | "invalid"
  | "intro"
  | "solve"
  | "result"
  | "success";

export type TaskSource = "qr" | "link";

const NAME_STORAGE_KEY = "parsly.name";
/** Pause on the green "found" frame before the task opens. */
const DECODING_PAUSE_MS = 900;

interface StoredName {
  first: string;
  last: string;
}

function readStoredName(): StoredName {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(NAME_STORAGE_KEY) ?? "{}");
    if (typeof parsed !== "object" || parsed === null) {
      return { first: "", last: "" };
    }
    const { first, last } = parsed as Partial<StoredName>;
    return {
      first: typeof first === "string" ? first : "",
      last: typeof last === "string" ? last : "",
    };
  } catch (error) {
    console.warn("Could not read the saved student name.", error);
    return { first: "", last: "" };
  }
}

function storeName(name: StoredName) {
  try {
    localStorage.setItem(NAME_STORAGE_KEY, JSON.stringify(name));
  } catch (error) {
    console.warn("Could not save the student name.", error);
  }
}

/** State of one student solving tasks: scanning, naming, arranging lines and checking. */
export function useStudentSession() {
  const screen = ref<StudentScreen>("ask");
  const cameraError = ref<CameraErrorKind>("denied");
  const task = shallowRef<DecodedTask | null>(null);
  const source = ref<TaskSource>("qr");

  const firstName = ref("");
  const lastName = ref("");
  const hasNameError = ref(false);

  /** Block indexes in the student's order. */
  const order = ref<number[]>([]);
  const selectedBlock = ref<number | null>(null);
  const marks = ref<LineMark[] | null>(null);
  const tries = ref(0);
  /** `null` = unlimited attempts. */
  const attemptsLeft = ref<number | null>(null);

  let decodingTimer: ReturnType<typeof setTimeout> | undefined;

  const fullName = computed(() => `${firstName.value.trim()} ${lastName.value.trim()}`.trim());

  function openTask(decoded: DecodedTask, taskSource: TaskSource) {
    task.value = decoded;
    source.value = taskSource;
    // Every student gets a fresh random order, so neighbours cannot copy each other's start.
    order.value = shuffleIds(decoded.blocks.map((_, index) => index));
    selectedBlock.value = null;
    marks.value = null;
    tries.value = 0;
    attemptsLeft.value = decoded.attempts === 0 ? null : decoded.attempts;
    hasNameError.value = false;
    screen.value = "intro";
  }

  /** Accepts QR text or a link. Returns `false` when it holds no valid task. */
  function openFromInput(input: string, taskSource: TaskSource): boolean {
    try {
      openTask(decodeTaskInput(input), taskSource);
      return true;
    } catch (error) {
      console.warn("Rejected task input.", error);
      return false;
    }
  }

  function startScanning() {
    clearTimeout(decodingTimer);
    screen.value = "scan";
  }

  function stopScanning() {
    screen.value = "ask";
  }

  function handleCameraError(kind: CameraErrorKind) {
    cameraError.value = kind;
    screen.value = "denied";
  }

  function handleScanned(text: string) {
    let decoded: DecodedTask;
    try {
      decoded = decodeTaskInput(text);
    } catch (error) {
      console.warn("Scanned QR code is not a Parsly task.", error);
      screen.value = "invalid";
      return;
    }
    screen.value = "decoding";
    decodingTimer = setTimeout(() => openTask(decoded, "qr"), DECODING_PAUSE_MS);
  }

  function restoreName() {
    const stored = readStoredName();
    firstName.value = stored.first;
    lastName.value = stored.last;
  }

  /** Validates the name and opens the board. */
  function start() {
    const first = firstName.value.trim();
    const last = lastName.value.trim();
    if (!first || !last) {
      hasNameError.value = true;
      return;
    }
    firstName.value = first;
    lastName.value = last;
    hasNameError.value = false;
    storeName({ first, last });
    screen.value = "solve";
  }

  function backToIntro() {
    selectedBlock.value = null;
    screen.value = "intro";
  }

  function toggleSelection(blockIndex: number) {
    if (screen.value !== "solve") {
      return;
    }
    selectedBlock.value = selectedBlock.value === blockIndex ? null : blockIndex;
  }

  function placeBlock(from: number, to: number) {
    order.value = moveItem(order.value, from, to);
  }

  function moveSelected(step: -1 | 1) {
    if (selectedBlock.value === null) {
      return;
    }
    const from = order.value.indexOf(selectedBlock.value);
    const to = from + step;
    if (to < 0 || to >= order.value.length) {
      return;
    }
    order.value = moveItem(order.value, from, to);
  }

  function check() {
    if (!task.value) {
      return;
    }
    const result = gradeTask(task.value, order.value);
    tries.value += 1;
    selectedBlock.value = null;

    if (isTaskSolved(result)) {
      screen.value = "success";
      return;
    }
    marks.value = result;
    if (attemptsLeft.value !== null) {
      attemptsLeft.value = Math.max(0, attemptsLeft.value - 1);
    }
    screen.value = "result";
  }

  function retry() {
    marks.value = null;
    selectedBlock.value = null;
    screen.value = "solve";
  }

  onScopeDispose(() => clearTimeout(decodingTimer));

  return {
    screen,
    cameraError,
    task,
    source,
    firstName,
    lastName,
    hasNameError,
    fullName,
    order,
    selectedBlock,
    marks,
    tries,
    attemptsLeft,
    openFromInput,
    startScanning,
    stopScanning,
    handleCameraError,
    handleScanned,
    restoreName,
    start,
    backToIntro,
    toggleSelection,
    placeBlock,
    moveSelected,
    check,
    retry,
  };
}
