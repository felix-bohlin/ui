import { deflateSync, gzipSync } from "node:zlib"
import type { Tracker } from "./types"

export type Parts = {
  actual?: string
  context: string
  description: string
  expected?: string
  fix?: string
  link?: string
  report: string
  seenIn: string
  steps?: string
  testCase?: string
  title: string
}

type Field = {
  id?: string
  label: string
  required?: boolean
  value: (parts: Parts) => string | undefined
}

type CaseFile = { code: string; name: string }

export type Form = {
  asksForReproduction?: boolean
  fields: Field[]
  name: string
  playground?: (files: CaseFile[], title: string) => string
  query?: Record<string, string>
  url: string
}

const join = (...texts: (string | false | undefined)[]) =>
  texts.filter(Boolean).join("\n\n") || undefined

const line = (label: string, text: string | undefined) =>
  text && `**${label}:** ${text}`

const section = (label: string, text: string | undefined) =>
  text && `**${label}**\n\n${text}`

const title: Field = {
  id: "title",
  label: "Title",
  required: true,
  value: (parts) => parts.title,
}

const blank = (repo: string): Form => ({
  fields: [
    title,
    {
      id: "body",
      label: "Description",
      required: true,
      value: (parts) => parts.report,
    },
  ],
  name: "New issue",
  url: `https://github.com/${repo}/issues/new`,
})

const astroCompiler = (repo: string, name: string): Form => ({
  asksForReproduction: true,
  fields: [
    title,
    {
      label: `What version of \`${name}\` are you using?`,
      required: true,
      value: (parts) => parts.seenIn,
    },
    {
      label: "What package manager are you using?",
      required: true,
      value: () => "npm",
    },
    {
      label: "What operating system are you using?",
      required: true,
      value: () => "Linux (the compiler's output doesn't depend on it)",
    },
    {
      label: "Describe the Bug",
      required: true,
      value: (parts) =>
        join(
          parts.context,
          parts.description,
          parts.testCase,
          section("Steps to reproduce", parts.steps),
          line("Expected result", parts.expected),
          line("Actual result", parts.actual),
          line("Suggested fix", parts.fix),
        ),
    },
    {
      label: "Link to Minimal Reproducible Example",
      required: true,
      value: (parts) => parts.link,
    },
  ],
  name: "Bug Report form",
  query: { template: "---01-bug-report.yml" },
  url: `https://github.com/${repo}/issues/new`,
})

