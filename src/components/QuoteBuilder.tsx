import { useCallback, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Copy } from "lucide-react";
import {
  BLOCKS,
  FIELDS,
  balanceOf,
  between,
  dayLabel,
  dayName,
  emptyCount,
  quoteHtml,
  quoteText,
  softWord,
  type Piece,
  type Values,
} from "@/lib/quote";
import { trackEvent } from "@/lib/analytics";

/**
 * The blank quote on /insights/price-quote-example/, filled in on the page
 * (31.12). It stood there as text to copy out and fill somewhere else. Each
 * blank is now a line to write on, the dates and the balance are worked out,
 * and one button copies the finished quote, with its headings, for a mail or a
 * document. A blank left empty is copied as its hint in square brackets, so
 * copying before writing anything still gives the template.
 *
 * The full example stays above it on the page: the reader sees a finished
 * quote before any field. No field is required.
 *
 * What is written stays in this browser (localStorage) and goes nowhere. The
 * page counts, with no text, that a first blank was written and that the
 * quote was copied.
 */

const KEY = "cor.quote.v1";
const TOTAL = Object.keys(FIELDS).length;

function stored(): Values {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (!saved || typeof saved !== "object") return {};
    const out: Values = {};
    for (const id of Object.keys(FIELDS)) {
      const value = (saved as Record<string, unknown>)[id];
      if (typeof value === "string") out[id] = value;
    }
    return out;
  } catch {
    return {};
  }
}

/** Both forms at once, so a mail keeps the headings and a plain field gets text. */
async function toClipboard(text: string, html: string): Promise<void> {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([text], { type: "text/plain" }),
          "text/html": new Blob([html], { type: "text/html" }),
        }),
      ]);
      return;
    } catch {
      // A browser that has the call and refuses the rich form: plain text below.
    }
  }
  await navigator.clipboard.writeText(text);
}

