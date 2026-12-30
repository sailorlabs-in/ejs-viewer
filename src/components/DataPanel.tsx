import { useCallback, useRef } from "react";
import { Copy, Pencil, Trash2, Wand2 } from "lucide-react";
import { useDialog } from "../context/DialogContext";
import type { RenderError } from "../hooks/useRender";
import { createId, Template } from "../lib/workspace";
import CodeEditor, { CodeEditorHandle } from "./CodeEditor";
import { ToolButton } from "./ui";

interface DataPanelProps {
  template: Template;
  updateTemplate: (
    change: Partial<Template> | ((template: Template) => Partial<Template>)
  ) => void;
  error: RenderError | null;
  onReady: (file: string, editor: CodeEditorHandle) => void;
}

export default function DataPanel({
  template,
  updateTemplate,
  error,
  onReady,
}: DataPanelProps) {
  const dialog = useDialog();
  const editor = useRef<CodeEditorHandle>(null);
  const { presets, activePresetId } = template;
  const preset = presets.find((p) => p.id === activePresetId) ?? presets[0];

  const handleChange = useCallback(
    (json: string) =>
      updateTemplate((current) => ({
        presets: current.presets.map((p) =>
          p.id === preset.id ? { ...p, json } : p
        ),
      })),
    [preset.id, updateTemplate]
  );

  const validate = (ignoredId?: string) => (name: string) =>
    presets.some((p) => p.name === name && p.id !== ignoredId)
      ? `"${name}" already exists`
      : null;

  const duplicate = async () => {
    const name = await dialog({
      title: "New data set",
      message: `Starts as a copy of “${preset.name}”. Use data sets to switch between cases such as a new customer and an empty cart.`,
      confirmLabel: "Create",
      input: { label: "Name", value: "", validate: validate() },
    });
    if (!name) return;
    const id = createId();
    updateTemplate((current) => ({
      presets: [...current.presets, { id, name, json: preset.json }],
      activePresetId: id,
    }));
  };

  const rename = async () => {
    const name = await dialog({
      title: "Rename data set",
      confirmLabel: "Rename",
      input: { label: "Name", value: preset.name, validate: validate(preset.id) },
    });
    if (!name) return;
    updateTemplate((current) => ({
      presets: current.presets.map((p) =>
        p.id === preset.id ? { ...p, name } : p
      ),
    }));
  };

  const remove = async () => {
    const confirmed = await dialog({
      title: `Delete “${preset.name}”?`,
      message: "This data set is removed from the template. This can't be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (confirmed === null) return;
    updateTemplate((current) => {
      const rest = current.presets.filter((p) => p.id !== preset.id);
      return { presets: rest, activePresetId: rest[0].id };
    });
  };

  return (
    <section
      aria-label="Template data"
      className="flex min-h-0 flex-col border-t border-line bg-surface lg:h-[36%]"
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
        <h2 className="text-sm font-semibold">
          Data
        </h2>
        <select
          aria-label="Data set"
          value={preset.id}
          onChange={(event) =>
            updateTemplate({ activePresetId: event.target.value })
          }
          className="min-w-0 max-w-[14rem] rounded-md border border-line bg-raised px-2 py-1 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {presets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-line bg-raised px-2 py-1">
        <ToolButton onClick={() => editor.current?.format()} title="Format (Shift+Alt+F)">
          <Wand2 className="h-3.5 w-3.5" /> Format
        </ToolButton>
        <ToolButton onClick={duplicate}>
          <Copy className="h-3.5 w-3.5" /> New data set
        </ToolButton>
        <ToolButton onClick={rename}>
          <Pencil className="h-3.5 w-3.5" /> Rename
        </ToolButton>
        <ToolButton onClick={remove} disabled={presets.length === 1}>
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </ToolButton>
      </div>
      <div className="h-56 lg:h-auto lg:min-h-0 lg:flex-1">
        <CodeEditor
          key={preset.id}
          ref={editor}
          docKey={`${template.id}/data/${preset.id}`}
          label="Template data, JSON or JSON5"
          value={preset.json}
          onChange={handleChange}
          language="json"
          error={error?.file === "data" ? error : null}
          onReady={(handle) => onReady("data", handle)}
        />
      </div>
    </section>
  );
}
