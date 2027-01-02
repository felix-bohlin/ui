import checklistSource from "../../docs/releases/6.0.0-checklist.md?raw"
import checksSource from "../../docs/releases/6.0.0.md?raw"

export const releaseLists = {
  checklist: {
    description: "The polish and launch work before the release.",
    file: "docs/releases/6.0.0-checklist.md",
    href: "/dev/checklist/",
    replies: ["Do it", "Start working on this", "After the release", "Skip"],
    source: checklistSource,
    storageKey: "opui-checklist",
    title: "Checklist",
  },
  checks: {
    description: "Browser, device and screen reader checks before the release.",
    file: "docs/releases/6.0.0.md",
    href: "/dev/checks/",
    replies: ["Fix it", "Explain further", "Check it for me", "Skip"],
    source: checksSource,
    storageKey: "opui-checks",
    title: "Checks",
  },
}
