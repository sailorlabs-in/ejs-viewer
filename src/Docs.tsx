import { ReactNode, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Logo } from "./components/Logo";

const TITLE = "How to use EJS Viewer: guide, credits and usage policy";
const DESCRIPTION =
  "Learn how to write, preview, check and send EJS email templates with EJS Viewer: tags, partials, data sets, share links, privacy and credits.";
const DOCS_URL = "https://ejsviewer.sailorlabs.in/docs";

/** index.html describes the editor, so replace what differs on this page. */
function useDocumentMeta() {
  useEffect(() => {
    document.title = TITLE;
    const set = (selector: string, attribute: string, value: string) =>
      document.querySelector(selector)?.setAttribute(attribute, value);
    set('link[rel="canonical"]', "href", DOCS_URL);
    set('meta[name="title"]', "content", TITLE);
    set('meta[name="description"]', "content", DESCRIPTION);
  }, []);
}

/** Marks EJS tags in the same way as the editor. */
function highlightTags(code: string) {
  return code.split(/(<%[\s\S]*?%>)/g).map((part, index) =>
    part.startsWith("<%") ? (
      <span key={index} className="rounded-sm bg-marigold/25">
        {part}
      </span>
    ) : (
      part
    )
  );
}

function Code({ children }: { children: string }) {
  return (
    <code className="whitespace-nowrap rounded bg-line/50 px-1.5 py-0.5 font-mono text-[0.85em] text-ink [font-variant-ligatures:none]">
      {highlightTags(children)}
    </code>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre
      // Scrollable areas need to be reachable with the keyboard.
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-line bg-surface p-4 font-mono text-[13px] leading-relaxed text-ink [font-variant-ligatures:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <code>{highlightTags(children)}</code>
    </pre>
  );
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className="rounded-sm font-medium text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      {children}
    </a>
  );
}

