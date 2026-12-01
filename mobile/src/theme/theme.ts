/**
 * CaliTrack theme tokens – single source of truth.
 * Colors are copied 1:1 from rules/design-rules.md §9 ("Natural Modernism").
 * Never hard-code hex values elsewhere in the app; import from here.
 * Do not add new colors without updating design-rules.md first.
 */
export const theme = {
  colors: {
    brand: {
      fresh: '#8FD694',
      soft: '#7DBA84',
      primary: '#77AD78',
      muted: '#6F8F72',
      deep: '#3F7048',
      charcoal: '#504B43',
    },

    background: {
      default: '#F7F8F4',
      surface: '#FFFFFF',
      secondary: '#E8EEE6',
      border: '#E4E8E1',
    },

    text: {
      primary: '#504B43',
      secondary: '#6B716B',
      disabled: '#92978F',
      inverse: '#FFFFFF',
    },

    interactive: {
      primary: '#3F7048',
      primaryText: '#FFFFFF',
      secondary: '#E8EEE6',
      secondaryText: '#504B43',
      selected: '#E8EEE6',
      focus: '#6F8F72',
    },

    nutrition: {
      calories: '#8FD694',
      protein: '#6F8F72',
      carbohydrates: '#7297A8',
      fat: '#C18D57',
      track: '#E8EEE6',
    },

    status: {
      success: '#477A50',
      warning: '#B77B32',
      error: '#B85C55',
      info: '#7297A8',
    },
  },

  /** 4-pt spacing scale. */
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },

  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    pill: 999,
  },

  /**
   * Type scale. fontFamily stays undefined until Inter is added
   * (setup/03 - Frontend.md §E); then set e.g. 'Inter-SemiBold' here only.
   */
  typography: {
    display: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
    title: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
    heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
    body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
    label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
    caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  },
} as const;

export type Theme = typeof theme;
export type TypographyVariant = keyof Theme['typography'];
