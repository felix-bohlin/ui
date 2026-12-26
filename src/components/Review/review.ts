import { copyText, readStored, writeStored } from "../../utils/storage"

export const plural = (count: number, word: string) =>
  `${count} ${count === 1 ? word : `${word.replace(/y$/, "ie")}s`}`

const progressMaps = (onCell: (key: string) => void) => {
  const maps = [
    ...document.querySelectorAll<HTMLElement>("[data-progress-map]"),
  ]
  const cells = new Map<string, HTMLElement[]>()
  for (const map of maps) {
    for (const cell of map.querySelectorAll<HTMLElement>("[data-map-key]")) {
      const key = cell.dataset.mapKey!
      cells.set(key, [...(cells.get(key) ?? []), cell])
    }
    map.addEventListener("click", (event) => {
      const key = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-map-key]",
      )?.dataset.mapKey
      if (!key) return
      event.preventDefault()
      onCell(key)
    })
  }

  const links = [
    ...document.querySelectorAll<HTMLElement>("[data-map-section]"),
  ]
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        for (const link of links) {
          if (link.dataset.mapSection === entry.target.id)
            link.setAttribute("aria-current", "location")
          else link.removeAttribute("aria-current")
        }
      }
    },
    { rootMargin: "-20% 0px -70% 0px" },
  )
  for (const id of new Set(links.map((link) => link.dataset.mapSection!))) {
    const section = document.getElementById(id)
    if (section) observer.observe(section)
  }

  const update = (
    entries: { changed: boolean; key: string; stage: string }[],
  ) => {
    for (const { changed, key, stage } of entries) {
      for (const cell of cells.get(key) ?? []) {
        if (cell.dataset.stage !== stage) {
          cell.toggleAttribute("data-pop", true)
          cell.addEventListener(
            "animationend",
            () => cell.removeAttribute("data-pop"),
            { once: true },
          )
        }
        cell.dataset.stage = stage
        cell.toggleAttribute("data-changed", changed)
      }
    }

    for (const map of maps) {
      const complete = new Set(map.dataset.progressComplete!.split(" "))
      const label = map.dataset.progressLabel!
      const doneIn = (parent: Element) => {
        const own = [...parent.querySelectorAll<HTMLElement>("[data-map-key]")]
        return {
          done: own.filter((cell) => complete.has(cell.dataset.stage!)).length,
          total: own.length,
        }
      }
      const { done, total } = doneIn(map)
      const ratio = total ? done / total : 0
      map.style.setProperty("--ratio", String(ratio))
      map.querySelector("[data-map-percent]")!.textContent =
        `${Math.round(ratio * 100)}%`
      map.querySelector("[data-map-done]")!.textContent = String(done)
      for (const link of map.querySelectorAll<HTMLElement>(
        "[data-map-section]",
      )) {
        const section = doneIn(link)
        link.toggleAttribute(
          "data-map-complete",
          section.done === section.total,
        )
        link.querySelector("[data-map-count]")!.textContent =
          `${section.done}/${section.total}`
        link.querySelector("[data-map-count-text]")!.textContent =
          `, ${section.done} of ${section.total} ${label}`
      }
    }
  }

  return { update }
}

const disclosure = (item: HTMLElement, onChange: () => void) => {
  const toggle = item.querySelector<HTMLButtonElement>(".review-toggle")!
  const body = item.querySelector<HTMLElement>(".review-body")!
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true"
  const setOpen = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open))
    item.toggleAttribute("data-open", open)
    if (open) body.removeAttribute("hidden")
    else body.setAttribute("hidden", "until-found")
    onChange()
  }
  toggle.addEventListener("click", () => setOpen(!isOpen()))
  body.addEventListener("beforematch", () => setOpen(true))
  return { isOpen, setOpen, toggle }
}

const copyOrSelect = async (text: string, fallback: HTMLDialogElement) => {
  const copied = await copyText(text)
  if (!copied) {
    const field = fallback.querySelector("textarea")!
    field.value = text
    fallback.showModal()
    field.focus()
    field.setSelectionRange(0, text.length)
  }
  return copied
}

const statusLines = (elements: HTMLElement[], active: () => number) => {
  let timer = 0
  const clear = () => {
    clearTimeout(timer)
    for (const element of elements) element.textContent = ""
  }
  const set = (message: string) => {
    clear()
    elements[active()].textContent = message
    timer = window.setTimeout(clear, 6000)
  }
  return { clear, set }
}

