import type { Attribute } from "./markup-nodes.ts"

export type Position = { column: number; line: number }

export type ComponentRef = {
  folder?: string
  local: string
  name: string
}

export type Reads = {
  contexts: string[]
  derived: string[]
  loop: string[]
  names: ReadonlyMap<string, number>
  props: string[]
  rest: boolean
  slots: string[]
}

type Shape = {
  arrow?: { body: string; head: string }
  calls: ReadonlySet<string>
  passes: ReadonlySet<string>
}

export type CodeFacts = { reads: Reads; readsSlot: boolean; shape: Shape }

type SpreadAttribute = {
  cast?: string
  code: string
  condition?: string
  conditionReads?: Reads
  defined?: boolean
  kind: "spread"
  name?: undefined
  negated?: boolean
}

type ClassAttribute = { code: string; kind: "class"; name?: undefined }

export type TreeAttribute<Facts = unknown> =
  | Exclude<Attribute, { kind: "expression" }>
  | (Extract<Attribute, { kind: "expression" }> & Facts)
  | (ClassAttribute & Facts)
  | (SpreadAttribute & Facts)

type Placed = { position?: Position }

export type TreeElement<Facts = unknown> = Placed & {
  attributes: TreeAttribute<Facts>[]
  children: TreeNode<Facts>[]
  component?: ComponentRef
  custom: boolean
  external?: boolean
  foreign: boolean
  tag: string
  type: "element"
  variable: boolean
}

type TreeEach<Facts = unknown> = Placed &
  Facts & {
    children: TreeNode<Facts>[]
    consts: ({ code: string; name: string } & Facts)[]
    declares: string[]
    index: string
    item: string
    key: string
    keyField?: string
    list: string
    optional: boolean
    row: TreeElement<Facts>
    type: "each"
  }

type TreeIf<Facts = unknown> = Placed &
  Facts & {
    alternate?: TreeNode<Facts>[]
    consequent: TreeNode<Facts>[]
    test: string
    type: "if"
  }

type TreeSlot<Facts = unknown> = Placed & {
  fallback: TreeNode<Facts>[]
  name: string
  trimmed?: boolean
  type: "slot"
}

type TreeText = {
  explicit?: boolean
  inline?: boolean
  type: "text"
  value: string
}

export type TreeNode<Facts = unknown> =
  | TreeEach<Facts>
  | TreeElement<Facts>
  | TreeIf<Facts>
  | TreeSlot<Facts>
  | TreeText
  | (Placed & Facts & { code: string; type: "expression" })

export type AnalysedAttribute = TreeAttribute<CodeFacts>

export type AnalysedEach = TreeEach<CodeFacts>

export type AnalysedElement = TreeElement<CodeFacts>

export type AnalysedIf = TreeIf<CodeFacts>

export type AnalysedNode = TreeNode<CodeFacts>

export type AnalysedSlot = TreeSlot<CodeFacts>
