import { TextStyle, ViewStyle } from 'react-native';

/**
 * Дизайн-система СКОМ.
 *
 * Стиль — спокойный «государственный сервис»: светло-серый фон, белые карточки
 * без рамок с мягкой тенью, один насыщенный синий акцент и крупные понятные
 * плитки действий. Ресурсы сохраняют свои цвета (свет — янтарный,
 * вода — бирюзовый, горячая вода — коралловый, газ — оранжевый).
 */
export interface ThemeColors {
  background: string;
  surface: string;
  surfaceLight: string;
  card: string;
  cardHover: string;
  border: string;
  borderLight: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  /** Текст и иконки поверх primary */
  onPrimary: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  tabBarBg: string;
  tabBarBorder: string;
  badgeBg: string;
  inputBg: string;
  inputBorder: string;
  /** Главная карточка с суммой — темно-синяя в обеих темах */
  heroBg: string;
  heroText: string;
  heroTextMuted: string;
  heroChipBg: string;
}

/**
 * Темная тема — графит: нейтральный почти черный фон без синевы.
 * На нем фирменные бирюзовый акцент и цвета ресурсов выглядят чище.
 */
export const DarkTheme: ThemeColors = {
  background: '#0E1014',
  surface: '#0E1014',
  surfaceLight: '#1E2229',
  card: '#171A20',
  cardHover: '#1E2229',
  border: '#242830',
  borderLight: '#2E333C',
  text: '#F2F4F7',
  textSecondary: '#A3AAB7',
  textMuted: '#6B7280',
  primary: '#5B93FF',
  primaryLight: '#8DB4FF',
  primaryDark: '#3F7AF0',
  onPrimary: '#0B1220',
  success: '#3DD68C',
  warning: '#FFB547',
  danger: '#FF6B72',
  info: '#5B93FF',
  tabBarBg: '#171A20',
  tabBarBorder: '#242830',
  badgeBg: 'rgba(91, 147, 255, 0.14)',
  inputBg: '#12151A',
  inputBorder: '#2E333C',
  heroBg: '#1B3A7A',
  heroText: '#FFFFFF',
  heroTextMuted: 'rgba(255, 255, 255, 0.72)',
  heroChipBg: 'rgba(255, 255, 255, 0.12)',
};

export const LightTheme: ThemeColors = {
  background: '#F2F4F7',
  surface: '#F2F4F7',
  surfaceLight: '#EDF0F5',
  card: '#FFFFFF',
  cardHover: '#F7F8FA',
  border: '#E8EBF0',
  borderLight: '#DDE2EA',
  text: '#111827',
  textSecondary: '#5B6474',
  textMuted: '#959DAB',
  primary: '#1E63F0',
  primaryLight: '#5B8CF5',
  primaryDark: '#174FC4',
  onPrimary: '#FFFFFF',
  success: '#12A06A',
  warning: '#D97706',
  danger: '#E5484D',
  info: '#1E63F0',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E8EBF0',
  badgeBg: 'rgba(30, 99, 240, 0.08)',
  inputBg: '#FFFFFF',
  inputBorder: '#DDE2EA',
  heroBg: '#1E63F0',
  heroText: '#FFFFFF',
  heroTextMuted: 'rgba(255, 255, 255, 0.78)',
  heroChipBg: 'rgba(255, 255, 255, 0.16)',
};

/** Текст и иконки поверх ярких цветов (белая кнопка, янтарь, цвета ресурсов) */
export const INK_ON_BRIGHT = '#111317';

/** Затемнение под модальными окнами */
export const OVERLAY_BG = 'rgba(0, 0, 0, 0.4)';

/**
 * Фон главной карточки: синий градиент с мягким световым пятном.
 * Поверх heroBg, который остается запасным цветом.
 */
export const HERO_GLOW =
  'radial-gradient(circle at 100% 0%, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 45%), ' +
  'linear-gradient(135deg, rgba(64, 132, 255, 1) 0%, rgba(24, 82, 214, 1) 100%)';

export const HERO_GLOW_DARK =
  'radial-gradient(circle at 100% 0%, rgba(120, 170, 255, 0.25) 0%, rgba(120, 170, 255, 0) 50%), ' +
  'linear-gradient(135deg, rgba(36, 76, 160, 1) 0%, rgba(20, 44, 100, 1) 100%)';

/**
 * Мягкая тень белых карточек. В светлой теме карточки отделяются от фона
 * тенью, а не рамкой; в темной теме тень не видна — там работает цвет карточки.
 */
export const CARD_SHADOW = '0px 2px 12px rgba(16, 24, 40, 0.06)';

/** Начертания шрифта Onest: кириллица и узбекская латиница */
export const font = {
  regular: 'Onest_400Regular',
  medium: 'Onest_500Medium',
  semibold: 'Onest_600SemiBold',
  bold: 'Onest_700Bold',
  extrabold: 'Onest_800ExtraBold',
} as const;

/** Шкала размеров текста — других размеров в интерфейсе нет */
export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 36,
} as const;

/** Радиусы скругления */
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

/**
 * Размеры кнопок. Цвета задаются на месте из темы:
 * основная — primary + onPrimary, второстепенная — surfaceLight + text.
 */
export const button: Record<'lg' | 'md' | 'sm' | 'icon', ViewStyle> = {
  /** Главное действие экрана: «Сохранить», «Внести показание» */
  lg: {
    height: 52,
    borderRadius: radius.lg,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  /** Второстепенные действия в формах */
  md: {
    height: 46,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  /** Компактные действия в заголовках и карточках */
  sm: {
    height: 36,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  /** Квадратная кнопка с иконкой */
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export const buttonText: Record<'lg' | 'md' | 'sm', TextStyle> = {
  lg: { fontSize: fontSize.md, fontFamily: font.bold },
  md: { fontSize: fontSize.sm, fontFamily: font.semibold },
  sm: { fontSize: fontSize.sm, fontFamily: font.semibold },
};
