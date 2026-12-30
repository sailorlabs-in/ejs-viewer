import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/schibsted-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./index.css";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import { DialogProvider } from "./context/DialogContext.tsx";

// Separate downloads, so that the docs load without the editor.
const isDocs = /^\/docs\/?$/.test(window.location.pathname);
const page = isDocs ? import("./Docs.tsx") : import("./App.tsx");

page.then(({ default: Page }) =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ThemeProvider>
        <DialogProvider>
          <Page />
        </DialogProvider>
      </ThemeProvider>
    </StrictMode>
  )
);

if ('serviceWorker' in navigator) {
  const isIframe = window.self !== window.top;
  const isLovablePreview = window.location.hostname.includes('lovable');

  if (isIframe || isLovablePreview) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister());
    });
  }
}
