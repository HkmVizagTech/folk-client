import React from 'react'
import ResidencyView from '../residencies/ResidencyView'

/** "My residency": the signed-in member's own residency. The server only answers for the one they belong to. */
const MyResidency = ({ residencyId }) => <ResidencyView residencyId={residencyId} />

export default MyResidency
