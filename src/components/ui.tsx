import React from 'react';
import { StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { CARD_SHADOW, font, fontSize, radius } from '../constants/theme';

/**
 * Базовые элементы интерфейса. Карточки и заголовки разделов выглядят
 * одинаково на всех экранах: меняется тема — меняется везде.
 */

/** Оформление карточки для текущей темы: тень в светлой, тонкая рамка в темной */
export function useCardStyle(): ViewStyle {
  const { theme, isDark } = useApp();
  return isDark
    ? { backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }
    : { backgroundColor: theme.card, boxShadow: CARD_SHADOW };
}

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Без внутренних отступов — для списков строк во всю ширину */
  flush?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, style, flush }) => {
  const cardStyle = useCardStyle();
  return <View style={[styles.card, !flush && styles.cardPadding, cardStyle, style]}>{children}</View>;
};

interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, action, onAction }) => {
  const { theme } = useApp();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
      {action && onAction && (
        <TouchableOpacity onPress={onAction} style={styles.sectionAction} hitSlop={8} activeOpacity={0.7}>
          <Text style={[styles.sectionActionText, { color: theme.primary }]}>{action}</Text>
          <Ionicons name="chevron-forward" size={16} color={theme.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface IconTileProps {
  icon: IconName;
  color: string;
  size?: number;
}

/** Иконка в скругленном квадрате с мягкой подложкой цвета иконки */
export const IconTile: React.FC<IconTileProps> = ({ icon, color, size = 40 }) => (
  <View
    style={[
      styles.iconTile,
      { width: size, height: size, borderRadius: size * 0.3, backgroundColor: color + '1A' },
    ]}
  >
    <Ionicons name={icon} size={Math.round(size * 0.5)} color={color} />
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
  },
  cardPadding: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontFamily: font.bold,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  sectionActionText: {
    fontSize: fontSize.sm,
    fontFamily: font.semibold,
  },
  iconTile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
