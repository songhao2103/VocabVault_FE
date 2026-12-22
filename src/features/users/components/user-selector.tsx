import { useMemo, useState } from 'react'
import { AppAvatar } from '@/components/common'
import { EntitySelector } from '@/components/business'
import { matchesSearch } from '@/utils/string'
import { useUsers } from '../hooks/use-users'
import type { User } from '../types'

export interface UserSelectorProps {
  value: User | null | undefined
  onChange: (user: User | null) => void
  invalid?: boolean
  disabled?: boolean
  id?: string
  placeholder?: string
}

/** EntitySelector over the full user list (searched on the client). */
export function UserSelector({
  value,
  onChange,
  invalid,
  disabled,
  id,
  placeholder = 'Chọn người dùng',
}: UserSelectorProps) {
  const [search, setSearch] = useState('')
  const { data, isPending } = useUsers()
  const users = useMemo(
    () => (data ?? []).filter((user) => matchesSearch(`${user.displayName} ${user.email}`, search)),
    [data, search],
  )

  return (
    <EntitySelector
      id={id}
      items={users}
      value={value}
      onChange={onChange}
      onSearchChange={setSearch}
      getKey={(user) => user.id}
      getLabel={(user) => user.displayName}
      renderItem={(user) => (
        <span className="flex items-center gap-2">
          <AppAvatar name={user.displayName} src={user.avatar} size="xs" />
          <span className="grid">
            <span>{user.displayName}</span>
            <span className="text-xs text-muted-foreground">{user.email}</span>
          </span>
        </span>
      )}
      loading={isPending}
      invalid={invalid}
      disabled={disabled}
      placeholder={placeholder}
      searchPlaceholder="Tìm theo tên, email..."
    />
  )
}