const highlightMatches = (parts: Element[], query: string) => {
  if (!("highlights" in CSS)) return
  if (!query) {
    CSS.highlights.delete("review-match")
    return
  }
  const ranges: Range[] = []
  for (const part of parts) {
    const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent!.toLowerCase()
      for (
        let index = text.indexOf(query);
        index >= 0;
        index = text.indexOf(query, index + query.length)
      ) {
        const range = new Range()
        range.setStart(node, index)
        range.setEnd(node, index + query.length)
        ranges.push(range)
      }
    }
  }
  CSS.highlights.set("review-match", new Highlight(...ranges))
}

const isTyping = (target: HTMLElement) =>
  Boolean(
    target.closest(
      "input:not([type=checkbox], [type=radio]), textarea, select",
    ),
  )

const shortcutsOff = (event: KeyboardEvent) =>
  event.metaKey ||
  event.ctrlKey ||
  event.altKey ||
  Boolean(document.querySelector("dialog[open]"))

type ReviewOptions = {
  accept?: (item: HTMLElement, recommended: string) => void
  answerOf: (item: HTMLElement) => {
    changed?: boolean
    preview: string
    reply?: string
    stage: string
  }
  filters?: Record<string, (item: HTMLElement, value: string) => boolean>
  items: HTMLElement[]
  keyOf: (item: HTMLElement) => string
  needsAnswer: (item: HTMLElement) => boolean
  nothingLeft: string
  nothingYet: string
  noun: string
  onKey: (key: string, item: HTMLElement) => boolean
  pending: () => { parts: [count: number, noun: string][]; title: string }
  prefix: string
  remember?: { fallback?: string[]; key: string }
  root: HTMLElement
  searchIn: string
  searchText?: (item: HTMLElement) => string
  sectionFilter?: string
  statusOf?: (item: HTMLElement) => string
  textOf: (onlyAnswered: boolean) => { count: number; text: string }
}

