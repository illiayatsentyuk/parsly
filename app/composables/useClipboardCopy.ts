/**
 * Copies text to the clipboard and keeps `isCopied` true for `resetDelayMs`,
 * so the UI can show a temporary "copied" state.
 */
export function useClipboardCopy(resetDelayMs = 2000) {
  const isCopied = ref(false);
  let resetTimer: ReturnType<typeof setTimeout> | undefined;

  async function copy(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Failed to copy text to the clipboard.", error);
      return false;
    }

    isCopied.value = true;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      isCopied.value = false;
    }, resetDelayMs);
    return true;
  }

  onScopeDispose(() => clearTimeout(resetTimer));

  return { isCopied: readonly(isCopied), copy };
}
