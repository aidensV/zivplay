import { useCallback, useRef, useState } from 'react';
import type React from 'react';

export interface DragGhostState {
  id: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

interface UsePointerDragOptions {
  dropAttr: string;
  onDropOnTarget: (dragId: string, targetValue: string, x: number, y: number) => void;
  onTapItem: (dragId: string) => void;
  disabled?: boolean;
}

export function usePointerDrag({
  dropAttr,
  onDropOnTarget,
  onTapItem,
  disabled = false
}: UsePointerDragOptions) {
  const [ghost, setGhost] = useState<DragGhostState | null>(null);
  const [hoverTarget, setHoverTarget] = useState<string | null>(null);
  const dragRef = useRef<DragGhostState | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const dropCbRef = useRef(onDropOnTarget);
  const tapCbRef = useRef(onTapItem);
  dropCbRef.current = onDropOnTarget;
  tapCbRef.current = onTapItem;

  const findDropTarget = useCallback(
    (clientX: number, clientY: number): string | null => {
      if (typeof document === 'undefined' || typeof document.elementsFromPoint !== 'function') {
        return null;
      }
      const els = document.elementsFromPoint(clientX, clientY);
      for (const el of els) {
        if (!(el instanceof HTMLElement)) continue;
        const found = el.closest(`[${dropAttr}]`);
        if (found instanceof HTMLElement) {
          const val = found.getAttribute(dropAttr);
          if (val) return val;
        }
      }
      return null;
    },
    [dropAttr]
  );

  const bindDragSource = useCallback(
    (id: string) => ({
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        pointerIdRef.current = e.pointerId;
        const initial: DragGhostState = {
          id,
          x: e.clientX,
          y: e.clientY,
          startX: e.clientX,
          startY: e.clientY,
          moved: false
        };
        dragRef.current = initial;
        setGhost(initial);
        setHoverTarget(null);
      },
      onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
        const cur = dragRef.current;
        if (!cur || cur.id !== id || pointerIdRef.current !== e.pointerId) return;
        const dist = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
        const moved = cur.moved || dist > 10;
        const next: DragGhostState = {
          ...cur,
          x: e.clientX,
          y: e.clientY,
          moved
        };
        dragRef.current = next;
        setGhost(next);
        if (moved) {
          setHoverTarget(findDropTarget(e.clientX, e.clientY));
        }
      },
      onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
        const cur = dragRef.current;
        if (!cur || cur.id !== id || pointerIdRef.current !== e.pointerId) return;
        dragRef.current = null;
        pointerIdRef.current = null;
        setGhost(null);
        setHoverTarget(null);
        e.currentTarget.releasePointerCapture?.(e.pointerId);

        if (cur.moved) {
          const target = findDropTarget(e.clientX, e.clientY);
          if (target) {
            dropCbRef.current(id, target, e.clientX, e.clientY);
            return;
          }
          // Jika diseret sebentar lalu dilepas di luar target, tetap anggap sebagai pilihan agar ramah anak
          tapCbRef.current(id);
          return;
        }
        tapCbRef.current(id);
      },
      onPointerCancel: () => {
        dragRef.current = null;
        pointerIdRef.current = null;
        setGhost(null);
        setHoverTarget(null);
      },
      onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (disabled) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tapCbRef.current(id);
        }
      }
    }),
    [disabled, findDropTarget]
  );

  return {
    ghost,
    hoverTarget,
    bindDragSource
  };
}
