import type { WordPartsApi } from '../api/vocabulary.api'
import { WORD_ERROR_CODES } from '../constants'
import {
  fromPopularityValue,
  nullable,
  toExampleRequest,
  toFormRequest,
  toPronunciationRequest,
  toSenseRequest,
  type FormVariantOutput,
  type SenseOutput,
  type WordEditorOutput,
} from '../schemas/word-editor.schema'
import type { UpdateWordRequest, WordDetail, WordForm, WordSense } from '../types'
import { atPath } from './word-errors'

/** Endpoints needed to save an edited word (injected for tests). */
export interface WordEditorApi extends Pick<
  WordPartsApi,
  | 'createSense'
  | 'updateSense'
  | 'deleteSense'
  | 'createExample'
  | 'updateExample'
  | 'deleteExample'
  | 'createForm'
  | 'updateForm'
  | 'deleteForm'
  | 'createPronunciation'
  | 'updatePronunciation'
  | 'deletePronunciation'
  | 'assignTopics'
  | 'unassignTopic'
> {
  updateWord: (wordId: string, body: UpdateWordRequest) => Promise<unknown>
}

/**
 * Called as soon as a child is created, so its id is stored in the form.
 * If a later step fails, the next save then updates it instead of creating
 * it twice (the edit API has no transaction).
 */
export type OnCreated = (path: string, serverId: string) => void

const same = (a: string | null | undefined, b: string | null | undefined) => (a ?? '') === (b ?? '')

const ids = <T extends { serverId?: string }>(items: readonly T[]) =>
  new Set(items.map((item) => item.serverId).filter((id): id is string => Boolean(id)))

const BASE_CONFLICT = { [WORD_ERROR_CODES.baseExists]: 'formType' }
const DUPLICATE_CONFLICT = { [WORD_ERROR_CODES.wordDuplicate]: 'text' }

function senseChanged(server: WordSense, sense: SenseOutput, index: number) {
  return (
    server.partOfSpeech !== sense.partOfSpeech ||
    !same(server.vietnameseMeaning, sense.vietnameseMeaning) ||
    !same(server.englishDefinition, sense.englishDefinition) ||
    !same(server.note, sense.note) ||
    server.senseOrder !== index + 1
  )
}

function formChanged(server: WordForm, form: FormVariantOutput) {
  return (
    server.formType !== form.formType ||
    !same(server.formText, form.formText) ||
    !same(server.note, form.note)
  )
}

/**
 * Saves the editor values of an existing word by diffing them against the
 * server state (`baseline`) and calling the child endpoints. Order matters:
 * deletions run first (so a removed `Base` form frees the slot), then
 * updates, then creations. Errors are re-targeted to the form field paths.
 *
 * @returns the number of requests sent (0 = nothing changed).
 */
