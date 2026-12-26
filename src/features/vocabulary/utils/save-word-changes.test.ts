import { describe, expect, it, vi } from 'vitest'
import { AppError } from '@/services'
import {
  toCreateWordRequest,
  toWordEditorValues,
  wordEditorSchema,
  type WordEditorValues,
} from '../schemas/word-editor.schema'
import type { WordDetail } from '../types'
import { saveWordChanges, type WordEditorApi } from './save-word-changes'

const baseline: WordDetail = {
  id: 'w1',
  text: 'read',
  slug: 'read',
  note: null,
  popularity: 3,
  isLearned: false,
  createdAt: '2026-12-17T00:00:00Z',
  updatedAt: null,
  senses: [
    {
      id: 's1',
      wordId: 'w1',
      partOfSpeech: 'Verb',
      vietnameseMeaning: 'Đọc',
      englishDefinition: null,
      senseOrder: 1,
      note: null,
      examples: [
        { id: 'e1', wordSenseId: 's1', englishText: 'I read.', vietnameseText: null, note: null },
      ],
    },
    {
      id: 's2',
      wordId: 'w1',
      partOfSpeech: 'Noun',
      vietnameseMeaning: 'Sự đọc',
      englishDefinition: null,
      senseOrder: 2,
      note: null,
      examples: [],
    },
  ],
  forms: [
    {
      id: 'f1',
      wordId: 'w1',
      formType: 'Base',
      formText: 'read',
      note: null,
      pronunciations: [
        {
          id: 'p1',
          wordFormId: 'f1',
          accent: 'US',
          ipa: '/riːd/',
          audioUrl: 'https://cdn/x.mp3',
          audioSource: 'Manual',
          audioAttribution: null,
        },
      ],
    },
  ],
  topics: [{ id: 't1', name: 'Education', slug: 'education', description: null, isSystem: true }],
  relations: [],
}

function createApi() {
  let next = 0
  const created = (prefix: string) => () => Promise.resolve({ id: `${prefix}-new-${++next}` })
  const done = () => Promise.resolve(true)
  return {
    updateWord: vi.fn(done),
    createSense: vi.fn(created('s')),
    updateSense: vi.fn(done),
    deleteSense: vi.fn(done),
    createExample: vi.fn(created('e')),
    updateExample: vi.fn(done),
    deleteExample: vi.fn(done),
    createForm: vi.fn(created('f')),
    updateForm: vi.fn(done),
    deleteForm: vi.fn(done),
    createPronunciation: vi.fn(created('p')),
    updatePronunciation: vi.fn(done),
    deletePronunciation: vi.fn(done),
    assignTopics: vi.fn(() => Promise.resolve([])),
    unassignTopic: vi.fn(done),
  }
}

const asApi = (api: ReturnType<typeof createApi>) => api as unknown as WordEditorApi

const parse = (values: WordEditorValues) => wordEditorSchema.parse(values)

