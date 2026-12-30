import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags } from "@lezer/highlight";

interface Palette {
  background: string;
  panel: string;
  text: string;
  muted: string;
  line: string;
  activeLine: string;
  selection: string;
  /** Other places with the selected text, and matching brackets. */
  match: string;
  matchBorder: string;
  tag: string;
  attribute: string;
  string: string;
  number: string;
  keyword: string;
}

// Fixed colors, because the code theme can differ from the site theme.
const light: Palette = {
  background: "#ffffff",
  panel: "#faf6f9",
  text: "#38232f",
  muted: "#7d6675",
  line: "#e2d6de",
  activeLine: "#82466c0d",
  selection: "#dcb3cf",
  match: "#82466c12",
  matchBorder: "#82466c59",
  tag: "#82466c",
  attribute: "#3a6690",
  string: "#8a4b2a",
  number: "#5b4bab",
  keyword: "#b0305c",
};

const dark: Palette = {
  background: "#251a22",
  panel: "#2e212a",
  text: "#e9dde4",
  muted: "#a58d9b",
  line: "#463440",
  activeLine: "#dba8c80f",
  selection: "#80506f",
  match: "#dba8c814",
  matchBorder: "#dba8c859",
  tag: "#dba8c8",
  attribute: "#9cc4e0",
  string: "#e6b99a",
  number: "#b9b0f0",
  keyword: "#f09bb0",
};

function createTheme(palette: Palette, isDark: boolean) {
  return [
    EditorView.theme(
      {
        "&": { color: palette.text, backgroundColor: palette.background },
        "&.cm-focused": { outline: "none" },
        ".cm-scroller": {
          fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace',
          // Ligatures would hide what is typed in tags such as <%- %>.
          fontVariantLigatures: "none",
          fontSize: "13px",
          lineHeight: "1.65",
        },
        ".cm-content": { caretColor: palette.text },
        ".cm-cursor, .cm-dropCursor": { borderLeftColor: palette.text },
        "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
          { backgroundColor: palette.selection },
        // Quieter than the selection itself, which CodeMirror's defaults are not.
        ".cm-selectionMatch, &.cm-focused .cm-matchingBracket": {
          backgroundColor: palette.match,
          boxShadow: `inset 0 0 0 1px ${palette.matchBorder}`,
          borderRadius: "3px",
        },
        "&.cm-focused .cm-nonmatchingBracket": {
          backgroundColor: "transparent",
          textDecoration: `underline wavy ${palette.keyword}`,
        },
        ".cm-searchMatch": {
          backgroundColor: "#f2b33d33",
          boxShadow: "inset 0 0 0 1px #f2b33d80",
          borderRadius: "3px",
        },
        ".cm-searchMatch-selected, .cm-searchMatch-selected span": {
          backgroundColor: "#f2b33d",
          color: "#2b1a26",
        },
        ".cm-gutters": {
          backgroundColor: palette.background,
          color: palette.muted,
          border: "none",
        },
        ".cm-activeLine": { backgroundColor: palette.activeLine },
        ".cm-activeLineGutter": {
          backgroundColor: palette.activeLine,
          color: palette.text,
        },
        ".cm-panels, .cm-tooltip": {
          backgroundColor: palette.panel,
          color: palette.text,
          borderColor: palette.line,
        },
        ".cm-panel.cm-search": {
          padding: "8px 32px 8px 10px",
          fontFamily: '"Schibsted Grotesk Variable", system-ui, sans-serif',
          fontSize: "13px",
        },
        ".cm-panel.cm-search label": { fontSize: "13px" },
        ".cm-panel.cm-search input[type=checkbox]": {
          accentColor: palette.tag,
          verticalAlign: "-2px",
        },
        ".cm-panel.cm-search [name=close]": {
          top: "6px",
          right: "10px",
          fontSize: "18px",
          color: palette.muted,
        },
        ".cm-textfield, .cm-button": {
          border: `1px solid ${palette.line}`,
          borderRadius: "6px",
          padding: "4px 10px",
          fontSize: "13px",
          color: palette.text,
          backgroundColor: palette.background,
          backgroundImage: "none",
        },
        ".cm-button:hover, .cm-button:active": {
          backgroundColor: palette.match,
          backgroundImage: "none",
        },
        ".cm-textfield:focus, .cm-button:focus-visible": {
          outline: `2px solid ${palette.tag}`,
          outlineOffset: "-1px",
        },
        ".cm-tooltip-autocomplete > ul > li[aria-selected]": {
          backgroundColor: palette.selection,
          color: palette.text,
        },
      },
      { dark: isDark }
    ),
    syntaxHighlighting(
      HighlightStyle.define([
        { tag: [tags.tagName, tags.propertyName], color: palette.tag },
        { tag: tags.attributeName, color: palette.attribute },
        { tag: [tags.string, tags.attributeValue], color: palette.string },
        { tag: [tags.number, tags.bool, tags.null, tags.color], color: palette.number },
        { tag: [tags.keyword, tags.operatorKeyword], color: palette.keyword },
        {
          tag: [tags.comment, tags.angleBracket, tags.punctuation, tags.documentMeta],
          color: palette.muted,
        },
      ])
    ),
  ];
}

export const editorThemes = {
  light: createTheme(light, false),
  dark: createTheme(dark, true),
};
