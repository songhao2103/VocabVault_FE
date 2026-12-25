import { Link, useLocation } from 'react-router'
import { AppButton } from '@/components/common'

interface AuthSwitchLinkProps {
  question: string
  label: string
  to: string
}

/** Link between the login and register pages. Keeps `?redirect=` so it survives the switch. */
export function AuthSwitchLink({ question, label, to }: AuthSwitchLinkProps) {
  const { search } = useLocation()
  return (
    <p className="text-center text-sm text-muted-foreground">
      {question}{' '}
      <AppButton asChild variant="link" className="h-auto p-0">
        <Link to={{ pathname: to, search }}>{label}</Link>
      </AppButton>
    </p>
  )
}