const QuoteBuilder = () => {
  const [values, setValues] = useState<Values>(stored);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const [askClear, setAskClear] = useState(false);
  const started = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const asText = useRef<HTMLDetailsElement>(null);

  /** A long blank is as tall as what is written in it. */
  const grow = useCallback(() => {
    root.current?.querySelectorAll("textarea").forEach((el) => {
      el.style.height = "auto";
      // The height is the border box: the line under the blank is part of it.
      const edge = el.offsetHeight - el.clientHeight;
      if (el.scrollHeight > 0) el.style.height = `${el.scrollHeight + edge}px`;
    });
  }, []);

  const empty = emptyCount(values);

  useEffect(() => {
    try {
      if (empty === TOTAL) window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, JSON.stringify(values));
    } catch {
      // Storage is closed (a private window): the page works, and forgets.
    }
    grow();
  }, [values, empty, grow]);

  useEffect(() => {
    window.addEventListener("resize", grow);
    return () => window.removeEventListener("resize", grow);
  }, [grow]);

  const set = (id: string, value: string) => {
    if (!started.current) {
      started.current = true;
      trackEvent("quote_start");
    }
    setCopied("");
    setValues((v) => ({ ...v, [id]: value }));
  };

  const text = quoteText(values);

  const onCopy = async () => {
    // Copied as the blank template is counted apart: it is what the page gave before the fields.
    trackEvent(empty === TOTAL ? "quote_copy_blank" : "quote_copy");
    try {
      await toClipboard(text, quoteHtml(values));
      setCopied("ok");
    } catch {
      setCopied("fail");
      if (asText.current) asText.current.open = true;
    }
  };

  const onClear = () => {
    setAskClear(false);
    setCopied("");
    setValues({});
  };

  const field = (id: string, key: number, bold: boolean) => {
    const f = FIELDS[id];
    const common = {
      "aria-label": f.label ?? f.hint,
      autoComplete: "off",
      value: values[id] ?? "",
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(id, e.target.value),
    };
    if (f.kind === "long") {
      return <textarea key={key} rows={1} className="qb-field qb-field--long" placeholder={f.hint} {...common} />;
    }
    if (f.kind === "day") {
      const name = dayName(values[id] ?? "");
      return (
        <span key={key} className="qb-day">
          <input type="date" className="qb-field qb-field--day" {...common} />
          {name && <span className="qb-note">יום {name}</span>}
        </span>
      );
    }
    return (
      <input
        key={key}
        type="text"
        inputMode={f.kind === "sum" ? "numeric" : undefined}
        className={`qb-field${f.kind === "sum" ? " qb-field--sum" : ""}${bold ? " qb-field--bold" : ""}`}
        placeholder={f.hint}
        {...common}
      />
    );
  };

  /** The pieces of one line: the template's own words, and a blank for each field. */
  const row = (pieces: Piece[], bold = false): ReactNode[] =>
    pieces.map((p, i) => {
      if (typeof p === "string") {
        const words = between(p);
        const next = pieces[i + 1];
        // "ב-" and the date after it are one word, so they sit in one piece.
        if (next && typeof next !== "string" && "echo" in next) {
          return (
            <span key={i}>
              {words}
              <output className="qb-calc">{dayLabel(values[next.echo] ?? "", "short") || "[תאריך]"}</output>
            </span>
          );
        }
        return words ? <span key={i}>{words}</span> : null;
      }
      if ("echo" in p) return null;
      if ("calc" in p) {
        return (
          <output key={i} className="qb-calc">
            {balanceOf(values) || "[סכום]"}
          </output>
        );
      }
      return field(p.field, i, bold);
    });

  const soft = softWord([values.g1, values.g2, values.g3].filter(Boolean).join(" "));

  const status =
    copied === "ok"
      ? empty === 0
        ? "ההצעה הועתקה. מדביקים אותה במייל או במסמך."
        : empty === 1
          ? "ההצעה הועתקה. מקום אחד נשאר ריק, והוא הועתק בסוגריים מרובעים."
          : `ההצעה הועתקה. ${empty} מקומות נשארו ריקים, והם הועתקו בסוגריים מרובעים.`
      : copied === "fail"
        ? "ההעתקה לא עבדה בדפדפן הזה. ההצעה כתובה כאן למטה כטקסט, ואפשר לסמן אותה ולהעתיק."
        : "";

  return (
    <div ref={root} className="qb">
      <div className="article-doc">
        {BLOCKS.map((block, i) => {
          if (block.kind === "lines") {
            return (
              <div key={i} className="qb-lines">
                {block.lines.map((line, j) => (
                  <div key={j} className="qb-row">
                    <strong>{line.label}</strong>
                    {row(line.pieces)}
                  </div>
                ))}
              </div>
            );
          }
          if (block.kind === "title") {
            return (
              <div key={i} className="qb-row qb-title">
                {row(block.pieces, true)}
              </div>
            );
          }
          if (block.kind === "heading") return <h3 key={i}>{block.text}</h3>;
          if (block.kind === "para") {
            return (
              <p key={i} className="qb-row">
                {row(block.pieces)}
              </p>
            );
          }
          return (
            <div key={i}>
              <ul>
                {block.items.map((item, j) => (
                  <li key={j}>
                    <div className="qb-row">
                      {item.lead && row(item.lead, true)}
                      {row(item.pieces)}
                    </div>
                  </li>
                ))}
              </ul>
              {block.checked && (
                <p className="qb-soft" role="status">
                  {soft ? `"${soft}" קשה לבדוק בסוף אם נמסר. מה הלקוח יחזיק ביד?` : ""}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="qb-actions">
        <button type="button" className="ld-cta" onClick={onCopy}>
          <Copy className="h-5 w-5 shrink-0" aria-hidden="true" />
          להעתיק את ההצעה
        </button>
        {empty < TOTAL && !askClear && (
          <button type="button" className="qb-textbtn" onClick={() => setAskClear(true)}>
            לנקות הכול
          </button>
        )}
        {askClear && (
          <span className="qb-ask">
            לנקות את כל מה שנכתב?
            <button type="button" className="qb-textbtn" onClick={onClear}>
              כן, לנקות
            </button>
            <button type="button" className="qb-textbtn" onClick={() => setAskClear(false)}>
              להשאיר
            </button>
          </span>
        )}
      </div>
      <p className="qb-status" role="status">
        {status}
      </p>
      <p className="qb-quiet">מה שכותבים כאן נשמר רק בדפדפן הזה, ולא נשלח לשום מקום.</p>

      <details ref={asText} className="qb-astext">
        <summary>לראות את ההצעה כטקסט</summary>
        <div className="qb-pre">{text}</div>
      </details>
    </div>
  );
};

export default QuoteBuilder;
