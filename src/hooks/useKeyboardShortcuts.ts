import { useEffect } from "react";

export interface ShortcutSpec {
  /** Key (lowercase). */
  key: string;
  /** Require Ctrl/Cmd modifier. */
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
  handler: (e: KeyboardEvent) => void;
  /** Match even when typing in inputs. */
  global?: boolean;
}

const isEditable = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.isContentEditable
  );
};

export function useKeyboardShortcuts(shortcuts: ShortcutSpec[]) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const inField = isEditable(e.target);
      for (const s of shortcuts) {
        if (e.key.toLowerCase() !== s.key.toLowerCase()) continue;
        if (s.meta && !(e.ctrlKey || e.metaKey)) continue;
        if (!s.meta && (e.ctrlKey || e.metaKey)) continue;
        if (!!s.shift !== e.shiftKey) continue;
        if (!!s.alt !== e.altKey) continue;
        if (inField && !s.global) continue;
        s.handler(e);
        break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts]);
}
