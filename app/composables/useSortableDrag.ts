import type { CSSProperties } from "vue";

export interface SortableDragState<TId> {
  id: TId;
  from: number;
  /** Index the item would land on if released now. */
  over: number;
  dx: number;
  dy: number;
  /** Height of one row including the gap; neighbours shift by this much. */
  slot: number;
}

export interface SortableDrop<TId> {
  id: TId;
  from: number;
  to: number;
  /** Horizontal offset at release, used for indent changes. */
  dx: number;
}

interface PointerSession<TId> {
  id: TId;
  pointerId: number;
  startX: number;
  startY: number;
  row: HTMLElement;
  isStarted: boolean;
}

const DRAG_THRESHOLD_PX = 6;
const ROW_GAP_PX = 8;
const DROPPED_HIGHLIGHT_MS = 500;

/**
 * Pointer-based vertical reordering (mouse, pen and touch).
 * The dragged row follows the pointer; rows between its start and target slide aside.
 */
export function useSortableDrag<TId>(options: {
  getOrder: () => readonly TId[];
  onDrop: (drop: SortableDrop<TId>) => void;
  isEnabled?: () => boolean;
}) {
  const drag = shallowRef<SortableDragState<TId> | null>(null);
  const droppedId = shallowRef<TId | null>(null);
  let session: PointerSession<TId> | null = null;
  let suppressNextClick = false;
  let droppedTimer: ReturnType<typeof setTimeout> | undefined;

  function handlePointerDown(id: TId, event: PointerEvent) {
    if (options.isEnabled && !options.isEnabled()) {
      return;
    }
    if (event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement;
    const row = event.currentTarget as HTMLElement;
    // Nested controls (e.g. the remove button) keep their own click.
    const control = target.closest("button, a, input");
    if (control && control !== row) {
      return;
    }

    session = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      row,
      isStarted: false,
    };
    try {
      row.setPointerCapture(event.pointerId);
    } catch (error) {
      // Capture fails for a pointer that is already gone; dragging still works within the row.
      console.warn("Pointer capture is not available for this drag.", error);
    }
  }

  function handlePointerMove(event: PointerEvent) {
    if (!session || event.pointerId !== session.pointerId) {
      return;
    }
    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;
    const order = options.getOrder();

    if (!session.isStarted) {
      if (Math.abs(dx) < DRAG_THRESHOLD_PX && Math.abs(dy) < DRAG_THRESHOLD_PX) {
        return;
      }
      session.isStarted = true;
      const from = order.indexOf(session.id);
      const rowHeight = session.row.parentElement?.offsetHeight ?? session.row.offsetHeight;
      drag.value = { id: session.id, from, over: from, dx: 0, dy: 0, slot: rowHeight + ROW_GAP_PX };
      navigator.vibrate?.(10);
    }

    const current = drag.value;
    if (!current) {
      return;
    }
    const over = Math.max(
      0,
      Math.min(order.length - 1, current.from + Math.round(dy / current.slot)),
    );
    drag.value = { ...current, dx, dy, over };
  }

  function handlePointerUp() {
    const current = drag.value;
    const wasStarted = session?.isStarted ?? false;
    session = null;
    if (!wasStarted || !current) {
      return;
    }

    // The pointerup is followed by a click on the same row; it must not select the row.
    suppressNextClick = true;
    setTimeout(() => {
      suppressNextClick = false;
    }, 0);

    drag.value = null;
    options.onDrop({ id: current.id, from: current.from, to: current.over, dx: current.dx });
    highlightDropped(current.id);
  }

  function handlePointerCancel() {
    session = null;
    drag.value = null;
  }

  function highlightDropped(id: TId) {
    droppedId.value = id;
    clearTimeout(droppedTimer);
    droppedTimer = setTimeout(() => {
      droppedId.value = null;
    }, DROPPED_HIGHLIGHT_MS);
  }

  /** Listeners to spread on a draggable element with `v-bind`. */
  function bindDragHandlers(id: TId) {
    return {
      onPointerdown: (event: PointerEvent) => handlePointerDown(id, event),
      onPointermove: handlePointerMove,
      onPointerup: handlePointerUp,
      onPointercancel: handlePointerCancel,
    };
  }

  /** Transform for the row at `index`: follows the pointer or makes room. */
  function getRowStyle(index: number): CSSProperties {
    const current = drag.value;
    if (!current) {
      return {};
    }
    if (index === current.from) {
      return { transform: `translateY(${current.dy}px)`, zIndex: 5, transition: "none" };
    }
    if (current.from < current.over && index > current.from && index <= current.over) {
      return { transform: `translateY(${-current.slot}px)` };
    }
    if (current.over < current.from && index >= current.over && index < current.from) {
      return { transform: `translateY(${current.slot}px)` };
    }
    return {};
  }

  /** Returns `true` when the click right after a drag should be ignored. */
  function consumeDragClick(): boolean {
    if (!suppressNextClick) {
      return false;
    }
    suppressNextClick = false;
    return true;
  }

  onScopeDispose(() => clearTimeout(droppedTimer));

  return {
    drag: readonly(drag),
    droppedId: readonly(droppedId),
    bindDragHandlers,
    getRowStyle,
    consumeDragClick,
  };
}
