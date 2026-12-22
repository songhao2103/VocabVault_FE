import { AppAlert, AppButton } from '@/components/common'
import { DEMO_ACCOUNTS } from '../constants'

/** Only rendered when the mock API is enabled. */
export function DemoAccounts({ onPick }: { onPick: (email: string, password: string) => void }) {
  return (
    <AppAlert variant="info" title="Tài khoản demo (Mock API)">
      <div className="mt-1 grid gap-1">
        {DEMO_ACCOUNTS.map((account) => (
          <AppButton
            key={account.email}
            variant="link"
            size="xs"
            className="h-auto justify-start p-0"
            // Keep focus in the form: no blur-triggered validation flash.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onPick(account.email, account.password)}
          >
            {account.email} / {account.password}: {account.note}
          </AppButton>
        ))}
      </div>
    </AppAlert>
  )
}
