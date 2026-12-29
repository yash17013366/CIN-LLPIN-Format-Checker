export interface NormalizedEntry {
  lineNumber: number;
  /** 0-based start index of the cleaned token in the original input string */
  startOffset: number;
  /** 0-based end index (exclusive) of the cleaned token in the original input string */
  endOffset: number;
  raw: string;
  normalized: string;
}

export interface NormalizeResult {
  entries: NormalizedEntry[];
  totalLines: number;
  blankLinesSkipped: number;
}

function stripQuotesWithOffsets(
  source: string,
  baseStart: number,
  baseEnd: number,
): { start: number; end: number; text: string } {
  let start = baseStart;
  let end = baseEnd;

  const trimRange = () => {
    while (start < end && /\s/.test(source[start] ?? '')) start++;
    while (end > start && /\s/.test(source[end - 1] ?? '')) end--;
  };

  trimRange();
  while (
    end - start >= 2 &&
    ((source[start] === '"' && source[end - 1] === '"') ||
      (source[start] === "'" && source[end - 1] === "'"))
  ) {
    start++;
    end--;
    trimRange();
  }

  return { start, end, text: source.slice(start, end) };
}

/**
 * Splits messy pasted input on newlines, commas, semicolons, and tabs.
 * Strips surrounding quotes, trims outer whitespace, and uppercases while
 * preserving internal spaces and exact source offsets for surgical fix replacement.
 */
export function normalizeInput(input: string): NormalizeResult {
  if (!input) {
    return { entries: [], totalLines: 0, blankLinesSkipped: 0 };
  }

  const entries: NormalizedEntry[] = [];
  let blankLinesSkipped = 0;
  let lineNumber = 0;
  let cursor = 0;

  while (cursor <= input.length) {
    const nextLf = input.indexOf('\n', cursor);
    const lineEnd = nextLf === -1 ? input.length : nextLf;
    const rawLineEnd = lineEnd > cursor && input[lineEnd - 1] === '\r' ? lineEnd - 1 : lineEnd;
    lineNumber++;

    const lineText = input.slice(cursor, rawLineEnd);
    if (lineText.trim() === '') {
      blankLinesSkipped++;
    } else {
      let partStart = cursor;
      let lineHasEntry = false;

      for (let i = cursor; i <= rawLineEnd; i++) {
        const ch = i < rawLineEnd ? input[i] : ',';
        if (ch === ',' || ch === ';' || ch === '\t' || i === rawLineEnd) {
          const { start, end, text } = stripQuotesWithOffsets(input, partStart, i);
          if (text.length > 0) {
            lineHasEntry = true;
            entries.push({
              lineNumber,
              startOffset: start,
              endOffset: end,
              raw: text,
              normalized: text.toUpperCase(),
            });
          }
          partStart = i + 1;
        }
      }

      if (!lineHasEntry) {
        blankLinesSkipped++;
      }
    }

    if (nextLf === -1) break;
    cursor = nextLf + 1;
  }

  return {
    entries,
    totalLines: lineNumber,
    blankLinesSkipped,
  };
}
