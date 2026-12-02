export type ExamplePartial<T> = {
  id: number
  name: string
  void: () => T[]
}

export type ExampleNaming = "ex1" | "ex2"

export type Example = {
  string: string
  number: number
  boolean: boolean
  union: ExamplePartial<string>
}