function Term({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-ink">{children}</strong>;
}

function Table({ head, rows }: { head: string[]; rows: [ReactNode, ReactNode][] }) {
  return (
    <table className="w-full border-collapse text-left text-[15px]">
      <thead>
        <tr className="border-b border-line">
          {head.map((title) => (
            <th key={title} className="py-2 pr-6 font-semibold text-ink">
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([first, second], index) => (
          <tr key={index} className="border-b border-line align-top">
            <td className="py-2.5 pr-6 text-ink">{first}</td>
            <td className="py-2.5">{second}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const list = "list-disc space-y-2 pl-5 marker:text-brand";

const sections: { id: string; title: string; content: ReactNode }[] = [
  {
    id: "quick-start",
    title: "Quick start",
    content: (
      <>
        <ol className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-brand">
          <li>
            Under <Term>New from</Term>, choose a starter such as Welcome or
            Invoice and give it a name.
          </li>
          <li>
            Edit the subject and the body. The preview updates as you type.
          </li>
          <li>
            Under <Term>Data</Term>, change the values that fill the tags.
          </li>
          <li>
            Open the <Term>Checks</Term> tab to find problems in email clients.
          </li>
          <li>
            Send yourself a test, then copy or download the HTML, or export the
            template.
          </li>
        </ol>
        <p>
          On a large screen the templates are in the sidebar. On a smaller one,
          open them from the template's name at the top.
        </p>
      </>
    ),
  },
  {
    id: "templates",
    title: "Templates",
    content: (
      <>
        <p>
          A template holds a subject, a body, its partials and its data. You can
          keep as many as you like.
        </p>
        <ul className={list}>
          <li>
            <Term>Name and rename.</Term> You choose the name when you create a
            template. Use the pencil next to any template to change it later.
          </li>
          <li>
            <Term>Import.</Term> Choose File to open <Code>.ejs</Code> or{" "}
            <Code>.html</Code> files, or a <Code>.json</Code> file exported from
            here. An imported <Code>.ejs</Code> or <Code>.html</Code> file gets a
            copy of the open template's partials, so that its includes work.
          </li>
          <li>
            <Term>Export.</Term> Saves the template, or all of them, with their
            partials and data in one <Code>.json</Code> file.
          </li>
          <li>
            <Term>Saving.</Term> Changes are saved automatically in this browser,
            on this device. Clearing the browser's site data deletes them, so
            export the ones you want to keep.
          </li>
          <li>
            <Term>Reset everything.</Term> In the settings. It deletes all
            templates, the saved recipient and your settings.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "tags",
    title: "EJS tags",
    content: (
      <>
        <p>
          Tags work in the body, the partials and the subject. The editor
          highlights them, and suggests your variables while you type inside one.
        </p>
        <Table
          head={["Tag", "What it does"]}
          rows={[
            [<Code>{"<%= name %>"}</Code>, "Inserts a value as text. HTML in it is escaped, so use this one for your data."],
            [<Code>{"<%- html %>"}</Code>, "Inserts a value as HTML, without escaping. Use it for includes and HTML that you trust."],
            [<Code>{"<% code %>"}</Code>, "Runs JavaScript without inserting anything, for conditions and loops."],
            [<Code>{"<%# note %>"}</Code>, "A comment. It isn't part of the email."],
          ]}
        />
        <p>Show something only when a condition is true:</p>
        <CodeBlock>{`<% if (paid) { %>
  <p>Thanks for your payment.</p>
<% } else { %>
  <p>Your invoice is due on <%= dueDate %>.</p>
<% } %>`}</CodeBlock>
        <p>Repeat something for every item in a list:</p>
        <CodeBlock>{`<% items.forEach((item) => { %>
  <p><%= item.quantity %> × <%= item.description %></p>
<% }) %>`}</CodeBlock>
        <p>
          A variable that isn't in the data is an error. For an optional one, read
          it from <Code>locals</Code> and give a fallback:
        </p>
        <CodeBlock>{`<p>Hi <%= locals.nickname ?? "there" %>,</p>`}</CodeBlock>
      </>
    ),
  },
  {
    id: "partials",
    title: "Partials",
    content: (
      <>
        <p>
          A partial is a piece that you include in the body, such as the header,
          the footer or a button. Each has its own tab in the editor. Choose{" "}
          <Term>Partial</Term> to add one, then <Term>Insert in body</Term> to
          include it.
        </p>
        <CodeBlock>{`<%- include('./components/footer') %>`}</CodeBlock>
        <p>
          A partial can use all of the template's data. You can also pass it values
          of its own:
        </p>
        <CodeBlock>{`<%- include('./components/header', { title: 'Your invoice' }) %>`}</CodeBlock>
        <p>
          Names start with a letter and contain only letters, numbers,{" "}
          <Code>-</Code> and <Code>_</Code>. When you rename a partial, its includes
          are updated too.
        </p>
      </>
    ),
  },
  {
    id: "data",
    title: "Data and data sets",
    content: (
      <>
        <p>
          The data is one JSON object. JSON5 also works, so you can add comments,
          leave out quotes around names and keep trailing commas.
        </p>
        <CodeBlock>{`{
  // Used in the greeting
  name: "Asha",
  paid: false,
  items: [
    { description: "Pro plan", quantity: 1, price: 49 },
  ],
}`}</CodeBlock>
        <p>
          Use <Term>New data set</Term> to keep several versions of the data, for
          example a paid and an unpaid invoice, and switch between them with the
          menu above the data.
        </p>
      </>
    ),
  },
  {
    id: "preview",
    title: "Preview and errors",
    content: (
      <ul className={list}>
        <li>
          <Term>Desktop and mobile.</Term> The mobile preview is up to 375 pixels
          wide, so the email's own mobile styles apply.
        </li>
        <li>
          <Term>Dark mode.</Term> The moon button uses the email's own dark styles.
          If it has none, the preview approximates how some clients recolour emails.
        </li>
        <li>
          <Term>HTML.</Term> The finished email, to copy or download.
        </li>
        <li>
          <Term>Inline CSS.</Term> Copies the rules in <Code>{"<style>"}</Code> tags
          into <Code>style</Code> attributes, for clients that ignore those tags. It
          applies to the preview, the HTML and test emails.
        </li>
        <li>
          <Term>Errors.</Term> You see the file, the line and the reason, along with
          the last version that worked. If a variable is missing, one click adds it
          to the data.
        </li>
      </ul>
    ),
  },
  {
    id: "checks",
    title: "Checks",
    content: (
      <>
        <p>The Checks tab looks for common reasons an email breaks in an inbox:</p>
        <ul className={list}>
          <li>it's close to or over 102 KB, where Gmail cuts emails off</li>
          <li>the subject is empty, or longer than 60 characters</li>
          <li>scripts and external stylesheets, which email clients don't load</li>
          <li>images without alt text</li>
          <li>
            links and images without a full <Code>https://</Code> address, and links
            that go nowhere
          </li>
          <li>
            styles in a <Code>{"<style>"}</Code> tag, and layouts that Outlook on
            Windows ignores
          </li>
          <li>a missing doctype or missing dark mode styles</li>
        </ul>
        <p>
          The checks don't replace a real test. Send one to the clients that matter
          to you.
        </p>
      </>
    ),
  },
  {
    id: "send",
    title: "Send a test email",
    content: (
      <>
        <p>
          Enter one address below the preview and choose <Term>Send</Term>. The email
          uses the current subject and HTML, so fix any template error first.
        </p>
        <p>
          To prevent abuse, the number of test emails is limited for each visitor and
          each day. If you reach the limit, try again later. A subject can have up to
          200 characters.
        </p>
      </>
    ),
  },
  {
    id: "share",
    title: "Share a template",
    content: (
      <p>
        <Term>Share</Term> copies a link that contains the template, its partials and
        the selected data set. Whoever opens it gets their own copy, so later changes
        aren't shared. Check that the data contains nothing private first. Some apps
        cut off long links; for a large template, export a file instead.
      </p>
    ),
  },
  {
    id: "shortcuts",
    title: "Keyboard shortcuts",
    content: (
      <>
        <Table
          head={["Keys", "Action"]}
          rows={[
            [<Code>Ctrl + S</Code>, "Save now"],
            [<Code>Shift + Alt + F</Code>, "Format the code"],
            [<Code>Ctrl + F</Code>, "Find and replace in the editor"],
            [<Code>Ctrl + Space</Code>, "Suggest variables and partials inside a tag"],
          ]}
        />
        <p>On a Mac, use Command instead of Ctrl to save and to find.</p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    content: (
      <>
        <p>
          Your templates and data stay in your browser. We don't store them. Templates
          run in an isolated sandbox that can't read your other templates.
        </p>
        <ul className={list}>
          <li>
            <Term>Test emails</Term> are the exception. The HTML, the subject and the
            recipient's address go through our server and an email provider to be
            delivered.
          </li>
          <li>
            <Term>Share links</Term> keep the template in the part of the address after{" "}
            <Code>#</Code>, which browsers don't send to the server.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "credits",
    title: "Ownership and credits",
    content: (
      <>
        <dl className="divide-y divide-line border-y border-line">
          {(
            [
              [
                "Owner",
                <>
                  <Term>SailorLabs.in</Term> owns and maintains EJS Viewer.{" "}
                  <TextLink href="https://github.com/sailorlabs-in">
                    SailorLabs on GitHub
                  </TextLink>
                </>,
              ],
              [
                "Developer",
                <>
                  Designed and built by <Term>Umang Sailor</Term>.{" "}
                  <TextLink href="https://umangsailor.com">umangsailor.com</TextLink>{" "}
                  and{" "}
                  <TextLink href="https://github.com/TuathaDeLugh">GitHub</TextLink>
                </>,
              ],
              [
                "Contact",
                <>
                  <TextLink href="mailto:service@sailorlabs.in">
                    service@sailorlabs.in
                  </TextLink>{" "}
                  or{" "}
                  <TextLink href="mailto:contact@umangsailor.com">
                    contact@umangsailor.com
                  </TextLink>
                </>,
              ],
              [
                "Usage policy",
                "You can use this site for any purpose. Copying or redistributing this application as a commercial or paid product is strictly prohibited.",
              ],
              [
                "Copyright",
                `© ${new Date().getFullYear()} SailorLabs.in. All rights reserved. Version 1.0.0`,
              ],
            ] as [string, ReactNode][]
          ).map(([term, detail]) => (
            <div key={term} className="gap-6 py-3.5 sm:flex">
              <dt className="w-32 shrink-0 font-semibold text-ink">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
        <h3 className="pt-4 text-lg font-semibold text-ink">Open-source software</h3>
        <p>
          EJS Viewer is built with the work of others. Each project belongs to its
          authors and is used under its own license.
        </p>
        <Table
          head={["Project", "License"]}
          rows={(
            [
              ["EJS", "https://ejs.co", "Apache 2.0"],
              ["CodeMirror", "https://codemirror.net", "MIT"],
              ["React", "https://react.dev", "MIT"],
              ["Tailwind CSS", "https://tailwindcss.com", "MIT"],
              ["Juice", "https://github.com/Automattic/juice", "MIT"],
              ["JS Beautifier", "https://github.com/beautifier/js-beautify", "MIT"],
              ["JSON5", "https://json5.org", "MIT"],
              ["lz-string", "https://github.com/pieroxy/lz-string", "MIT"],
              ["React Hot Toast", "https://react-hot-toast.com", "MIT"],
              ["Lucide icons", "https://lucide.dev", "ISC"],
              ["Schibsted Grotesk", "https://github.com/schibsted/schibsted-grotesk", "SIL Open Font License 1.1"],
              ["JetBrains Mono", "https://github.com/JetBrains/JetBrainsMono", "SIL Open Font License 1.1"],
            ] as const
          ).map(([name, url, license]) => [
            <TextLink href={url}>{name}</TextLink>,
            license,
          ])}
        />
      </>
    ),
  },
];

function Contents() {
  return (
    <ul>
      {sections.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            className="block rounded-lg px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-line/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Docs() {
  useDocumentMeta();

  useEffect(() => {
    // The browser looked for the section before this page was rendered.
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-3 sm:px-4">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3">
          <a
            href="/"
            className="flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Logo className="h-8 w-8" />
            EJS Viewer
          </a>
          <a
            href="/"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-3.5 text-sm font-semibold text-brand-ink transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            <ArrowLeft className="h-4 w-4" /> Back to the editor
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-16">
        <nav
          aria-label="On this page"
          className="sticky top-14 -ml-2 hidden max-h-[calc(100dvh-3.5rem)] self-start overflow-y-auto py-12 lg:block"
        >
          <Contents />
        </nav>
        <main className="max-w-[42rem] pb-24 pt-10 lg:pt-12">
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight">
            How to use EJS Viewer
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Write an email template with EJS, fill it with sample data, and see the
            finished email before it goes to production.
          </p>
          <details className="mt-6 rounded-lg border border-line bg-surface px-3 py-2 lg:hidden">
            <summary className="cursor-pointer px-2 py-1 text-sm font-semibold">
              On this page
            </summary>
            <nav aria-label="On this page" className="pt-1">
              <Contents />
            </nav>
          </details>
          {sections.map(({ id, title, content }) => (
            <section key={id} id={id} className="scroll-mt-14 pt-12">
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              <div className="mt-4 space-y-4 leading-relaxed text-muted">{content}</div>
            </section>
          ))}
        </main>
      </div>
    </>
  );
}
