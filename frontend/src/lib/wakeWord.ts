/** Spellings of "Ultron" that speech-to-text writes, in Latin and Devanagari letters. */
export const WAKE =
  /(?:\b(ultron|ultrons|ultran|altron|alltron|all tron|ul tron|ultra on)\b|(?:अल्ट्रॉन|अल्ट्रान|उल्ट्रॉन|उल्ट्रान|ऑल्ट्रॉन|अल्ट्रा ऑन))/i;

/** What is left after the wake word; '' when the user said only the name. */
export const afterWake = (said: string): string =>
  said.replace(new RegExp(`^.*?${WAKE.source}[,.!?]?\\s*`, 'i'), '').trim();
