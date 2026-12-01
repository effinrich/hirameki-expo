import { AmbientSoundType } from '../../../types'

export const DEFAULT_FOCUS_MINUTES = 10

export const AMBIENT_SOUND_TYPES: Array<AmbientSoundType> = [
  'none',
  'brown',
  'rain',
  'white'
]

export const AMBIENT_SOUND_LABELS: Record<AmbientSoundType, string> = {
  none: 'Off',
  brown: 'Brown Noise',
  rain: 'Rain',
  white: 'White Noise'
}

export const FOCUS_COMPLETE_CONFETTI = {
  particleCount: 60,
  spread: 70,
  origin: { y: 0.6 },
  colors: ['#fbbf24', '#34d399', '#818cf8', '#e879f9'],
  disableForReducedMotion: true
}
