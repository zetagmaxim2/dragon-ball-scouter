// Where each portrait goes in its box. The API's pictures share no framing: one fighter raises a
// sword above his head, another is mostly head, a third is drawn small. So each face was measured
// once, and fighter-card.css puts them all on the same line, at about the same size.

/** The picture's height, in % of the card's, and the centre of the face, in % of the picture. */
type Framing = readonly [height: number, faceX: number, faceY: number]

/** For a fighter that isn't measured (added to the API later): right for a standing figure. */
const STANDING: Framing = [120, 50, 14]

const FRAMINGS: Readonly<Record<number, Framing>> = {
  1: [118, 48, 16], // Goku
  2: [118, 54, 20], // Vegeta
  3: [141, 46, 9], // Piccolo
  4: [115, 47, 10], // Bulma
  5: [108, 41, 11], // Freezer
  6: [114, 48, 11], // Zarbon
  7: [102, 50, 13], // Dodoria
  8: [129, 50, 8], // Ginyu
  9: [141, 34, 16], // Celula
  10: [114, 41, 19], // Gohan
  11: [93, 54, 13], // Krillin
  12: [138, 51, 8], // Tenshinhan
  13: [110, 50, 29], // Yamcha
  14: [107, 50, 12], // Chi-Chi
  15: [116, 42, 25], // Gotenks
  16: [97, 47, 23], // Trunks
  17: [112, 51, 11], // Master Roshi
  18: [108, 57, 31], // Bardock
  19: [115, 44, 16], // Launch
  20: [114, 42, 15], // Mr. Satan
  21: [88, 50, 21], // Dende
  22: [104, 48, 24], // Android 17
  23: [138, 43, 22], // Android 16
  24: [115, 58, 15], // Android 19
  25: [127, 44, 15], // Android 20 (Dr. Gero)
  26: [137, 50, 11], // Android 13
  27: [143, 49, 13], // Android 14
  28: [134, 50, 34], // Android 15
  29: [132, 48, 27], // Nail
  30: [114, 50, 18], // Raditz
  31: [113, 48, 32], // Babidi
  32: [132, 52, 15], // Majin Buu
  33: [138, 49, 17], // Bills
  34: [149, 54, 15], // Whis
  35: [91, 50, 19], // Zeno
  37: [122, 55, 20], // Kibito-Shin
  38: [136, 50, 7], // Jiren
  39: [115, 51, 14], // Toppo
  40: [140, 45, 18], // Dyspo
  42: [132, 53, 15], // Marcarita 
  43: [135, 43, 8], // Vermoudh
  44: [107, 45, 13], // Grand Priest 
  63: [132, 52, 26], // Kaio del norte (Kaito)
  64: [108, 57, 21], // Android 18
  65: [130, 65, 17], // Gogeta
  66: [120, 51, 23], // Vegetto
  67: [105, 46, 23], // Janemba
  68: [123, 62, 14], // Broly
  69: [110, 47, 21], // Kaio del Sur
  70: [104, 51, 27], // Kaio del este
  71: [100, 47, 27], // Kaio del Oeste
  72: [107, 45, 22], // Gran Kaio
  73: [127, 40, 25], // Kaio-shin del Este
  74: [106, 52, 34], // Kaio-shin del Norte
  75: [110, 51, 30], // Kaio-shin del Sur
  76: [127, 47, 21], // Kaio-shin del Oeste
  77: [133, 50, 27], // Gran Kaio-shin
  78: [127, 51, 15], // Kibito
}

/** The custom properties fighter-card.css needs to place a fighter's portrait. */
export function portraitFraming(fighterId: number) {
  const [height, faceX, faceY] = FRAMINGS[fighterId] ?? STANDING
  return { '--fc-height': height, '--fc-face-x': faceX, '--fc-face-y': faceY }
}

/** Celula's last transformation is drawn much smaller than all the others. */
const SUPER_PERFECT_FORM = 21

/** Transformations fill their box from the top (see FighterPage.vue). Only the small one needs more. */
export function transformationFraming(transformationId: number) {
  return transformationId === SUPER_PERFECT_FORM ? { scale: 1.5, transformOrigin: '50% 46%' } : undefined
}