export async function saveWordChanges(
  api: WordEditorApi,
  baseline: WordDetail,
  values: WordEditorOutput,
  onCreated: OnCreated,
): Promise<number> {
  let requests = 0
  const run = async <T>(
    path: string,
    action: () => Promise<T>,
    conflicts?: Record<string, string>,
  ) => {
    requests += 1
    return atPath(path, action, conflicts)
  }
  const wordId = baseline.id

  // ---------------------------------------------------------------- word
  const popularity = fromPopularityValue(values.popularity)
  const popularityChanged = popularity !== baseline.popularity
  if (!same(baseline.text, values.text) || !same(baseline.note, values.note) || popularityChanged) {
    await run(
      '',
      () =>
        api.updateWord(wordId, {
          text: values.text,
          note: nullable(values.note),
          // Sent only when picked, so that a new `text` gets its own rating.
          popularity: popularityChanged ? popularity : null,
        }),
      DUPLICATE_CONFLICT,
    )
  }

  // -------------------------------------------------------------- senses
  const keptSenses = ids(values.senses)
  for (const sense of baseline.senses) {
    if (!keptSenses.has(sense.id)) await run('', () => api.deleteSense(sense.id))
  }

  const serverSenses = new Map(baseline.senses.map((sense) => [sense.id, sense]))
  for (const [index, sense] of values.senses.entries()) {
    const path = `senses.${index}`
    const server = sense.serverId ? serverSenses.get(sense.serverId) : undefined
    let senseId = server?.id

    if (!server) {
      const created = await run(path, () => api.createSense(wordId, toSenseRequest(sense, index)))
      senseId = created.id
      onCreated(`${path}.serverId`, created.id)
    } else if (senseChanged(server, sense, index)) {
      await run(path, () => api.updateSense(server.id, toSenseRequest(sense, index)))
    }
    if (!senseId) continue

    const serverExamples = new Map(server?.examples.map((example) => [example.id, example]))
    const keptExamples = ids(sense.examples)
    for (const example of server?.examples ?? []) {
      if (!keptExamples.has(example.id)) await run('', () => api.deleteExample(example.id))
    }
    for (const [exampleIndex, example] of sense.examples.entries()) {
      const examplePath = `${path}.examples.${exampleIndex}`
      const serverExample = example.serverId ? serverExamples.get(example.serverId) : undefined
      if (!serverExample) {
        const parentId = senseId
        const created = await run(examplePath, () =>
          api.createExample(parentId, toExampleRequest(example)),
        )
        onCreated(`${examplePath}.serverId`, created.id)
      } else if (
        !same(serverExample.englishText, example.englishText) ||
        !same(serverExample.vietnameseText, example.vietnameseText) ||
        !same(serverExample.note, example.note)
      ) {
        await run(examplePath, () => api.updateExample(serverExample.id, toExampleRequest(example)))
      }
    }
  }

  // --------------------------------------------------------------- forms
  const keptForms = ids(values.forms)
  for (const form of baseline.forms) {
    if (!keptForms.has(form.id)) await run('', () => api.deleteForm(form.id))
  }

  const serverForms = new Map(baseline.forms.map((form) => [form.id, form]))
  const entries = [...values.forms.entries()]
  const existing = entries.filter(([, form]) => form.serverId && serverForms.has(form.serverId))
  // A form that stops being `Base` is saved before one that becomes `Base`.
  existing.sort(([, a], [, b]) => {
    const leavesBase = (form: FormVariantOutput) =>
      form.formType !== 'Base' && serverForms.get(form.serverId ?? '')?.formType === 'Base'
    return Number(leavesBase(b)) - Number(leavesBase(a))
  })
  const created = entries.filter(([, form]) => !form.serverId || !serverForms.has(form.serverId))

  for (const [index, form] of [...existing, ...created]) {
    const path = `forms.${index}`
    const server = form.serverId ? serverForms.get(form.serverId) : undefined
    let formId = server?.id

    if (!server) {
      const result = await run(
        path,
        () => api.createForm(wordId, toFormRequest(form)),
        BASE_CONFLICT,
      )
      formId = result.id
      onCreated(`${path}.serverId`, result.id)
    } else if (formChanged(server, form)) {
      await run(path, () => api.updateForm(server.id, toFormRequest(form)), BASE_CONFLICT)
    }
    if (!formId) continue

    const serverPronunciations = new Map(server?.pronunciations.map((item) => [item.id, item]))
    const keptPronunciations = ids(form.pronunciations)
    for (const pronunciation of server?.pronunciations ?? []) {
      if (!keptPronunciations.has(pronunciation.id))
        await run('', () => api.deletePronunciation(pronunciation.id))
    }
    for (const [pronunciationIndex, pronunciation] of form.pronunciations.entries()) {
      const pronunciationPath = `${path}.pronunciations.${pronunciationIndex}`
      const serverItem = pronunciation.serverId
        ? serverPronunciations.get(pronunciation.serverId)
        : undefined
      const body = toPronunciationRequest(pronunciation, serverItem)
      if (!serverItem) {
        const parentId = formId
        const result = await run(pronunciationPath, () => api.createPronunciation(parentId, body))
        onCreated(`${pronunciationPath}.serverId`, result.id)
      } else if (serverItem.accent !== body.accent || !same(serverItem.ipa, body.ipa)) {
        await run(pronunciationPath, () => api.updatePronunciation(serverItem.id, body))
      }
    }
  }

  // -------------------------------------------------------------- topics
  const serverTopics = new Set(baseline.topics.map((topic) => topic.id))
  const wanted = new Set(values.topicIds)
  const added = values.topicIds.filter((id) => !serverTopics.has(id))
  if (added.length > 0) await run('', () => api.assignTopics(wordId, added))
  for (const topicId of serverTopics) {
    if (!wanted.has(topicId)) await run('', () => api.unassignTopic(wordId, topicId))
  }

  return requests
}
