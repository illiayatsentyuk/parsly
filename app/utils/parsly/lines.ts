export interface SourceLine {
  /** 1-based position in the source text. */
  id: number;
  /** The line exactly as in the source, leading spaces and tabs included. */
  text: string;
}

export interface SplitOptions {
  trimEnd: boolean;
  skipEmpty: boolean;
}

/** Splits text into lines; indentation stays part of each line's text. */
export function splitIntoLines(text: string, options: SplitOptions): SourceLine[] {
  const lines: SourceLine[] = [];

  for (const rawLine of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = options.trimEnd ? rawLine.replace(/\s+$/, "") : rawLine;
    if (options.skipEmpty && line.trim() === "") {
      continue;
    }
    lines.push({ id: lines.length + 1, text: line });
  }

  return lines;
}

/** Shuffles ids; retries a few times so the result is not the original order. */
export function shuffleIds<T>(ids: readonly T[], random: () => number = Math.random): T[] {
  const result = ids.slice();
  if (result.length < 2) {
    return result;
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    for (let index = result.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
    }
    if (result.some((id, index) => id !== ids[index])) {
      return result;
    }
  }
  return result;
}

/** Moves the item at `from` to `to`, shifting the items between them. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const result = items.slice();
  const [item] = result.splice(from, 1);
  if (item === undefined) {
    return result;
  }
  result.splice(to, 0, item);
  return result;
}
