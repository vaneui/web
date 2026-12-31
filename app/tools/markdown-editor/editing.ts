// The Markdown editor's editing rules, apart from the component so the unit tests can run them.

/** The part of a key event the editor's shortcuts read */
export interface ShortcutEvent {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  preventDefault(): void;
  stopPropagation(): void;
}

/** Marks the event handled, so Ctrl+K (Cmd+K on Apple) is Link here and does not open the site's search. */
export function takeShortcut<A extends { key?: string }>(e: ShortcutEvent, actions: readonly A[], apple: boolean): A | undefined {
  // The other modifier belongs to the text field: Ctrl+K on a Mac deletes to the end of the line
  if (!(apple ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey) return undefined;
  const action = actions.find(a => a.key !== undefined && a.key === e.key.toLowerCase());
  if (action) {
    e.preventDefault();
    e.stopPropagation();
  }
  return action;
}

/** A sample replaces the draft, which is kept nowhere else: ask first unless it is empty or an untouched sample */
export function draftNeedsConfirm(text: string, samples: readonly { body: string }[]): boolean {
  return text.trim() !== '' && !samples.some(s => s.body === text);
}

/** The part of a textarea `editText` uses */
export type EditableText = Pick<HTMLTextAreaElement, 'value' | 'focus' | 'setSelectionRange'>;

/** The browser's own command keeps the undo stack, which setting `value` clears. False when there is none. */
export function editText(el: EditableText, next: string, doc: Pick<Document, 'execCommand'> = document): boolean {
  const prev = el.value;
  if (prev === next) return true;
  let start = 0;
  while (start < prev.length && start < next.length && prev[start] === next[start]) start++;
  let end = 0;
  while (end < prev.length - start && end < next.length - start && prev[prev.length - 1 - end] === next[next.length - 1 - end]) end++;
  el.focus();
  el.setSelectionRange(start, prev.length - end);
  const inserted = next.slice(start, next.length - end);
  try {
    // Deprecated, but still the only way to edit a text field that the undo stack records
    const done = inserted ? doc.execCommand('insertText', false, inserted) : doc.execCommand('delete');
    return done && el.value === next;
  } catch {
    return false;
  }
}

/** A text field's text and what is selected in it */
export interface Selection { value: string; start: number; end: number }

export type Edit = (s: Selection) => Selection;

/** Wraps the selection in `before` and `after`, or inserts `placeholder` between them */
export const wrap = (before: string, after: string, placeholder: string): Edit => ({ value, start, end }) => {
  const picked = value.slice(start, end) || placeholder;
  return {
    value: value.slice(0, start) + before + picked + after + value.slice(end),
    start: start + before.length,
    end: start + before.length + picked.length,
  };
};

/** Puts `prefix` before every line the selection touches */
export const prefixLines = (prefix: (i: number) => string): Edit => ({ value, start, end }) => {
  // `lastIndexOf` reads a negative place as 0, where an empty first line has its break
  const from = start === 0 ? 0 : value.lastIndexOf('\n', start - 1) + 1;
  const to = value.indexOf('\n', end) === -1 ? value.length : value.indexOf('\n', end);
  const block = value.slice(from, to).split('\n').map((line, i) => prefix(i) + line).join('\n');
  return { value: value.slice(0, from) + block + value.slice(to), start: from, end: from + block.length };
};

/** Inserts a block at the caret with a blank line before and after it, and selects it */
export const insertBlock = (block: string): Edit => ({ value, start }) => {
  const before = value.slice(0, start);
  const after = value.slice(start);
  const lead = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const tail = after === '' ? '\n' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
  const from = start + lead.length;
  return { value: before + lead + block + tail + after, start: from, end: from + block.length };
};