describe('saveWordChanges', () => {
  it('sends nothing when the form equals the server state', async () => {
    const api = createApi()
    const requests = await saveWordChanges(
      asApi(api),
      baseline,
      parse(toWordEditorValues(baseline)),
      vi.fn(),
    )
    expect(requests).toBe(0)
  })

  it('sends the popularity only when it was picked', async () => {
    const api = createApi()
    const values = toWordEditorValues(baseline)
    await saveWordChanges(asApi(api), baseline, parse({ ...values, popularity: '5' }), vi.fn())
    expect(api.updateWord).toHaveBeenLastCalledWith('w1', {
      text: 'read',
      note: null,
      popularity: 5,
    })
    // Another word: the server rates it again.
    await saveWordChanges(asApi(api), baseline, parse({ ...values, text: 'write' }), vi.fn())
    expect(api.updateWord).toHaveBeenLastCalledWith('w1', {
      text: 'write',
      note: null,
      popularity: null,
    })
  })

  it('sends the saved audio back when a pronunciation is edited', async () => {
    const api = createApi()
    const values = toWordEditorValues(baseline)
    values.forms = values.forms.map((form) => ({
      ...form,
      pronunciations: form.pronunciations.map((item) => ({ ...item, ipa: '/red/' })),
    }))
    await saveWordChanges(asApi(api), baseline, parse(values), vi.fn())
    expect(api.updatePronunciation).toHaveBeenCalledWith('p1', {
      accent: 'US',
      ipa: '/red/',
      audioUrl: 'https://cdn/x.mp3',
      audioSource: 'Manual',
    })
  })

  it('saves a reorder as senseOrder updates', async () => {
    const api = createApi()
    const values = toWordEditorValues(baseline)
    values.senses.reverse()
    const requests = await saveWordChanges(asApi(api), baseline, parse(values), vi.fn())
    expect(requests).toBe(2)
    expect(api.updateSense).toHaveBeenCalledWith('s2', expect.objectContaining({ senseOrder: 1 }))
    expect(api.updateSense).toHaveBeenCalledWith('s1', expect.objectContaining({ senseOrder: 2 }))
  })

  it('creates new children under their new parent and reports their ids', async () => {
    const api = createApi()
    const onCreated = vi.fn()
    const values = toWordEditorValues(baseline)
    values.senses.push({
      partOfSpeech: 'Noun',
      vietnameseMeaning: 'Bài đọc',
      englishDefinition: '',
      note: '',
      examples: [{ englishText: 'A good read.', vietnameseText: '', note: '' }],
    })
    await saveWordChanges(asApi(api), baseline, parse(values), onCreated)

    expect(api.createSense).toHaveBeenCalledWith('w1', {
      partOfSpeech: 'Noun',
      vietnameseMeaning: 'Bài đọc',
      englishDefinition: null,
      senseOrder: 3,
      note: null,
    })
    expect(api.createExample).toHaveBeenCalledWith('s-new-1', {
      englishText: 'A good read.',
      vietnameseText: null,
      note: null,
    })
    expect(onCreated).toHaveBeenCalledWith('senses.2.serverId', 's-new-1')
    expect(onCreated).toHaveBeenCalledWith('senses.2.examples.0.serverId', 'e-new-2')
  })

  it('deletes removed children, the old Base form before the new one', async () => {
    const api = createApi()
    const calls: string[] = []
    api.deleteForm.mockImplementation(() => (calls.push('deleteForm'), Promise.resolve(true)))
    api.createForm.mockImplementation(
      () => (calls.push('createForm'), Promise.resolve({ id: 'f-new' })),
    )
    const values = toWordEditorValues(baseline)
    values.senses = values.senses.map((sense) => ({ ...sense, examples: [] }))
    values.senses.splice(1, 1)
    values.forms = [{ formType: 'Base', formText: 'reed', note: '', pronunciations: [] }]
    await saveWordChanges(asApi(api), baseline, parse(values), vi.fn())

    expect(api.deleteSense).toHaveBeenCalledWith('s2')
    expect(api.deleteExample).toHaveBeenCalledWith('e1')
    expect(calls).toEqual(['deleteForm', 'createForm'])
  })

  it('diffs topics into assign + unassign', async () => {
    const api = createApi()
    const values = toWordEditorValues(baseline)
    values.topicIds = ['t2', 't3']
    await saveWordChanges(asApi(api), baseline, parse(values), vi.fn())
    expect(api.assignTopics).toHaveBeenCalledWith('w1', ['t2', 't3'])
    expect(api.unassignTopic).toHaveBeenCalledWith('w1', 't1')
  })

  it('maps child validation errors onto the form path', async () => {
    const api = createApi()
    api.updateSense.mockRejectedValue(
      new AppError({
        kind: 'validation',
        message: 'Dữ liệu không hợp lệ',
        fieldErrors: { vietnameseMeaning: ['Quá dài'] },
      }),
    )
    const values = toWordEditorValues(baseline)
    values.senses = values.senses.map((sense, index) =>
      index === 1 ? { ...sense, vietnameseMeaning: 'Khác' } : sense,
    )
    await expect(
      saveWordChanges(asApi(api), baseline, parse(values), vi.fn()),
    ).rejects.toMatchObject({ fieldErrors: { 'senses.1.vietnameseMeaning': ['Quá dài'] } })
  })

  it('turns a Base conflict into a field error on formType', async () => {
    const api = createApi()
    api.createForm.mockRejectedValue(
      new AppError({ kind: 'conflict', code: 'WordForm.BaseExists', message: 'Đã có Base' }),
    )
    const values = toWordEditorValues(baseline)
    values.forms.push({ formType: 'Plural', formText: 'reads', note: '', pronunciations: [] })
    await expect(
      saveWordChanges(asApi(api), baseline, parse(values), vi.fn()),
    ).rejects.toMatchObject({
      kind: 'validation',
      fieldErrors: { 'forms.1.formType': ['Đã có Base'] },
    })
  })
})

describe('word editor schema', () => {
  it('rejects a second Base form', () => {
    const values = toWordEditorValues(baseline)
    values.forms.push({ formType: 'Base', formText: 'x', note: '', pronunciations: [] })
    const result = wordEditorSchema.safeParse(values)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['forms', 1, 'formType'])
  })

  it('builds the create request with null optionals and senseOrder from position', () => {
    const request = toCreateWordRequest(
      parse({
        text: '  read ',
        note: '',
        popularity: 'auto',
        senses: [
          {
            partOfSpeech: 'Verb',
            vietnameseMeaning: 'Đọc',
            englishDefinition: '',
            note: '',
            examples: [],
          },
        ],
        forms: [],
        topicIds: ['t1'],
      }),
    )
    expect(request).toEqual({
      text: 'read',
      note: null,
      senses: [
        {
          partOfSpeech: 'Verb',
          vietnameseMeaning: 'Đọc',
          englishDefinition: null,
          senseOrder: 1,
          note: null,
          examples: [],
        },
      ],
      forms: [],
      topicIds: ['t1'],
      popularity: null,
    })
  })
})
