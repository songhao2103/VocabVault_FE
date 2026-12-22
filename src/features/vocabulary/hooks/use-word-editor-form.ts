import { useFormContext } from 'react-hook-form'
import type { WordEditorOutput, WordEditorValues } from '../schemas/word-editor.schema'

/** Typed access to the surrounding word editor form. */
export const useWordEditorForm = () => useFormContext<WordEditorValues, unknown, WordEditorOutput>()
