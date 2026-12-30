import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Info,
  Mail,
  Monitor,
  Moon,
  Smartphone,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import type { RenderError } from "../hooks/useRender";
import { copyText, downloadFile, toFileName } from "../lib/browser";
import { checkEmail, CheckLevel } from "../lib/emailChecks";
import CodeEditor from "./CodeEditor";
import { StageButton, ToolButton } from "./ui";

type Tab = "preview" | "html" | "checks";
type Device = "desktop" | "mobile";

interface PreviewProps {
  name: string;
  html: string;
  subject: string;
  error: RenderError | null;
  inlineCss: boolean;
  inlineFailed: boolean;
  setInlineCss: (value: boolean) => void;
  onGoToError: () => void;
  onAddVariable: (name: string) => void;
}

const MOBILE_WIDTH = 375;
// Below this width, emails switch to their mobile layout. A narrower preview pane
// is therefore scaled down instead.
const MIN_DESKTOP_WIDTH = 700;

const checkIcons: Record<CheckLevel, JSX.Element> = {
  error: <XCircle className="h-5 w-5 text-danger" aria-label="Problem" />,
  warning: <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-marigold" aria-label="Warning" />,
  info: <Info className="h-5 w-5 text-muted" aria-label="Note" />,
  pass: <CheckCircle2 className="h-5 w-5 text-brand" aria-label="Passed" />,
};

function supportsDarkMode(html: string) {
  return /prefers-color-scheme\s*:\s*dark/i.test(html);
}

/** Adds what the preview needs. The email's own HTML is not affected. */
function toPreviewDocument(html: string, invert: boolean) {
  const extra =
    '<base target="_blank">' +
    (invert
      ? "<style>img,video,[background]{filter:invert(1) hue-rotate(180deg)}</style>"
      : "");
  // The first of two duplicate attributes wins, so links within the email stay in
  // the preview.
  const source = html.replace(
    /<a\b(?=[^>]*\bhref\s*=\s*["']?#)/gi,
    '<a target="_self"'
  );
  const head = /<head\b[^>]*>/i.exec(source);
  if (head) {
    const end = head.index + head[0].length;
    return source.slice(0, end) + extra + source.slice(end);
  }
  const start = /^\s*(<!doctype[^>]*>)?\s*(<html\b[^>]*>)?/i.exec(source)![0].length;
  return source.slice(0, start) + extra + source.slice(start);
}

function EmailFrame({
  html,
  device,
  dark,
}: {
  html: string;
  device: Device;
  dark: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      })
    );
    observer.observe(container.current!);
    return () => observer.disconnect();
  }, []);

  const invert = dark && !supportsDarkMode(html);
  const colorScheme = dark && !invert ? "dark" : "light";
  const width =
    device === "mobile"
      ? Math.min(MOBILE_WIDTH, size.width || MOBILE_WIDTH)
      : Math.max(MIN_DESKTOP_WIDTH, size.width);
  const scale = size.width ? Math.min(1, size.width / width) : 1;
  const source = useMemo(() => toPreviewDocument(html, invert), [html, invert]);

  return (
    <div ref={container} className="h-full overflow-hidden">
      <iframe
        // Browsers don't reliably apply a new color-scheme to a loading document.
        key={colorScheme}
        // Email clients don't run scripts, so neither does the preview.
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        srcDoc={source}
        title="Email preview"
        className={`block border-0 bg-white ${device === "mobile" ? "mx-auto" : ""}`}
        style={{
          width,
          height: size.height / scale,
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: "top left",
          // Matches prefers-color-scheme inside the frame.
          colorScheme,
          filter: invert ? "invert(1) hue-rotate(180deg)" : undefined,
        }}
      />
    </div>
  );
}