export const reviewList = ({
  accept,
  answerOf,
  filters = {},
  items,
  keyOf,
  needsAnswer,
  nothingLeft,
  nothingYet,
  noun,
  onKey,
  pending,
  prefix,
  remember,
  root,
  searchIn,
  searchText = () => "",
  sectionFilter = "section",
  statusOf = (item) => item.dataset.stage!,
  textOf,
}: ReviewOptions) => {
  const part = <T extends HTMLElement>(name: string) =>
    root.querySelector<T>(`#${prefix}-${name}`)!

  const sections = [...root.querySelectorAll<HTMLElement>(".review-section")]
  const itemsOf = (section: HTMLElement) =>
    items.filter((item) => section.contains(item))

  const review = part<HTMLDialogElement>("review")
  const status = statusLines([part("status"), part("review-status")], () =>
    review.open ? 1 : 0,
  )

  const expandAll = part("expand")
  const visibleItems = () => items.filter((item) => !item.hidden)
  const allOpen = () =>
    visibleItems().every((item) => panels.get(item)!.isOpen())
  const updateExpandAll = () => {
    expandAll.textContent =
      visibleItems().length && allOpen() ? "Collapse all" : "Expand all"
  }
  const panels = new Map(
    items.map((item) => [item, disclosure(item, updateExpandAll)]),
  )
  const toggleOf = (item: HTMLElement) => panels.get(item)!.toggle
  const setOpen = (item: HTMLElement, open: boolean) =>
    panels.get(item)!.setOpen(open)

  expandAll.addEventListener("click", () => {
    const open = !allOpen()
    for (const item of visibleItems()) setOpen(item, open)
  })

  let lastItem: HTMLElement | undefined
  let openedByNext: HTMLElement | undefined

  const currentItem = () =>
    document.activeElement?.closest<HTMLElement>(".review-item") ??
    (lastItem && !lastItem.hidden ? lastItem : undefined)

  const goTo = (item: HTMLElement, block: ScrollLogicalPosition) => {
    lastItem = item
    item.scrollIntoView({ block })
    toggleOf(item).focus({ preventScroll: true })
  }

  const reveal = (item: HTMLElement) => {
    if (item.hidden) showAll()
    setOpen(item, true)
    goTo(item, "start")
  }

  const next = () => {
    const candidates = visibleItems().filter(needsAnswer)
    const current = currentItem()
    const top = current ? current.getBoundingClientRect().top : 0
    const item =
      candidates.find(
        (item) => item !== current && item.getBoundingClientRect().top > top,
      ) ?? candidates.find((item) => item !== current)
    if (!item) {
      status.set(nothingLeft)
      return
    }
    if (openedByNext && openedByNext !== item) setOpen(openedByNext, false)
    if (!panels.get(item)!.isOpen()) {
      setOpen(item, true)
      openedByNext = item
    }
    goTo(item, "start")
  }

  const step = (direction: 1 | -1) => {
    const visible = visibleItems()
    const current = currentItem()
    const index = current ? visible.indexOf(current) : -1
    const item =
      visible[
        index < 0 ? (direction > 0 ? 0 : visible.length - 1) : index + direction
      ]
    if (item) goTo(item, "nearest")
  }

  part("next").addEventListener("click", next)

  const maps = progressMaps((key) => {
    const item = items.find((item) => keyOf(item) === key)
    if (item) reveal(item)
  })
  const { progressComplete, progressLabel } =
    document.querySelector<HTMLElement>("[data-progress-map]")!.dataset
  const complete = new Set(progressComplete!.split(" "))

  const pendingCount = root.querySelector("[data-pending-count]")!
  const pendingDetail = root.querySelector("[data-pending-detail]")!
  const nothingPending = {
    detail: pendingDetail.textContent,
    title: pendingCount.textContent,
  }

  const render = () => {
    maps.update(
      items.map((item) => {
        const { changed = false, preview, reply, stage } = answerOf(item)
        const marked = changed || Boolean(preview)
        item.dataset.stage = stage
        item.toggleAttribute("data-answered", Boolean(preview))
        item.toggleAttribute("data-changed", changed)
        item.toggleAttribute("data-marked", marked)
        item.querySelector("[data-answer-preview]")!.textContent = preview
        for (const button of item.querySelectorAll<HTMLElement>(
          "[data-accept], [data-quick-reply]",
        )) {
          button.setAttribute(
            "aria-pressed",
            String(
              reply === (button.dataset.quickReply ?? item.dataset.recommended),
            ),
          )
        }
        return { changed: marked, key: keyOf(item), stage }
      }),
    )

    for (const section of sections) {
      const list = itemsOf(section)
      const done = list.filter((item) =>
        complete.has(item.dataset.stage!),
      ).length
      section
        .querySelector<HTMLElement>("[data-section-meter]")!
        .style.setProperty("--ratio", String(list.length && done / list.length))
      section.querySelector("[data-section-progress]")!.textContent =
        `${done} of ${list.length} ${progressLabel}`
    }

    for (const count of root.querySelectorAll<HTMLElement>(
      "[data-stage-count]",
    )) {
      count.textContent = String(
        items.filter((item) => statusOf(item) === count.dataset.stageCount)
          .length,
      )
    }

    const { parts, title } = pending()
    const counted = parts.filter(([count]) => count)
    root.toggleAttribute("data-pending", counted.length > 0)
    pendingCount.textContent = counted.length ? title : nothingPending.title
    pendingDetail.textContent = counted.length
      ? counted.map(([count, noun]) => plural(count, noun)).join(", ")
      : nothingPending.detail
  }

  const toggleAccepted = (item: HTMLElement) => {
    const { recommended } = item.dataset
    if (!accept || !recommended) return
    const accepted = answerOf(item).reply === recommended
    accept(item, recommended)
    status.set(`${accepted ? "Took back" : "Accepted"}: ${recommended}`)
  }

  for (const item of items) {
    item
      .querySelector("[data-accept]")
      ?.addEventListener("click", () => toggleAccepted(item))
  }

  const search = part<HTMLInputElement>("search")
  const statusInputs = [
    ...root.querySelectorAll<HTMLInputElement>(".review-stages input"),
  ]
  const selects = Object.fromEntries(
    [...Object.keys(filters), sectionFilter]
      .toSorted()
      .map((name) => [name, part<HTMLSelectElement>(`filter-${name}`)]),
  )

  const searchable = (item: HTMLElement) => [
    toggleOf(item),
    ...item.querySelectorAll(searchIn),
  ]
  const searchTexts = new Map(
    items.map((item) => [
      item,
      [
        ...searchable(item).map((element) => element.textContent),
        searchText(item),
      ]
        .join(" ")
        .toLowerCase(),
    ]),
  )

  const statuses = (checked: boolean) =>
    statusInputs
      .filter((input) => input.checked === checked)
      .map((input) => input.value)

  const applyFilters = () => {
    const query = search.value.trim().toLowerCase()
    const shown = new Set(statuses(true))
    const wanted = selects[sectionFilter]!.value
    const active = Object.entries(filters).filter(
      ([name]) => selects[name]!.value,
    )
    const everything =
      !query && !active.length && shown.size === statusInputs.length
    for (const section of sections) {
      const list = itemsOf(section)
      const inSection = !wanted || section.id === wanted
      for (const item of list) {
        item.hidden = !(
          inSection &&
          shown.has(statusOf(item)) &&
          active.every(([name, matches]) =>
            matches(item, selects[name]!.value),
          ) &&
          searchTexts.get(item)!.includes(query)
        )
      }
      section.hidden = list.length
        ? list.every((item) => item.hidden)
        : !(inSection && everything)
    }
    part("empty").hidden = sections.some((section) => !section.hidden)
    highlightMatches(visibleItems().flatMap(searchable), query)
    updateExpandAll()
  }

  const syncFiltersToUrl = () => {
    const params = new URLSearchParams(location.search)
    for (const [name, select] of Object.entries(selects)) {
      if (select.value) params.set(name, select.value)
      else params.delete(name)
    }
    if (statuses(false).length) params.set("status", statuses(true).join(","))
    else params.delete("status")
    const query = params.toString()
    history.replaceState(
      null,
      "",
      `${location.pathname}${query ? `?${query}` : ""}${location.hash}`,
    )
  }

  const saveStatuses = () => {
    if (remember) writeStored(remember.key, statuses(false))
  }

  const showAll = () => {
    search.value = ""
    for (const select of Object.values(selects)) select.value = ""
    for (const input of statusInputs) input.checked = true
    saveStatuses()
    syncFiltersToUrl()
    applyFilters()
  }

  const params = new URLSearchParams(location.search)
  const shownInUrl = params.get("status")?.split(",")
  const hidden = remember
    ? readStored(remember.key, remember.fallback ?? [])
    : []
  for (const input of statusInputs) {
    input.checked = shownInUrl
      ? shownInUrl.includes(input.value)
      : !hidden.includes(input.value)
    input.addEventListener("change", () => {
      saveStatuses()
      syncFiltersToUrl()
      applyFilters()
    })
  }
  for (const [name, select] of Object.entries(selects)) {
    const value = params.get(name) ?? ""
    if ([...select.options].some((option) => option.value === value))
      select.value = value
    select.addEventListener("change", () => {
      syncFiltersToUrl()
      applyFilters()
    })
  }
  search.addEventListener("input", applyFilters)
  part("show-all").addEventListener("click", showAll)

  document.addEventListener("keydown", (event) => {
    if (shortcutsOff(event)) return
    const target = event.target as HTMLElement
    if (isTyping(target)) {
      if (event.key === "Escape") {
        const item = target.closest<HTMLElement>(".review-item")
        if (item) toggleOf(item).focus({ preventScroll: true })
        else if (target === search) search.blur()
      }
      return
    }
    const item = currentItem()
    if (event.key === "j") step(1)
    else if (event.key === "k") step(-1)
    else if (event.key === "n") next()
    else if (event.key === "/") search.focus()
    else if (event.key === "a" && accept && item) toggleAccepted(item)
    else if (event.key === "e" && item)
      setOpen(item, !panels.get(item)!.isOpen())
    else if (!item || !onKey(event.key, item)) return
    event.preventDefault()
  })

  const onlyAnswered = root.querySelector<HTMLInputElement>(
    `#${prefix}-only-answered`,
  )
  const textToCopy = () => {
    const only = onlyAnswered?.checked ?? true
    const { count, text } = textOf(only)
    return { count, text: only && !count ? undefined : text }
  }

  const updateReview = () => {
    status.clear()
    part("review-text").textContent = textToCopy().text ?? nothingYet
  }

  const copy = async () => {
    const { count, text } = textToCopy()
    if (text === undefined) {
      status.set(nothingYet)
      return
    }
    const copied = await copyOrSelect(
      text,
      root.querySelector<HTMLDialogElement>("[data-copy-fallback]")!,
    )
    status.set(
      copied
        ? `Copied ${plural(count, noun)}. Paste ${count === 1 ? "it" : "them"} to an agent.`
        : "This browser blocked copying.",
    )
  }

  part("review-open").addEventListener("click", updateReview)
  onlyAnswered?.addEventListener("change", updateReview)
  part("copy").addEventListener("click", copy)
  part("copy-review").addEventListener("click", copy)

  const resetButton = (
    name: string,
    { ask, done, reset }: { ask: string; done: string; reset: () => void },
  ) =>
    part(name).addEventListener("click", () => {
      if (!confirm(ask)) return
      reset()
      render()
      applyFilters()
      updateReview()
      status.set(done)
    })

  syncFiltersToUrl()
  render()
  applyFilters()

  return {
    itemsOf,
    open: (item: HTMLElement) => setOpen(item, true),
    render,
    resetButton,
    reveal,
    say: status.set,
    sections,
  }
}
