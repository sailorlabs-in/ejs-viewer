import { ReactNode } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Loader2,
  Pencil,
  Settings,
  Share2,
  Trash2,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import type { SaveStatus } from "../hooks/useWorkspace";
import { Logo } from "./Logo";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { HeaderButton, MenuHeading, MenuItem, Popover, ToolButton } from "./ui";

interface HeaderProps {
  /** Shown where the template sidebar isn't. */
  templateMenu: ReactNode;
  templateName: string;
  onRename: () => void;
  status: SaveStatus;
  onShare: () => void;
  onReset: () => void;
}

const statusContent = {
  saved: (
    <>
      <Check className="h-3.5 w-3.5 text-brand" />
      <span className="hidden md:inline">Saved in this browser</span>
      <span className="sr-only md:hidden">Saved</span>
    </>
  ),
  saving: (
    <>
      <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />
      <span className="hidden md:inline">Saving…</span>
      <span className="sr-only md:hidden">Saving</span>
    </>
  ),
  failed: (
    <span className="flex items-center gap-1 font-semibold text-danger">
      <AlertTriangle className="h-3.5 w-3.5" />
      Not saved
    </span>
  ),
};

export function Header({
  templateMenu,
  templateName,
  onRename,
  status,
  onShare,
  onReset,
}: HeaderProps) {
  const { theme, setTheme, codeTheme, setCodeTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper px-3 sm:px-4">
      <div className="flex h-14 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex shrink-0 items-center gap-2.5 xl:w-[13.25rem]">
            <Logo className="h-8 w-8" />
            <h1 className="hidden whitespace-nowrap text-lg font-bold tracking-tight sm:block">
              EJS Viewer
            </h1>
          </div>
          <div className="min-w-0 xl:hidden">{templateMenu}</div>
          <div className="hidden min-w-0 items-center gap-1 xl:flex">
            <p className="truncate font-semibold" data-template-name>
              {templateName}
            </p>
            <ToolButton
              onClick={onRename}
              aria-label="Rename this template"
              title="Rename this template"
            >
              <Pencil className="h-3.5 w-3.5" />
            </ToolButton>
          </div>
          <p
            className="flex shrink-0 items-center gap-1 text-xs text-muted"
            title={
              status === "failed"
                ? "This browser's storage is full or blocked. Export your templates to keep them."
                : undefined
            }
          >
            {statusContent[status]}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="/docs"
            title="How to use EJS Viewer"
            aria-label="Docs"
            className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-ink transition-colors hover:bg-line/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
          >
            <BookOpen className="h-4 w-4 text-muted" />
            <span className="hidden sm:inline">Docs</span>
          </a>
          <HeaderButton onClick={onShare} title="Share this template" aria-label="Share this template">
            <Share2 className="h-4 w-4 text-muted" />
            <span className="hidden sm:inline">Share</span>
          </HeaderButton>
          <Popover
            label="Settings"
            align="right"
            buttonContent={<Settings className="h-4 w-4 text-muted" />}
          >
            {(close) => (
              <div className="space-y-3">
                <div>
                  <MenuHeading>Appearance</MenuHeading>
                  <ThemeSwitcher
                    label="Site"
                    systemLabel="Same as system"
                    value={theme}
                    onChange={setTheme}
                  />
                  <ThemeSwitcher
                    label="Code"
                    systemLabel="Same as site"
                    value={codeTheme}
                    onChange={setCodeTheme}
                  />
                </div>
                <div className="border-t border-line pt-2">
                  <MenuItem
                    danger
                    onClick={() => {
                      close();
                      onReset();
                    }}
                  >
                    <Trash2 className="h-4 w-4" /> Reset everything
                  </MenuItem>
                </div>
              </div>
            )}
          </Popover>
        </div>
      </div>
    </header>
  );
}
