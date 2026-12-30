import { ReactNode } from "react";
import { Logo } from "./Logo";

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-marigold/20 px-1 py-0.5 font-mono text-[0.85em] text-ink">
      {children}
    </code>
  );
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand"
    >
      {children}
    </a>
  );
}

const steps = [
  {
    title: "Write the template",
    text: (
      <>
        Edit the subject, body and partials. Tags such as{" "}
        <Code>&lt;%= name %&gt;</Code> are filled in from your data.
      </>
    ),
  },
  {
    title: "Set the data",
    text: "Enter variables as JSON or JSON5. Keep several data sets to switch between cases, such as paid and unpaid.",
  },
  {
    title: "Check the result",
    text: "See the email at desktop and mobile widths and in dark mode, and read the Checks tab for problems in email clients.",
  },
  {
    title: "Send or share it",
    text: "Send a test email, copy the HTML, export a file, or share a link.",
  },
];

export function SiteFooter() {
  return (
    <footer id="about" className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-12 lg:py-16">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Logo className="h-12 w-12" />
            <h2 className="mt-5 max-w-sm text-balance text-3xl font-bold leading-tight tracking-tight">
              Write, preview and test EJS email templates
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">
              Edit the header, body and footer separately and see the finished
              email as you type, so that variables, conditions and includes are
              right before the template goes to production.
            </p>
          </div>
          <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {steps.map(({ title, text }, index) => (
              <li key={title}>
                <h3 className="font-semibold">
                  {index + 1}. {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 grid gap-10 border-t border-line pt-10 text-sm leading-relaxed text-muted md:grid-cols-3">
          <div>
            <h3 className="mb-1.5 font-semibold text-ink">Pass values to a partial</h3>
            <p>
              Include it in the body with its own variables:
              <br />
              <Code>
                &lt;%- include('./components/header', &#123; companyName: 'Name'
                &#125;) %&gt;
              </Code>
            </p>
          </div>
          <div>
            <h3 className="mb-1.5 font-semibold text-ink">Usage policy</h3>
            <p>
              You can use this site for any purpose, and we don't store any of
              your data. Copying or redistributing this application as a
              commercial or paid product is strictly prohibited.
            </p>
          </div>
          <div>
            <h3 className="mb-1.5 font-semibold text-ink">Contact</h3>
            <p>
              Write to{" "}
              <TextLink href="mailto:service@sailorlabs.in">
                service@sailorlabs.in
              </TextLink>{" "}
              or{" "}
              <TextLink href="mailto:contact@umangsailor.com">
                contact@umangsailor.com
              </TextLink>
              .
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-line pt-6 text-sm text-muted">
          <p>
            &copy; {new Date().getFullYear()} SailorLabs.in. All rights reserved.
            Version 1.0.0
          </p>
          <p>
            Built by <TextLink href="https://umangsailor.com">Umang Sailor</TextLink>{" "}
            (<TextLink href="https://github.com/TuathaDeLugh">GitHub</TextLink>) for{" "}
            <TextLink href="https://github.com/sailorlabs-in">SailorLabs.in</TextLink>
          </p>
        </div>
      </div>
    </footer>
  );
}
