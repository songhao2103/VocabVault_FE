/** Shared, framework-agnostic utility types. */

export type Nullable<T> = T | null
export type Maybe<T> = T | null | undefined
export type ID = string | number
export type Dictionary<T = unknown> = Record<string, T>
export type ValueOf<T> = T[keyof T]
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }
export type Prettify<T> = { [K in keyof T]: T[K] } & {}
export type RequireKeys<T, K extends keyof T> = Prettify<T & Required<Pick<T, K>>>

export interface Option<TValue extends string | number = string> {
  label: string
  value: TValue
  disabled?: boolean
  description?: string
}

export type SortDirection = 'asc' | 'desc'

export interface SortItem<TField extends string = string> {
  field: TField
  direction: SortDirection
}

/** Async UI state as a discriminated union. */
export type AsyncState<TData, TError = Error> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: TData }
  | { status: 'error'; error: TError }
