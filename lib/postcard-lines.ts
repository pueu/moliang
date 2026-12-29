const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh-CN') : null;
const closing = /^[。，、；：！？…」』）》】”’.,!?;:)]/;
const opening = /[「『（《【“‘(]$/;
const pause = /[。，、；：！？…」』）》】”’.,!?;:\s]$/;

// Preserve explicit breaks. Balance long rows within the card, favoring a
// natural pause over a near-full line followed by a stray character.
export function postcardLines(text: string, width: number, maxLines: number, measure: (s: string) => number) {
  const lines: string[] = [];
  const rows = text.split('\n', maxLines + 1);
  if (rows.length > maxLines) return null;
  for (const [index, original] of rows.entries()) {
    let row = original;
    const reserved = rows.length - index - 1;
    while (true) {
      const space = maxLines - lines.length - reserved;
      if (!space) return null;
      const total = measure(row);
      if (total <= width) {
        lines.push(row);
        break;
      }
      if (space === 1 || total > (space + 1) * width) return null;

      const ideal = total / Math.ceil(total / width);
      let prefix = '';
      let cut = 0;
      let best = Infinity;
      for (const unit of segmenter ? segmenter.segment(row) : row) {
        prefix += typeof unit === 'string' ? unit : unit.segment;
        const used = measure(prefix);
        if (used > width) break;
        const next = row[prefix.length];
        let cost = Math.abs(ideal - used);
        if (pause.test(prefix)) cost -= width * 0.4;
        if (/[a-z0-9]$/i.test(prefix) && /[a-z0-9]/i.test(next)) cost += width;
        if (closing.test(next) || opening.test(prefix)) cost += 2 * width;
        // When space is tight, keep enough room for the rest of the message.
        if (total - used > (space - 1) * width) cost += 4 * width;
        if (cost < best) {
          best = cost;
          cut = prefix.length;
        }
      }
      if (!cut) return null;
      lines.push(row.slice(0, cut));
      row = row.slice(cut);
    }
  }
  return lines;
}
