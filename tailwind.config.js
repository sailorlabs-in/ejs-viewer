const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      // Values for light and dark are in src/index.css.
      colors: {
        paper: token("paper"),
        surface: token("surface"),
        raised: token("raised"),
        line: token("line"),
        ink: token("ink"),
        muted: token("muted"),
        brand: { DEFAULT: token("brand"), ink: token("brand-ink") },
        danger: { DEFAULT: token("danger"), ink: token("danger-ink") },
        // The dark area that holds the rendered email.
        stage: {
          DEFAULT: token("stage"),
          raised: token("stage-raised"),
          line: token("stage-line"),
          ink: token("stage-ink"),
          muted: token("stage-muted"),
        },
        marigold: "#f2b33d",
      },
      fontFamily: {
        sans: ['"Schibsted Grotesk Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
