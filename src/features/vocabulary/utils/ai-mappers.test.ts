import { describe, expect, it } from 'vitest'
import { emptyWordEditorValues, type WordEditorValues } from '../schemas/word-editor.schema'
import type { WordTranslation } from '../types'
import { mergeSuggestedForms, mergeTranslation } from './ai-mappers'

const translation: WordTranslation = {
  text: 'run',
  sourceLanguage: 'en',
  targetLanguage: 'vi',
  pronunciations: [
    { accent: 'US', ipa: '/rʌn/' },
    { accent: 'UK', ipa: '/rʌn/' },
    { accent: 'AU', ipa: '/rɐn/' },
  ],
  senses: [
    {
      partOfSpeech: 'Verb',
      meaning: 'điều hành',
      definition: 'to be in charge of a business',
      examples: [{ source: 'She runs a bakery.', translation: 'Cô ấy điều hành tiệm bánh.' }],
    },
    { partOfSpeech: 'Phrasal', meaning: 'chạy trốn', definition: null, examples: [] },
  ],
  note: 'Ghi chú AI',
}

describe('mergeTranslation', () => {
  it('fills an empty create form (AI.md §3.4 mapping)', () => {
    const result = mergeTranslation({ ...emptyWordEditorValues(), text: 'runn' }, translation, {
      replaceText: true,
    })
    expect(result.textChanged).toBe(true)
    expect(result.values.text).toBe('run')
    expect(result.values.note).toBe('Ghi chú AI')
    expect(result.values.senses).toHaveLength(2)
    expect(result.values.senses[0]).toMatchObject({
      partOfSpeech: 'Verb',
      vietnameseMeaning: 'điều hành',
      englishDefinition: 'to be in charge of a business',
      examples: [
        { englishText: 'She runs a bakery.', vietnameseText: 'Cô ấy điều hành tiệm bánh.' },
      ],
    })
    // Outside the catalogue: left empty for the user to choose.
    expect(result.values.senses[1]?.partOfSpeech).toBe('')
    expect(result.unknownPartsOfSpeech).toBe(1)
    // Base form created with US/UK only.
    expect(result.values.forms).toHaveLength(1)
    expect(result.values.forms[0]).toMatchObject({ formType: 'Base', formText: 'run' })
    expect(result.values.forms[0]?.pronunciations.map((p) => p.accent)).toEqual(['US', 'UK'])
    expect(result.addedPronunciations).toBe(2)
  })

  it('never removes or overwrites existing data', () => {
    const current: WordEditorValues = {
      text: 'run',
      note: 'my note',
      senses: [
        {
          serverId: 's1',
          partOfSpeech: 'Verb',
          vietnameseMeaning: 'Điều hành',
          englishDefinition: '',
          note: '',
          examples: [],
        },
      ],
      forms: [
        {
          serverId: 'f1',
          formType: 'Base',
          formText: 'run',
          note: '',
          pronunciations: [
            { serverId: 'p1', accent: 'US', ipa: '/x/', audioUrl: '', audioSource: '' },
          ],
        },
      ],
      topicIds: [],
    }
    const result = mergeTranslation(current, translation)
    expect(result.values.text).toBe('run')
    expect(result.values.note).toBe('my note')
    expect(result.noteFilled).toBe(false)
    // Same part of speech + meaning (case-insensitive) is not duplicated.
    expect(result.values.senses.map((s) => s.vietnameseMeaning)).toEqual(['Điều hành', 'chạy trốn'])
    expect(result.values.senses[0]?.serverId).toBe('s1')
    expect(result.values.forms[0]?.pronunciations).toEqual([
      { serverId: 'p1', accent: 'US', ipa: '/x/', audioUrl: '', audioSource: '' },
      { accent: 'UK', ipa: '/rʌn/', audioUrl: '', audioSource: '' },
    ])
  })

  it('keeps the text when replaceText is off or only the case differs', () => {
    const current = { ...emptyWordEditorValues(), text: 'Run' }
    expect(mergeTranslation(current, translation).values.text).toBe('Run')
    expect(mergeTranslation(current, translation, { replaceText: true }).textChanged).toBe(false)
  })
})

describe('mergeSuggestedForms', () => {
  it('adds missing forms only, never Base, one pronunciation per accent', () => {
    const current: WordEditorValues['forms'] = [
      {
        serverId: 'f1',
        formType: 'PastSimple',
        formText: 'Went',
        note: '',
        pronunciations: [],
      },
    ]
    const result = mergeSuggestedForms(current, [
      { formType: 'Base', formText: 'go', pronunciations: [] },
      { formType: 'PastSimple', formText: 'went', pronunciations: [] },
      {
        formType: 'PastParticiple',
        formText: 'gone',
        pronunciations: [
          { accent: 'US', ipa: '/ɡɔːn/' },
          { accent: 'US', ipa: '/ɡɑːn/' },
          { accent: 'UK', ipa: '/ɡɒn/' },
        ],
      },
    ])
    expect(result.added).toBe(1)
    expect(result.forms).toHaveLength(2)
    expect(result.forms[0]?.serverId).toBe('f1')
    expect(result.forms[1]).toMatchObject({ formType: 'PastParticiple', formText: 'gone' })
    expect(result.forms[1]?.pronunciations.map((p) => [p.accent, p.ipa])).toEqual([
      ['US', '/ɡɔːn/'],
      ['UK', '/ɡɒn/'],
    ])
  })
})
