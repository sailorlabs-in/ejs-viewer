import { ReactNode, useRef } from "react";
import {
  ChevronDown,
  Copy,
  Download,
  FileText,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { StarterId, starterList } from "../lib/starters";
import type { Template } from "../lib/workspace";
import { MenuHeading, MenuItem, Popover, ToolButton } from "./ui";

export interface TemplateActions {
  templates: Template[];
  active: Template;
  onSelect: (id: string) => void;
  onCreate: (starter: StarterId) => void;
  onRename: (template: Template) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onImport: (files: File[]) => void;
  onExport: (all: boolean) => void;
}

/** `children` gets a function that opens the file picker. */
function ImportInput({
  onImport,
  children,
}: {
  onImport: (files: File[]) => void;
  children: (pickFiles: () => void) => ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept=".ejs,.html,.htm,.json"
        onChange={(event) => {
          onImport([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      {children(() => input.current?.click())}
    </>
  );
}

function TemplateList({
  templates,
  active,
  onSelect,
  onCreate,
  onRename,
  onDuplicate,
  onDelete,
  onExport,
  pickFiles,
  onAction,
}: Omit<TemplateActions, "onImport"> & {
  pickFiles: () => void;
  /** Runs before every action, for example to close a menu. */
  onAction?: () => void;
}) {
  const run = (action: () => void) => () => {
    onAction?.();
    action();
  };

  return (
    <div className="space-y-5">
      <div>
        <MenuHeading>Your templates</MenuHeading>
        <ul>
          {templates.map((template) => {
            const isActive = template.id === active.id;
            return (
              <li
                key={template.id}
                className={`flex items-center rounded-lg ${
                  isActive ? "bg-brand/10" : ""
                }`}
              >
                <MenuItem
                  className="min-w-0 flex-1"
                  onClick={run(() => onSelect(template.id))}
                  aria-current={isActive}
                  title={template.name}
                >
                  <FileText
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-brand" : "text-muted"
                    }`}
                  />
                  <span className={`truncate ${isActive ? "font-semibold" : ""}`}>
                    {template.name}
                  </span>
                </MenuItem>
                <ToolButton
                  className="mr-1 shrink-0"
                  onClick={run(() => onRename(template))}
                  aria-label={`Rename ${template.name}`}
                  title="Rename"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </ToolButton>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <MenuHeading>New from</MenuHeading>
        {starterList.map(({ id, name }) => (
          <MenuItem key={id} onClick={run(() => onCreate(id))}>
            <Plus className="h-4 w-4 text-muted" /> {name}
          </MenuItem>
        ))}
        <MenuItem onClick={run(pickFiles)}>
          <Upload className="h-4 w-4 text-muted" /> File (.ejs, .html, .json)
        </MenuItem>
      </div>
      <div>
        <MenuHeading>This template</MenuHeading>
        <MenuItem onClick={run(onDuplicate)}>
          <Copy className="h-4 w-4 text-muted" /> Duplicate
        </MenuItem>
        <MenuItem onClick={run(() => onExport(false))}>
          <Download className="h-4 w-4 text-muted" /> Export
        </MenuItem>
        <MenuItem onClick={run(() => onExport(true))}>
          <Download className="h-4 w-4 text-muted" /> Export all templates
        </MenuItem>
        <MenuItem danger onClick={run(onDelete)}>
          <Trash2 className="h-4 w-4" /> Delete
        </MenuItem>
      </div>
    </div>
  );
}

/** The template list for wide screens. */
export function TemplateSidebar({ onImport, ...actions }: TemplateActions) {
  return (
    <ImportInput onImport={onImport}>
      {(pickFiles) => (
        <nav
          aria-label="Templates"
          className="hidden min-h-0 flex-col border-r border-line xl:flex"
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
            <TemplateList {...actions} pickFiles={pickFiles} />
          </div>
          <a
            href="/docs#credits"
            className="border-t border-line px-5 py-3 text-sm text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
          >
            &copy; {new Date().getFullYear()} SailorLabs.in
          </a>
        </nav>
      )}
    </ImportInput>
  );
}

/** The same list in a menu, for screens without room for the sidebar. */
export function TemplateMenu({ onImport, ...actions }: TemplateActions) {
  return (
    <ImportInput onImport={onImport}>
      {(pickFiles) => (
        <Popover
          label={`Templates. Current: ${actions.active.name}`}
          buttonClassName="w-full max-w-[14rem]"
          buttonContent={
            <>
              <span className="truncate">{actions.active.name}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted" />
            </>
          }
        >
          {(close) => (
            <TemplateList {...actions} pickFiles={pickFiles} onAction={close} />
          )}
        </Popover>
      )}
    </ImportInput>
  );
}
