import { useNavigation } from 'react-router'

/** Thin top bar while a lazy route chunk / loader is loading. */
export function NavigationProgress() {
  const navigation = useNavigation()
  if (navigation.state === 'idle') return null
  return (
    <div
      className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/20"
      role="progressbar"
      aria-label="Đang chuyển trang"
    >
      <div className="h-full w-1/3 animate-[table-progress_1s_ease-in-out_infinite] bg-primary" />
    </div>
  )
}
