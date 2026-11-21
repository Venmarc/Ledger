export const CATEGORY_PALETTE = [
  '#38BDF8',
  '#F97316',
  '#22C55E',
  '#A78BFA',
  '#FB923C',
  '#34D399',
  '#F472B6',
  '#60A5FA',
  '#FBBF24',
  '#2DD4BF',
  '#E879F9',
  '#94A3B8',
] as const

export type CategoryPaletteColor = (typeof CATEGORY_PALETTE)[number]

export const DEFAULT_CATEGORY_COLOR: CategoryPaletteColor = '#38BDF8'

export const CATEGORY_ICON_OPTIONS = [
  { id: 'circle', label: 'General' },
  { id: 'car', label: 'Transport' },
  { id: 'utensils', label: 'Food' },
  { id: 'home', label: 'Home' },
  { id: 'smartphone', label: 'Data' },
  { id: 'zap', label: 'Power' },
  { id: 'graduation-cap', label: 'School' },
  { id: 'shopping-cart', label: 'Shop' },
  { id: 'heart-pulse', label: 'Health' },
  { id: 'briefcase', label: 'Work' },
  { id: 'gift', label: 'Gift' },
  { id: 'wallet', label: 'Money' },
] as const