const FORMS: Record<string, Form> = {
  "DefinitelyTyped/DefinitelyTyped": {
    fields: [
      title,
      {
        id: "body",
        label: "Body",
        required: true,
        value: (parts) => parts.report,
      },
    ],
    name: "Discussion in Issues with a @types package",
    query: { category: "issues-with-a-types-package" },
    url: "https://github.com/DefinitelyTyped/DefinitelyTyped/discussions/new",
  },
  "facebook/react": {
    asksForReproduction: true,
    fields: [
      { ...title, value: (parts) => `Bug: ${parts.title}` },
      {
        id: "body",
        label: "Description",
        required: true,
        value: (parts) =>
          join(
            parts.context,
            parts.description,
            `React version: ${parts.seenIn}`,
            `## Steps To Reproduce\n\n${parts.steps}`,
            `Link to code example: ${parts.link}`,
            parts.testCase,
            `## The current behavior\n\n${parts.actual}`,
            `## The expected behavior\n\n${parts.expected}`,
            line("Suggested fix", parts.fix),
          ),
      },
    ],
    name: "Bug Report template",
    query: { template: "bug_report.md" },
    url: "https://github.com/facebook/react/issues/new",
  },
  "inikulin/parse5": blank("inikulin/parse5"),
  "mozilla/nunjucks": blank("mozilla/nunjucks"),
  "parcel-bundler/lightningcss": blank("parcel-bundler/lightningcss"),
  "sveltejs/svelte": {
    asksForReproduction: true,
    fields: [
      title,
      {
        id: "bug-description",
        label: "Describe the bug",
        required: true,
        value: (parts) =>
          join(
            parts.context,
            parts.description,
            line("Expected result", parts.expected),
            line("Actual result", parts.actual),
            line("Suggested fix", parts.fix),
          ),
      },
      {
        id: "reproduction",
        label: "Reproduction",
        required: true,
        value: (parts) => join(parts.link, parts.steps),
      },
      {
        id: "system-info",
        label: "System Info",
        required: true,
        value: (parts) => parts.seenIn,
      },
      {
        id: "severity",
        label: "Severity",
        required: true,
        value: () => "annoyance",
      },
    ],
    name: "Bug report form",
    playground: (files, name) =>
      `https://svelte.dev/playground/hello-world#${gzipSync(
        JSON.stringify({
          files: files.map(({ code, name: file }) => ({
            basename: file,
            contents: code,
            name: file,
            text: true,
            type: "file",
          })),
          name,
        }),
      ).toString("base64url")}`,
    query: { template: "bug_report.yml" },
    url: "https://github.com/sveltejs/svelte/issues/new",
  },
  "vuejs/core": {
    asksForReproduction: true,
    fields: [
      title,
      {
        id: "version",
        label: "Vue version",
        required: true,
        value: (parts) => parts.seenIn,
      },
      {
        id: "reproduction-link",
        label: "Link to minimal reproduction",
        required: true,
        value: (parts) => parts.link,
      },
      {
        id: "steps-to-reproduce",
        label: "Steps to reproduce",
        required: true,
        value: (parts) => parts.steps,
      },
      {
        id: "expected",
        label: "What is expected?",
        required: true,
        value: (parts) => parts.expected,
      },
      {
        id: "actually-happening",
        label: "What is actually happening?",
        required: true,
        value: (parts) => parts.actual,
      },
      {
        id: "additional-comments",
        label: "Any additional comments?",
        value: (parts) =>
          join(
            parts.context,
            parts.description,
            line("Suggested fix", parts.fix),
          ),
      },
    ],
    name: "Bug report form",
    playground: (files) =>
      `https://play.vuejs.org/#${deflateSync(
        JSON.stringify(
          Object.fromEntries(files.map(({ code, name }) => [name, code])),
        ),
        { level: 9 },
      ).toString("base64")}`,
    query: { template: "bug_report.yml" },
    url: "https://github.com/vuejs/core/issues/new",
  },
  "withastro/astro": {
    asksForReproduction: true,
    fields: [
      title,
      {
        id: "astro-info",
        label: "Astro Info",
        required: true,
        value: (parts) => parts.seenIn,
      },
      {
        id: "bug-description",
        label: "Describe the Bug",
        required: true,
        value: (parts) =>
          join(
            parts.description,
            parts.testCase,
            section("Steps to reproduce", parts.steps),
            line("Actual result", parts.actual),
            line("Suggested fix", parts.fix),
          ),
      },
      {
        id: "bug-expectation",
        label: "What's the expected result?",
        required: true,
        value: (parts) => parts.expected,
      },
      {
        id: "real-world-context",
        label: "How did you encounter this?",
        required: true,
        value: (parts) => parts.context,
      },
      {
        id: "bug-reproduction",
        label: "Link to Minimal Reproducible Example",
        required: true,
        value: (parts) => parts.link,
      },
    ],
    name: "Bug Report form",
    query: { template: "---01-bug-report.yml" },
    url: "https://github.com/withastro/astro/issues/new",
  },
  "withastro/compiler": astroCompiler(
    "withastro/compiler",
    "@astrojs/compiler",
  ),
  "withastro/compiler-rs": astroCompiler(
    "withastro/compiler-rs",
    "@astrojs/compiler-rs",
  ),
}

const bugzilla: Field[] = [
  {
    id: "short_desc",
    label: "Summary",
    required: true,
    value: (parts) => parts.title,
  },
  {
    id: "comment",
    label: "Description",
    required: true,
    value: (parts) => parts.report,
  },
]

export const formOf = (tracker: Tracker): Form | undefined =>
  tracker.kind === "github"
    ? FORMS[tracker.repo]
    : tracker.kind === "chromium"
      ? {
          fields: [
            {
              label: "Component",
              required: true,
              value: () => tracker.component,
            },
            { ...title, id: undefined },
            {
              label: "Description",
              required: true,
              value: (parts) => parts.report,
            },
          ],
          name: "New issue",
          url: "https://issues.chromium.org/issues/new",
        }
      : {
          fields: bugzilla,
          name: "New bug",
          query:
            tracker.kind === "bugzilla"
              ? {
                  bug_type: "defect",
                  component: tracker.component,
                  product: "Core",
                }
              : { component: tracker.component, product: "WebKit" },
          url:
            tracker.kind === "bugzilla"
              ? "https://bugzilla.mozilla.org/enter_bug.cgi"
              : "https://bugs.webkit.org/enter_bug.cgi",
        }

export const commentForm = (url: string): Form => ({
  fields: [
    {
      label: "Comment",
      required: true,
      value: (parts) => parts.report,
    },
  ],
  name: "Comment",
  url,
})
