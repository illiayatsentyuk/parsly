import { SAMPLE_TASK } from "~/utils/parsly/samples";
import {
  moveItem,
  shuffleIds,
  splitIntoLines,
  type SourceLine,
  type SplitOptions,
} from "~/utils/parsly/lines";
import { createSalt, encodeTask, type EncodedTask } from "~/utils/parsly/task-codec";

export const MIN_ATTEMPTS = 1;
export const MAX_ATTEMPTS = 20;
const DEFAULT_ATTEMPTS = 3;

interface TeacherTaskState {
  text: string;
  splitOptions: SplitOptions;
  /** Lines from the last split, in source order. */
  lines: SourceLine[];
  /** Line ids in the teacher's order; this order is the correct answer. */
  order: number[];
  /** Text or split options changed after the last split. */
  isDirty: boolean;
  hasEmptyTextError: boolean;
  title: string;
  description: string;
  showWrongLines: boolean;
  /** 0 = unlimited. */
  attempts: number;
  /** Optional; students send their results here. */
  teacherEmail: string;
  /** Restored when "unlimited" is turned off. */
  lastLimitedAttempts: number;
  /** Line ids in the order the student receives them. */
  studentOrder: number[];
  salt: string;
}

function createInitialState(): TeacherTaskState {
  return {
    text: "",
    splitOptions: { trimEnd: true, skipEmpty: true },
    lines: [],
    order: [],
    isDirty: false,
    hasEmptyTextError: false,
    title: "",
    description: "",
    showWrongLines: true,
    attempts: DEFAULT_ATTEMPTS,
    teacherEmail: "",
    lastLimitedAttempts: DEFAULT_ATTEMPTS,
    studentOrder: [],
    salt: "",
  };
}

/**
 * Task the teacher is building. Shared across the editor, settings and QR pages;
 * kept in memory for the session only.
 */
export function useTeacherTask() {
  const state = useState<TeacherTaskState>("teacher-task", createInitialState);

  const orderedLines = computed(() => {
    const linesById = new Map(state.value.lines.map((line) => [line.id, line]));
    return state.value.order
      .map((id) => linesById.get(id))
      .filter((line): line is SourceLine => line !== undefined);
  });
  const hasLines = computed(() => orderedLines.value.length > 0);
  const shownTitle = computed(() => state.value.title.trim() || "Задача без назви");
  const shownDescription = computed(
    () => state.value.description.trim() || "Розташуйте рядки в правильному порядку.",
  );

  /** Lines in the order the student receives them. */
  const studentLines = computed(() => {
    const linesById = new Map(orderedLines.value.map((line) => [line.id, line]));
    return state.value.studentOrder
      .map((id) => linesById.get(id))
      .filter((line): line is SourceLine => line !== undefined);
  });

  const encodedTask = computed<EncodedTask | null>(() => {
    // The student order is stale until prepareStudentOrder() runs after lines change.
    const isStudentOrderComplete = studentLines.value.length === orderedLines.value.length;
    if (!hasLines.value || !state.value.salt || !isStudentOrderComplete) {
      return null;
    }
    return encodeTask(
      orderedLines.value,
      studentLines.value.map((line) => line.id),
      {
        title: shownTitle.value,
        description: state.value.description.trim(),
        showWrongLines: state.value.showWrongLines,
        attempts: state.value.attempts,
        teacherEmail: state.value.teacherEmail,
      },
      state.value.salt,
    );
  });

  function markDirty() {
    state.value.isDirty = state.value.lines.length > 0;
  }

  function setText(text: string) {
    state.value.text = text;
    state.value.hasEmptyTextError = false;
    markDirty();
  }

  function setSplitOption<TKey extends keyof SplitOptions>(key: TKey, value: SplitOptions[TKey]) {
    state.value.splitOptions[key] = value;
    markDirty();
  }

  /** Splits the text into lines. Returns `false` and flags an error for empty text. */
  function split(): boolean {
    if (state.value.text.trim() === "") {
      state.value.hasEmptyTextError = true;
      return false;
    }
    const lines = splitIntoLines(state.value.text, state.value.splitOptions);
    state.value.lines = lines;
    state.value.order = lines.map((line) => line.id);
    state.value.isDirty = false;
    state.value.hasEmptyTextError = false;
    return true;
  }

  function insertSample() {
    setText(SAMPLE_TASK.source);
    if (!state.value.title.trim()) {
      state.value.title = SAMPLE_TASK.title;
    }
    if (!state.value.description.trim()) {
      state.value.description = SAMPLE_TASK.description;
    }
  }

  function clear() {
    Object.assign(state.value, {
      text: "",
      lines: [],
      order: [],
      isDirty: false,
      hasEmptyTextError: false,
    });
  }

  function removeLine(id: number) {
    state.value.order = state.value.order.filter((lineId) => lineId !== id);
  }

  function moveLine(from: number, to: number) {
    state.value.order = moveItem(state.value.order, from, to);
  }

  /** Keeps the student order across visits unless the set of lines changed. */
  function prepareStudentOrder() {
    const ids = orderedLines.value.map((line) => line.id);
    const current = state.value.studentOrder;
    const isSameSet = current.length === ids.length && current.every((id) => ids.includes(id));
    if (!isSameSet) {
      state.value.studentOrder = shuffleIds(ids);
    }
  }

  /** A new salt makes every generated QR code unique. */
  function generate() {
    prepareStudentOrder();
    state.value.salt = createSalt();
  }

  function setAttempts(value: number) {
    const clamped = Math.min(MAX_ATTEMPTS, Math.max(MIN_ATTEMPTS, Math.round(value)));
    state.value.attempts = clamped;
    state.value.lastLimitedAttempts = clamped;
  }

  function setUnlimitedAttempts(isUnlimited: boolean) {
    state.value.attempts = isUnlimited ? 0 : state.value.lastLimitedAttempts;
  }

  function startNewTask() {
    state.value = createInitialState();
  }

  return {
    state,
    orderedLines,
    studentLines,
    hasLines,
    shownTitle,
    shownDescription,
    encodedTask,
    setText,
    setSplitOption,
    split,
    insertSample,
    clear,
    removeLine,
    moveLine,
    prepareStudentOrder,
    generate,
    setAttempts,
    setUnlimitedAttempts,
    startNewTask,
  };
}