export default function Preview({
  name,
  html,
  subject,
  error,
  inlineCss,
  inlineFailed,
  setInlineCss,
  onGoToError,
  onAddVariable,
}: PreviewProps) {
  const [tab, setTab] = useState<Tab>("preview");
  const [device, setDevice] = useState<Device>(() =>
    window.innerWidth < 640 ? "mobile" : "desktop"
  );
  const [dark, setDark] = useState(false);
  const [copied, setCopied] = useState(false);

  const checks = useMemo(
    () => (html ? checkEmail(html, subject) : []),
    [html, subject]
  );
  const problems = checks.filter(
    (check) => check.level === "error" || check.level === "warning"
  ).length;

  const handleCopy = async () => {
    if (!(await copyText(html))) {
      toast.error("Copying is blocked. Use Download instead.");
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section aria-label="Preview" className="flex h-[85dvh] min-h-0 min-w-0 flex-col bg-stage text-stage-ink lg:h-auto lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
          <div className="flex gap-1">
            {(
              [
                ["preview", "Preview"],
                ["html", "HTML"],
                ["checks", "Checks"],
              ] as const
            ).map(([id, label]) => (
              <StageButton
                key={id}
                active={tab === id}
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
              >
                {label}
                {id === "checks" && problems > 0 && (
                  <span className="rounded-full bg-marigold px-1.5 text-xs font-bold text-[#4a2a40]">
                    {problems}
                  </span>
                )}
              </StageButton>
            ))}
          </div>
          {tab === "preview" && (
            <div className="flex gap-1">
              <StageButton
                active={device === "desktop"}
                aria-pressed={device === "desktop"}
                aria-label="Desktop width"
                title="Desktop width"
                onClick={() => setDevice("desktop")}
              >
                <Monitor className="h-4 w-4" />
              </StageButton>
              <StageButton
                active={device === "mobile"}
                aria-pressed={device === "mobile"}
                aria-label="Mobile width"
                title={`Mobile width (${MOBILE_WIDTH}px)`}
                onClick={() => setDevice("mobile")}
              >
                <Smartphone className="h-4 w-4" />
              </StageButton>
              <StageButton
                active={dark}
                aria-pressed={dark}
                aria-label="Dark mode"
                title={
                  supportsDarkMode(html)
                    ? "Dark mode, using the email's own dark styles"
                    : "Dark mode, approximating clients that recolour emails"
                }
                onClick={() => setDark(!dark)}
              >
                <Moon className="h-4 w-4" />
              </StageButton>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mx-4 mb-2 max-h-[40%] shrink-0 overflow-y-auto rounded-lg bg-surface px-4 py-3"
          >
            <p className="text-sm font-semibold text-danger">
              Error in {error.file}
              {error.line !== null && `, line ${error.line}`}
              {html && (
                <span className="font-normal text-muted">
                  {" "}
                  (showing the last version that worked)
                </span>
              )}
            </p>
            <p className="mt-0.5 break-words font-mono text-[13px] text-ink">
              {error.message}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onGoToError}
                className="rounded-md border border-line px-2.5 py-1 text-xs font-semibold text-ink hover:bg-raised"
              >
                Go to error
              </button>
              {error.missing && (
                <button
                  type="button"
                  onClick={() => onAddVariable(error.missing!)}
                  className="rounded-md bg-brand px-2.5 py-1 text-xs font-semibold text-brand-ink hover:opacity-90"
                >
                  Add “{error.missing}” to data
                </button>
              )}
            </div>
          </div>
        )}

        {html && (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 pb-3 pt-1">
            <p className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight" title={subject}>
              <span className="sr-only">Subject: </span>
              {subject || <span className="font-normal text-stage-muted">No subject</span>}
            </p>
            <label
              className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-stage-muted hover:text-stage-ink"
              title="Copies the rules in <style> tags into style attributes, for clients that ignore <style>. Applies to the preview, HTML and test emails."
            >
              <input
                type="checkbox"
                className="accent-marigold"
                checked={inlineCss}
                onChange={(event) => setInlineCss(event.target.checked)}
              />
              Inline CSS
            </label>
            {inlineFailed && (
              <p role="alert" className="w-full text-xs text-marigold">
                The CSS could not be inlined, so this is the original HTML.
              </p>
            )}
          </div>
        )}

        <div className="mx-4 mb-4 min-h-0 flex-1 overflow-hidden rounded-lg">
          {!html ? (
            !error && (
              <div className="flex h-full items-center justify-center text-stage-muted">
                <div className="text-center">
                  <Mail className="mx-auto mb-3 h-10 w-10" strokeWidth={1.25} />
                  <p>Write something in the body to see the preview</p>
                </div>
              </div>
            )
          ) : tab === "preview" ? (
            <EmailFrame html={html} device={device} dark={dark} />
          ) : tab === "html" ? (
            <div className="flex h-full flex-col bg-surface">
              <div className="flex gap-1 border-b border-line bg-raised px-2 py-1">
                <ToolButton onClick={handleCopy}>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-brand" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </ToolButton>
                <ToolButton
                  onClick={() =>
                    downloadFile(`${toFileName(name)}.html`, html, "text/html")
                  }
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </ToolButton>
              </div>
              <div className="min-h-0 flex-1">
                <CodeEditor
                  docKey="output"
                  label="Rendered HTML"
                  value={html}
                  language="ejs"
                />
              </div>
            </div>
          ) : (
            <ul className="h-full divide-y divide-line overflow-y-auto bg-surface px-4 text-ink">
              {checks.map((check) => (
                <li
                  key={check.title}
                  className="flex gap-3 py-3.5"
                >
                  <span className="shrink-0">{checkIcons[check.level]}</span>
                  <div>
                    <p className="text-sm font-semibold">
                      {check.title}
                    </p>
                    {check.detail && (
                      <p className="mt-0.5 text-sm leading-relaxed text-muted">
                        {check.detail}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
    </section>
  );
}
