import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { font, fontSize } from '../constants/theme';

export type TabType = 'dashboard' | 'entry' | 'history' | 'tariffs' | 'analytics' | 'reports';

interface CustomTabBarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export const CustomTabBar: React.FC<CustomTabBarProps> = ({ activeTab, onSelectTab }) => {
  const { theme, t } = useApp();

  // Ввод показаний — центральная кнопка, остальные разделы по бокам
  const tabs: { id: TabType; label: string; icon: IconName; iconActive: IconName }[] = [
    { id: 'dashboard', label: t('tab.dashboard'), icon: 'home-outline', iconActive: 'home' },
    { id: 'history', label: t('tab.history'), icon: 'receipt-outline', iconActive: 'receipt' },
    { id: 'entry', label: t('tab.entry'), icon: 'add', iconActive: 'add' },
    { id: 'analytics', label: t('tab.analytics'), icon: 'bar-chart-outline', iconActive: 'bar-chart' },
    { id: 'tariffs', label: t('tab.tariffs'), icon: 'pricetags-outline', iconActive: 'pricetags' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.tabBarBg, borderTopColor: theme.tabBarBorder }]}>
      {tabs.map(tab => {
        const isActive = activeTab === tab.id;

        if (tab.id === 'entry') {
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabBtn}
              onPress={() => onSelectTab(tab.id)}
              activeOpacity={0.85}
              accessibilityLabel={tab.label}
            >
              <View style={[styles.plus, { backgroundColor: theme.primary, borderColor: theme.tabBarBg }]}>
                <Ionicons name="add" size={30} color={theme.onPrimary} />
              </View>
            </TouchableOpacity>
          );
        }

        const color = isActive ? theme.primary : theme.textMuted;
        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabBtn}
            onPress={() => onSelectTab(tab.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.indicator, isActive && { backgroundColor: theme.primary }]} />
            <Ionicons name={isActive ? tab.iconActive : tab.icon} size={23} color={color} />
            <Text
              style={[styles.tabLabel, { color, fontFamily: isActive ? font.bold : font.medium }]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 0,
    paddingBottom: 8,
    paddingHorizontal: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
  },
  // Полоска над активной вкладкой
  indicator: {
    width: 28,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    marginBottom: 7,
  },
  // Центральная кнопка приподнята над панелью
  plus: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
    marginBottom: 6,
    boxShadow: '0px 6px 14px rgba(30, 99, 240, 0.35)',
  },
  tabLabel: {
    fontSize: fontSize.xs,
  },
});
