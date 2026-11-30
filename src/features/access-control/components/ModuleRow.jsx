import React from 'react'
import { Switch } from '../../../components/ui'

/** One module with its switch. */
const ModuleRow = ({ info, checked, disabled, onChange }) => {
  const Icon = info.icon
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="h-10 w-10 shrink-0 rounded-xl bg-saffron-50 text-saffron-dark inline-flex items-center justify-center">
        {Icon && <Icon size={19} aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">{info.label}</span>
        {info.description && <span className="block text-[13px] text-ink-muted">{info.description}</span>}
      </span>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} aria-label={`${info.label} access`} />
    </li>
  )
}

export default ModuleRow
