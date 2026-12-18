import React from 'react'
import { Mail, Phone } from 'lucide-react'
import Card from '../../../../components/ui/Card'
import { cn } from '../../../../lib/utils'
import { formatINR, formatStamp, toInt } from '../../lib/format'
import { payMeta } from '../../lib/payments'
import { regStatusOf } from '../../lib/registrations'
import { PayChip, RegStatusBadge } from '../StatusBadges'
import RegistrationActions from './RegistrationActions'
import RegistrationDetails from './RegistrationDetails'

const COLUMNS = ['FOLK member', 'FOLK guide', 'Yatra', 'Total', 'Paid', 'Pending', 'Status', 'Actions']
const NUM = new Set(['Total', 'Paid', 'Pending'])

/** The reconciliation table, from xl up. */
const RegistrationsTable = ({ registrations, resolve, busyId, noteOpen, actions, cash }) => (
  <Card padded={false} className="hidden overflow-hidden min-[1600px]:block">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1000px]">
        <thead>
          <tr className="border-b border-line bg-paper text-left text-[12px] font-semibold uppercase tracking-label text-ink-muted">
            {COLUMNS.map((c, i) => (
              <th key={c} scope="col" className={cn('px-3 py-3.5', i === 0 && 'pl-5', NUM.has(c) && 'text-right', i === COLUMNS.length - 1 && 'pr-5 text-right')}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">
          {registrations.map((reg) => {
            const pay = resolve(reg)
            const busy = busyId === reg.id
            const status = regStatusOf(reg)
            const expanded = noteOpen === reg.id
            const hasDetail = expanded || reg.travellerNotes || reg.emergencyContact || reg.staffNotes || pay.cashDone || pay.orderId
            return (
              <React.Fragment key={reg.id}>
                <tr className="align-top transition-colors hover:bg-paper/70">
                  <td className="py-4 pl-5 pr-3">
                    <div className="flex min-w-[150px] max-w-[260px] items-start gap-2.5 user-text-box">
                      <span className={cn('mt-0.5 w-1 self-stretch shrink-0 rounded-full', payMeta(pay.state).dot)} aria-hidden="true" />
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-[15px] font-semibold text-ink user-text">{reg.userName || 'FOLK member'}</p>
                        {reg.userPhone && <p className="flex items-center gap-1.5 text-[13px] text-ink-muted"><Phone size={12} className="shrink-0" /> <span className="user-text">{reg.userPhone}</span></p>}
                        {reg.userEmail && <p className="flex items-center gap-1.5 text-[13px] text-ink-muted"><Mail size={12} className="shrink-0" /> <span className="user-text">{reg.userEmail}</span></p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <p className={cn('min-w-[90px] max-w-[150px] text-[14px] user-text', reg._guideName ? 'font-semibold text-ink-soft' : 'text-ink-muted')}>{reg._guideName || 'No guide yet'}</p>
                  </td>
                  <td className="px-3 py-4">
                    <div className="min-w-[120px] max-w-[200px] user-text-box">
                      <p className="text-[14px] font-semibold text-ink-soft user-text">{reg.tripTitle || '—'}</p>
                      <p className="text-[12px] text-ink-muted">{toInt(reg.seats) || 1} seat{(toInt(reg.seats) || 1) === 1 ? '' : 's'} · {formatStamp(reg.createdAt)}</p>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-right text-[15px] font-semibold text-ink">{formatINR(pay.total)}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-right text-[15px] font-semibold text-emerald-700">
                    {formatINR(pay.paid)}
                    <span className="ml-auto mt-1 block max-w-[120px] whitespace-normal text-[11px] font-medium leading-tight text-ink-muted">{pay.onlineAmount > 0 ? `${formatINR(pay.onlineAmount)} online` : ''}{pay.onlineAmount > 0 && pay.cashAmount > 0 ? ' · ' : ''}{pay.cashAmount > 0 ? `${formatINR(pay.cashAmount)} offline` : ''}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-right">
                    <span className={cn('text-[15px] font-semibold', pay.balance > 0 ? 'text-orange-600' : 'text-ink-muted')}>{pay.balance > 0 ? formatINR(pay.balance) : '—'}</span>
                    <span className="ml-auto mt-1.5 block h-1.5 w-20 overflow-hidden rounded-full bg-paper-dark" aria-hidden="true"><span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pay.total > 0 ? Math.min(100, Math.round((pay.paid / pay.total) * 100)) : 0}%` }} /></span>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-col items-start gap-1.5">
                      <RegStatusBadge status={status} />
                      <PayChip pay={pay} />
                    </div>
                  </td>
                  <td className="py-4 pl-3 pr-5">
                    <div className="flex flex-wrap items-center justify-end gap-1.5 max-w-[240px] ml-auto">
                      <RegistrationActions reg={reg} pay={pay} status={status} expanded={expanded} busy={busy} actions={actions} cash={cash} compact />
                    </div>
                  </td>
                </tr>
                {hasDetail && (
                  <tr className="bg-paper/60">
                    <td colSpan={COLUMNS.length} className="px-5 pb-4">
                      <RegistrationDetails reg={reg} pay={pay} expanded={expanded} busy={busy} actions={actions} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  </Card>
)

export default RegistrationsTable
