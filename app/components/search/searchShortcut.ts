// The keyboard shortcut that opens the site search, apart from the component so the unit tests can run it.

/** The part of a key event the shortcut reads */
export interface SearchKeyEvent {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}

/** Ctrl+K on a Mac deletes to the line's end. A field that handled the keys itself (Link in the editor) keeps them. */
export function togglesSearch(e: SearchKeyEvent, apple: boolean): boolean {
  if (e.defaultPrevented) return false;
  return (apple ? e.metaKey : e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k';
}
