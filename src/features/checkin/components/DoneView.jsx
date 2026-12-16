import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import Panel from './Panel'
import ClassCard from './ClassCard'

const DoneView = ({ result, tz }) => {
  const already = result.status === 'already-marked'
  return (
    <Panel icon={CheckCircle2} tone="green" title={already ? 'You are already marked present' : 'You are marked present!'}>
      <p className="mb-4 text-center text-[15px] text-ink-soft">
        {already ? `Hare Krishna, ${result.firstName}. Nothing more to do.` : `Hare Krishna, ${result.firstName}! Thank you for coming.`}
      </p>
      {result.isVisitor && (
        <p className="mb-4 rounded-xl bg-saffron-50 px-4 py-2.5 text-center text-[13px] text-saffron-dark">
          Welcome, visitor{result.residency?.name ? ` at ${result.residency.name}` : ''}! Your own residency is unchanged.
        </p>
      )}
      <ClassCard cls={result.session} tz={tz} />
    </Panel>
  )
}

export default DoneView
