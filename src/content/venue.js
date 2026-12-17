// Events made in the Vaikuntham app are the temple's own (the server marks them venue: 'temple').
// They must never be mistaken for a residency's class or event, so every list shows this label.
export const TEMPLE_NAME = 'Hare Krishna Vaikuntham Temple'
export const isTempleEvent = (event) => !!event && event.venue === 'temple'
