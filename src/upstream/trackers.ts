import { bugzillaForm, chromiumForm, GITHUB_FORMS } from "./forms"
import type { Form } from "./forms"
import type { Tracker } from "./types"

type Site = {
  browser?: string
  form?: Form
  hosts: string[]
  label: string
  search: (term: string) => { query: Record<string, string>; url: string }
}

export const siteOf = (tracker: Tracker): Site => {
  switch (tracker.kind) {
    case "bugzilla":
      return {
        browser: "Firefox",
        form: bugzillaForm("https://bugzilla.mozilla.org/enter_bug.cgi", {
          bug_type: "defect",
          component: tracker.component,
          product: "Core",
        }),
        hosts: ["bugzilla.mozilla.org"],
        label: `Bugzilla, Core :: ${tracker.component}`,
        search: (term) => ({
          query: { quicksearch: term },
          url: "https://bugzilla.mozilla.org/buglist.cgi",
        }),
      }
    case "chromium":
      return {
        browser: "Chrome",
        form: chromiumForm(tracker.component),
        hosts: ["issues.chromium.org", "crbug.com"],
        label: `issues.chromium.org, ${tracker.component}`,
        search: (term) => ({
          query: { q: term },
          url: "https://issues.chromium.org/issues",
        }),
      }
    case "github":
      return {
        form: GITHUB_FORMS[tracker.repo],
        hosts: ["github.com"],
        label: `github.com/${tracker.repo}`,
        search: (term) => ({
          query: { q: `is:issue ${term}` },
          url: `https://github.com/${tracker.repo}/issues`,
        }),
      }
    case "webkit":
      return {
        browser: "Safari",
        form: bugzillaForm("https://bugs.webkit.org/enter_bug.cgi", {
          component: tracker.component,
          product: "WebKit",
        }),
        hosts: ["bugs.webkit.org"],
        label: `bugs.webkit.org, WebKit :: ${tracker.component}`,
        search: (term) => ({
          query: { quicksearch: term },
          url: "https://bugs.webkit.org/buglist.cgi",
        }),
      }
  }
}
