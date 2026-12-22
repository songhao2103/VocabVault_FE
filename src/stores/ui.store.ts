import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/constants/storage-keys'
import { createSelectors } from './create-selectors'

interface UiState {
  /** Desktop: icon-only sidebar. Persisted. */
  sidebarCollapsed: boolean
  /** Mobile: off-canvas sidebar visibility. Not persisted. */
  mobileSidebarOpen: boolean
  /** Ids of expanded nested navigation groups. Persisted. */
  expandedNavGroups: string[]
  /** Reference counter: overlay shows while > 0 (safe for concurrent tasks). */
  loadingOverlayCount: number
  loadingOverlayMessage?: string
}

interface UiActions {
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setMobileSidebarOpen: (open: boolean) => void
  toggleNavGroup: (id: string) => void
  setNavGroupExpanded: (id: string, expanded: boolean) => void
  showLoadingOverlay: (message?: string) => void
  hideLoadingOverlay: () => void
}

const useUiStoreBase = create<UiState & UiActions>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      expandedNavGroups: [],
      loadingOverlayCount: 0,
      loadingOverlayMessage: undefined,

      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
      toggleNavGroup: (id) =>
        set((s) => ({
          expandedNavGroups: s.expandedNavGroups.includes(id)
            ? s.expandedNavGroups.filter((item) => item !== id)
            : [...s.expandedNavGroups, id],
        })),
      setNavGroupExpanded: (id, expanded) =>
        set((s) => {
          const has = s.expandedNavGroups.includes(id)
          if (has === expanded) return s
          return {
            expandedNavGroups: expanded
              ? [...s.expandedNavGroups, id]
              : s.expandedNavGroups.filter((item) => item !== id),
          }
        }),
      showLoadingOverlay: (message) =>
        set((s) => ({
          loadingOverlayCount: s.loadingOverlayCount + 1,
          loadingOverlayMessage: message,
        })),
      hideLoadingOverlay: () =>
        set((s) => {
          const count = Math.max(0, s.loadingOverlayCount - 1)
          return {
            loadingOverlayCount: count,
            loadingOverlayMessage: count === 0 ? undefined : s.loadingOverlayMessage,
          }
        }),
    }),
    {
      name: STORAGE_KEYS.ui,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        expandedNavGroups: s.expandedNavGroups,
      }),
      version: 1,
    },
  ),
)

export const useUiStore = createSelectors(useUiStoreBase)

/** Runs an async task while showing the global loading overlay. */
export async function withLoadingOverlay<T>(task: () => Promise<T>, message?: string): Promise<T> {
  const { showLoadingOverlay, hideLoadingOverlay } = useUiStore.getState()
  showLoadingOverlay(message)
  try {
    return await task()
  } finally {
    hideLoadingOverlay()
  }
}
