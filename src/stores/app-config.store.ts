import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { DEFAULT_LOCALE } from '@/constants/app'
import { STORAGE_KEYS } from '@/constants/storage-keys'
import { createSelectors } from './create-selectors'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

interface AppConfigState {
  theme: ThemeMode
  locale: string
}

interface AppConfigActions {
  setTheme: (theme: ThemeMode) => void
  setLocale: (locale: string) => void
}

const useAppConfigStoreBase = create<AppConfigState & AppConfigActions>()(
  persist(
    (set) => ({
      theme: 'system',
      locale: DEFAULT_LOCALE,
      setTheme: (theme) => set({ theme }),
      setLocale: (locale) => set({ locale }),
    }),
    { name: STORAGE_KEYS.appConfig, storage: createJSONStorage(() => localStorage), version: 1 },
  ),
)

export const useAppConfigStore = createSelectors(useAppConfigStoreBase)
