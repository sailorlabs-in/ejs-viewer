import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import type { CodeEditorHandle } from "./components/CodeEditor";
import DataPanel from "./components/DataPanel";
import { EmailSender } from "./components/EmailSender";
import FilePanel from "./components/FilePanel";
import { Header } from "./components/Header";
import Preview from "./components/Preview";
import { SiteFooter } from "./components/SiteFooter";
import {
  TemplateActions,
  TemplateMenu,
  TemplateSidebar,
} from "./components/TemplateMenu";
import { useDialog } from "./context/DialogContext";
import { useTheme } from "./context/ThemeContext";
import { useInlinedCss, useRender } from "./hooks/useRender";
import { useWorkspace } from "./hooks/useWorkspace";
import { copyText, downloadFile, toFileName } from "./lib/browser";
import { createTemplate, StarterId, starterList } from "./lib/starters";
import { addVariable, parseData } from "./lib/templateData";
import {
  createShareLink,
  exportTemplates,
  importTemplates,
  LONG_LINK,
  readShareLink,
} from "./lib/transfer";
import {
  clearLegacyData,
  createId,
  createWorkspace,
  RECIPIENT_KEY,
  Template,
  uniqueName,
} from "./lib/workspace";

const SUBJECT_ID = "email-subject";

function App() {
  const dialog = useDialog();
  const { setTheme, setCodeTheme } = useTheme();
  const {
    workspace,
    active,
    status,
    flush,
    setWorkspace,
    updateActive,
    addTemplates,
  } = useWorkspace();
  const [selectedFile, setActiveFile] = useState("body");
  const [resetCount, setResetCount] = useState(0);
  // The partial may not exist in this template, or may have been removed.
  const activeFile = selectedFile in active.partials ? selectedFile : "body";

  const { html, subject, error } = useRender(active);
  const output = useInlinedCss(html, active.inlineCss);

  const preset =
    active.presets.find((p) => p.id === active.activePresetId) ??
    active.presets[0];

  // Keep the last valid data, so that completion works while the JSON is broken.
  const lastData = useRef<Record<string, unknown>>({});
  const data = useMemo(() => {
    const parsed = parseData(preset.json);
    if (parsed.ok) lastData.current = parsed.data;
    return lastData.current;
  }, [preset.json]);

  // Editors by file. A file that isn't open yet runs `whenReady` once it is.
  const editors = useRef<Record<string, CodeEditorHandle>>({});
  const whenReady = useRef<{ file: string; line: number } | null>(null);
  const handleReady = useCallback((file: string, editor: CodeEditorHandle) => {
    editors.current[file] = editor;
    const waiting = whenReady.current;
    if (waiting?.file !== file) return;
    whenReady.current = null;
    // The editor is created during rendering, before it is laid out.
    requestAnimationFrame(() => editors.current[file]?.goToLine(waiting.line));
  }, []);

  const goToError = () => {
    if (!error) return;
    if (error.file === "subject") {
      document.getElementById(SUBJECT_ID)?.focus();
      return;
    }
    const line = error.line ?? 1;
    if (error.file === "data" || error.file === activeFile) {
      editors.current[error.file]?.goToLine(line);
    } else {
      whenReady.current = { file: error.file, line };
      setActiveFile(error.file);
    }
  };

  const handleAddVariable = (name: string) => {
    const sources = [
      active.subject,
      active.body,
      ...Object.values(active.partials),
    ];
    updateActive({
      presets: active.presets.map((p) =>
        p.id === preset.id
          ? { ...p, json: addVariable(p.json, name, sources) }
          : p
      ),
    });
    toast.success(`Added “${name}” to ${preset.name}`);
  };

  // Opens a shared template next to the user's own ones.
  useEffect(() => {
    const openShared = () => {
      const template = readShareLink(window.location.hash);
      if (template === undefined) return;
      history.replaceState(null, "", window.location.pathname);
      if (template) {
        addTemplates([template]);
        toast.success(`Opened the shared template “${template.name}”`);
      } else {
        toast.error("This share link is incomplete or damaged");
      }
    };
    openShared();
    window.addEventListener("hashchange", openShared);
    return () => window.removeEventListener("hashchange", openShared);
  }, [addTemplates]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "s"
      ) {
        event.preventDefault();
        if (flush()) {
          toast.success("Saved. Changes also save automatically.", { id: "save" });
        } else {
          toast.error("This browser's storage is full or blocked", { id: "save" });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flush]);

  const handleShare = async () => {
    const link = createShareLink(active);
    const confirmed = await dialog({
      title: "Share this template",
      message:
        `Anyone with the link gets a copy of “${active.name}” and its “${preset.name}” data, so check that the data contains nothing private.` +
        (link.length > LONG_LINK
          ? " This link is very long and some apps may cut it off. Exporting a file is safer."
          : ""),
      confirmLabel: "Copy link",
    });
    if (confirmed === null) return;
    if (await copyText(link)) toast.success("Link copied");
    else toast.error("Copying is blocked by the browser");
  };

  const handleImport = async (files: File[]) => {
    const imported: Template[] = [];
    const failed: string[] = [];
    for (const file of files) {
      const templates = importTemplates(
        file.name,
        await file.text(),
        active.partials
      );
      if (templates.length > 0) imported.push(...templates);
      else failed.push(file.name);
    }
    if (imported.length > 0) {
      addTemplates(imported);
      toast.success(
        imported.length === 1
          ? `Imported “${imported[0].name}”`
          : `Imported ${imported.length} templates`
      );
    }
    if (failed.length > 0) {
      toast.error(`Not an EJS Viewer export: ${failed.join(", ")}`);
    }
  };

  const handleExport = (all: boolean) =>
    downloadFile(
      `${all ? "ejs-viewer-templates" : toFileName(active.name)}.json`,
      exportTemplates(all ? workspace.templates : [active]),
      "application/json"
    );

  const namesExcept = (ignoredId?: string) =>
    workspace.templates.filter((t) => t.id !== ignoredId).map((t) => t.name);

  const askName = (
    title: string,
    confirmLabel: string,
    value: string,
    taken: string[]
  ) =>
    dialog({
      title,
      confirmLabel,
      input: {
        label: "Name",
        value,
        validate: (name) =>
          taken.includes(name) ? `"${name}" already exists` : null,
      },
    });

  const handleCreate = async (starter: StarterId) => {
    const taken = namesExcept();
    const starterName = starterList.find((s) => s.id === starter)?.name ?? "";
    const name = await askName(
      "New template",
      "Create",
      // "Blank" describes the starter, not what the user is about to write.
      starter === "blank" ? "" : uniqueName(starterName, taken),
      taken
    );
    if (name) addTemplates([createTemplate(starter, name)]);
  };

  const handleDuplicate = async () => {
    const taken = namesExcept();
    const name = await askName(
      "Duplicate template",
      "Duplicate",
      uniqueName(`${active.name} copy`, taken),
      taken
    );
    if (name) addTemplates([{ ...active, id: createId(), name }]);
  };

  const handleRename = async (template: Template) => {
    const name = await askName(
      "Rename template",
      "Rename",
      template.name,
      namesExcept(template.id)
    );
    if (!name) return;
    setWorkspace((current) => ({
      ...current,
      templates: current.templates.map((t) =>
        t.id === template.id ? { ...t, name } : t
      ),
    }));
  };

  const handleDelete = async () => {
    const confirmed = await dialog({
      title: `Delete “${active.name}”?`,
      message: "The template, its partials and its data are removed from this browser. This can't be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (confirmed === null) return;
    setWorkspace((current) => {
      const templates = current.templates.filter((t) => t.id !== active.id);
      return templates.length > 0
        ? { ...current, templates, activeId: templates[0].id }
        : createWorkspace(createTemplate("blank", "Untitled"));
    });
  };

  const handleReset = async () => {
    const confirmed = await dialog({
      title: "Reset everything?",
      message: `This deletes ${
        workspace.templates.length === 1
          ? "your template"
          : `all ${workspace.templates.length} templates`
      }, the saved recipient and your settings from this browser. This can't be undone. Export first if you want a backup.`,
      confirmLabel: "Delete everything",
      danger: true,
    });
    if (confirmed === null) return;
    clearLegacyData();
    localStorage.removeItem(RECIPIENT_KEY);
    setTheme("system");
    setCodeTheme("system");
    setWorkspace(createWorkspace());
    setActiveFile("body");
    setResetCount((count) => count + 1);
    toast.success("Everything was reset");
  };

  const templateActions: TemplateActions = {
    templates: workspace.templates,
    active,
    onSelect: (activeId) => setWorkspace((current) => ({ ...current, activeId })),
    onCreate: handleCreate,
    onRename: handleRename,
    onDuplicate: handleDuplicate,
    onDelete: handleDelete,
    onImport: handleImport,
    onExport: handleExport,
  };

  return (
    <>
      <Toaster
        position="top-right"
        // Below the header, so that its buttons stay usable.
        containerStyle={{ top: 68 }}
        toastOptions={{
          success: {
            iconTheme: {
              primary: "rgb(var(--brand))",
              secondary: "rgb(var(--brand-ink))",
            },
          },
          style: {
            maxWidth: "min(28rem, calc(100vw - 2rem))",
            fontSize: "14px",
            background: "rgb(var(--surface))",
            color: "rgb(var(--ink))",
            border: "1px solid rgb(var(--line))",
          },
        }}
      />
      <div className="flex flex-col lg:h-dvh lg:min-h-[40rem]">
        <Header
          status={status}
          templateName={active.name}
          onRename={() => handleRename(active)}
          onShare={handleShare}
          onReset={handleReset}
          templateMenu={<TemplateMenu {...templateActions} />}
        />
        <main className="grid min-h-0 flex-1 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_minmax(0,1.1fr)]">
          <TemplateSidebar {...templateActions} />
          <div className="flex min-h-0 min-w-0 flex-col">
            <div
              className={`flex h-12 shrink-0 items-center gap-3 border-b bg-surface px-4 focus-within:ring-2 focus-within:ring-inset ${
                error?.file === "subject"
                  ? "border-danger focus-within:ring-danger"
                  : "border-line focus-within:ring-brand"
              }`}
            >
              <label htmlFor={SUBJECT_ID} className="text-sm font-semibold">
                Subject
              </label>
              <input
                id={SUBJECT_ID}
                value={active.subject}
                onChange={(event) => updateActive({ subject: event.target.value })}
                placeholder="Welcome, <%= name %>!"
                spellCheck={false}
                aria-invalid={error?.file === "subject"}
                className="h-full min-w-0 flex-1 bg-transparent font-mono text-[13px] [font-variant-ligatures:none] placeholder:text-muted focus:outline-none"
              />
            </div>
            <FilePanel
              template={active}
              updateTemplate={updateActive}
              activeFile={activeFile}
              setActiveFile={setActiveFile}
              data={data}
              error={error}
              onReady={handleReady}
            />
            <DataPanel
              template={active}
              updateTemplate={updateActive}
              error={error}
              onReady={handleReady}
            />
          </div>
          <div className="flex min-h-0 min-w-0 flex-col">
            <Preview
              name={active.name}
              html={output.html}
              subject={subject}
              error={error}
              inlineCss={active.inlineCss}
              inlineFailed={output.failed}
              setInlineCss={(inlineCss) => updateActive({ inlineCss })}
              onGoToError={goToError}
              onAddVariable={handleAddVariable}
            />
            <EmailSender
              key={resetCount}
              html={output.html}
              subject={subject}
              blocked={!!error || !output.ready}
              hasError={!!error}
            />
          </div>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}

export default App;
