// Where the labels of a blueprint drawing go along one side of it. Pure numbers, no DOM.

/** Moves the middles of labels apart along a line, each as little as it takes: `at` is where each one
 *  points, `size` how long it is. They keep their order, `gap` between them, and stay from `from` to `to`. */
export function spread(labels: { at: number; size: number }[], { from, to, gap }: { from: number; to: number; gap: number }): number[] {
  const order = labels.map((_, i) => i).sort((a, b) => labels[a].at - labels[b].at || a - b);
  // Labels that touch move as one group, whose middle is the mean of where its labels point
  const groups: { items: number[]; start: number; length: number }[] = [];
  const place = (items: number[]) => {
    let length = 0;
    let start = 0;
    for (const i of items) {
      start += labels[i].at - (length + labels[i].size / 2);
      length += labels[i].size + gap;
    }
    length -= gap;
    return { items, length, start: Math.max(from, Math.min(to - length, start / items.length)) };
  };
  for (const i of order) {
    let group = place([i]);
    for (let last = groups.at(-1); last && last.start + last.length + gap > group.start; last = groups.at(-1)) {
      groups.pop();
      group = place([...last.items, ...group.items]);
    }
    groups.push(group);
  }
  const middles: number[] = [];
  for (const { items, start } of groups) {
    let edge = start;
    for (const i of items) {
      middles[i] = edge + labels[i].size / 2;
      edge += labels[i].size + gap;
    }
  }
  return middles;
}

/** How long a side has to be for its labels to stand next to each other */
export const lengthOf = (sizes: number[], gap: number) => sizes.reduce((sum, size) => sum + size + gap, -gap);
