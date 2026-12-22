import { execFileSync } from "node:child_process"
import { realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { atRef, growth, intended, LEDGERS, workingTree } from "./ledgers.mjs"

const TRAILER = "Ledger-Change"

const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  })

const main = () => {
  const base = process.argv[2]
  if (!base) {
    console.error("Usage: node scripts/check-ratchets.mjs <base-ref>")
    process.exit(1)
  }

  let mergeBase
  try {
    mergeBase = git("merge-base", base, "HEAD").trim()
  } catch {
    console.error(
      `No merge base between ${base} and HEAD. Fetch the full history (fetch-depth: 0).`,
    )
    process.exit(1)
  }

  const { intended: ledgerAdditions, never: errors } = growth(
    atRef(mergeBase),
    workingTree(process.cwd()),
  )

  if (ledgerAdditions.length > 0) {
    if (
      intended(
        git(
          "log",
          `--format=%(trailers:key=${TRAILER},valueonly)`,
          `${mergeBase}..HEAD`,
        ),
      )
    ) {
      console.log(
        `Accepted, a commit on the branch has "${TRAILER}: intended":\n${ledgerAdditions.map((entry) => `  ${entry}`).join("\n")}`,
      )
    } else {
      errors.push(
        ...ledgerAdditions.map((entry) => `${entry}.`),
        `The accessibility ledger, the parity drift, the hand-written examples, the hand-written components, the TypeScript 7 errors and the number of theme tokens in each tier only grow for an intended change. Fix the violation or the drift, support the construct in scripts/build-examples.mjs or scripts/build-components.mjs, reuse a token or a local token instead of adding one, or, when it is intended, add the trailer "${TRAILER}: intended" to a commit on the branch (git commit --amend --trailer "${TRAILER}: intended") and say in its message what it accepts.`,
      )
    }
  }

  if (errors.length > 0) {
    console.error(errors.join("\n"))
    process.exit(1)
  }

  console.log(
    `Checked the ${Object.keys(LEDGERS).length} ledgers in scripts/ledgers.mjs against ${base}.`,
  )
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main()
}
