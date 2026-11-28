import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { QuickStats } from '../components/QuickStats';
import { Card, IconTile, SectionHeader, useCardStyle } from '../components/ui';
import { Meter, ReadingEntry } from '../types';
import {
  formatCurrency,
  formatNumber,
  formatDate,
  getCurrentMonthKey,
  getMeterUnitLabel,
} from '../utils/calculator';
import { getMeterIcon, needsInitialReading, resolveMeterName } from '../utils/meters';
import { InitialReadingsModal } from '../components/InitialReadingsModal';
import { font, fontSize, radius } from '../constants/theme';

interface DashboardScreenProps {
  onNavigateToEntry: (selectedMeter?: Meter) => void;
  onNavigateToHistory: () => void;
  onNavigateToTariffs: () => void;
  onOpenPayments: () => void;
  onOpenReports: () => void;
  onOpenAnalytics: () => void;
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/**
 * Главный экран: карточка месяца, плитки основных действий,
 * список счетчиков со статусом «сдано / не сдано» и последние записи.
 */
export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigateToEntry,
  onNavigateToHistory,
  onNavigateToTariffs,
  onOpenPayments,
  onOpenReports,
  onOpenAnalytics,
}) => {
  const { theme, meters, readings, settings, activeProperty, t } = useApp();
  const cardStyle = useCardStyle();
  const [showInitial, setShowInitial] = useState(false);

  // readings из контекста уже отсортированы от свежих к старым
  const recentReadings = readings.slice(0, 3);
  const metersWithoutBaseline = meters.filter(m => needsInitialReading(m, readings)).length;

  const services: { key: string; label: string; icon: IconName; color: string; onPress: () => void }[] = [
    { key: 'payments', label: t('service.payments'), icon: 'wallet-outline', color: '#12A06A', onPress: onOpenPayments },
    { key: 'reports', label: t('service.reports'), icon: 'document-text-outline', color: '#7C5CFA', onPress: onOpenReports },
    { key: 'analytics', label: t('service.analytics'), icon: 'stats-chart-outline', color: theme.primary, onPress: onOpenAnalytics },
    { key: 'tariffs', label: t('service.tariffs'), icon: 'pricetags-outline', color: '#E8833A', onPress: onNavigateToTariffs },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <QuickStats onEnterReading={() => onNavigateToEntry()} />

      {/* Основные действия — плитки, как в сервисах госуслуг */}
      <View style={styles.services}>
        {services.map(service => (
          <TouchableOpacity
            key={service.key}
            style={[styles.service, cardStyle]}
            onPress={service.onPress}
            activeOpacity={0.75}
          >
            <IconTile icon={service.icon} color={service.color} size={44} />
            <Text style={[styles.serviceLabel, { color: theme.text }]} numberOfLines={2}>
              {service.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Без начальных цифр первый расход посчитался бы от нуля — просим их внести */}
      {metersWithoutBaseline > 0 && (
        <TouchableOpacity
          style={[styles.notice, { backgroundColor: theme.warning + '14' }]}
          onPress={() => setShowInitial(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="flag" size={18} color={theme.warning} />
          <View style={styles.noticeText}>
            <Text style={[styles.noticeTitle, { color: theme.text }]}>{t('initial.bannerTitle')}</Text>
            <Text style={[styles.noticeSub, { color: theme.textSecondary }]} numberOfLines={2}>
              {t('initial.bannerText', { count: metersWithoutBaseline })}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.warning} />
        </TouchableOpacity>
      )}

      <SectionHeader title={t('dashboard.metersTitle')} />

      {meters.length === 0 ? (
        <Card style={styles.emptyBox}>
          <Ionicons name="speedometer-outline" size={40} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>{t('dashboard.emptyTitle')}</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            {t('dashboard.emptyText', { property: activeProperty.name })}
          </Text>
        </Card>
      ) : (
        <Card flush style={styles.listCard}>
          {meters.map((meter, index) => (
            <MeterRow
              key={meter.id}
              meter={meter}
              latest={readings.find(r => r.meterId === meter.id)}
              first={index === 0}
              onPress={() => onNavigateToEntry(meter)}
            />
          ))}
        </Card>
      )}

      {recentReadings.length > 0 && (
        <>
          <SectionHeader
            title={t('dashboard.recentTitle')}
            action={t('dashboard.allHistory')}
            onAction={onNavigateToHistory}
          />
          <Card flush style={styles.listCard}>
            {recentReadings.map((r, idx) => {
              const meter = meters.find(m => m.id === r.meterId);
              const color = meter?.color || theme.primary;
              return (
                <View
                  key={r.id}
                  style={[
                    styles.row,
                    idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border },
                  ]}
                >
                  <IconTile icon={getMeterIcon(r.meterType) as IconName} color={color} size={38} />
                  <View style={styles.rowMain}>
                    <Text style={[styles.rowTitle, { color: theme.text }]} numberOfLines={1}>
                      {meter ? resolveMeterName(meter, t) : r.meterType}
                    </Text>
                    <Text style={[styles.rowSub, { color: theme.textSecondary }]} numberOfLines={1}>
                      {formatDate(r.date, t)} · +{formatNumber(r.consumption)} {getMeterUnitLabel(r.meterType, t)}
                    </Text>
                  </View>
                  <Text style={[styles.rowValue, { color: theme.text }]}>
                    {formatCurrency(r.cost, settings.currency)}
                  </Text>
                </View>
              );
            })}
          </Card>
        </>
      )}

      <InitialReadingsModal visible={showInitial} onClose={() => setShowInitial(false)} />
    </ScrollView>
  );
};

interface MeterRowProps {
  meter: Meter;
  latest?: ReadingEntry;
  first: boolean;
  onPress: () => void;
}

/**
 * Строка счетчика: текущее показание и статус месяца. Несданный счетчик
 * сразу предлагает действие — «Kiritish».
 */
const MeterRow: React.FC<MeterRowProps> = ({ meter, latest, first, onPress }) => {
  const { theme, t } = useApp();
  const submitted = !!latest && latest.date.startsWith(getCurrentMonthKey());
  const unit = getMeterUnitLabel(meter.type, t);

  return (
    <TouchableOpacity
      style={[styles.row, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <IconTile icon={getMeterIcon(meter.type) as IconName} color={meter.color} size={42} />
      <View style={styles.rowMain}>
        <Text style={[styles.rowTitle, { color: theme.text }]} numberOfLines={1}>
          {resolveMeterName(meter, t)}
        </Text>
        <Text style={[styles.rowSub, { color: theme.textSecondary }]} numberOfLines={1}>
          <Text style={[styles.rowReading, { color: theme.text }]}>{formatNumber(meter.currentReading)}</Text>{' '}
          {unit}
          {meter.lastReadingDate ? ` · ${formatDate(meter.lastReadingDate, t)}` : ''}
        </Text>
      </View>
      {submitted ? (
        <View style={[styles.status, { backgroundColor: theme.success + '17' }]}>
          <Ionicons name="checkmark" size={14} color={theme.success} />
          <Text style={[styles.statusText, { color: theme.success }]}>{t('dashboard.entered')}</Text>
        </View>
      ) : (
        <View style={[styles.status, { backgroundColor: theme.primary }]}>
          <Ionicons name="add" size={14} color={theme.onPrimary} />
          <Text style={[styles.statusText, { color: theme.onPrimary }]}>{t('dashboard.enterShort')}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 40,
  },
  services: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  service: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: radius.xl,
  },
  serviceLabel: {
    fontSize: fontSize.xs,
    fontFamily: font.semibold,
    textAlign: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    marginBottom: 20,
  },
  noticeText: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: fontSize.sm,
    fontFamily: font.bold,
  },
  noticeSub: {
    fontSize: fontSize.xs,
    fontFamily: font.regular,
    lineHeight: 17,
    marginTop: 2,
  },
  listCard: {
    marginBottom: 22,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowMain: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: fontSize.md,
    fontFamily: font.semibold,
  },
  rowSub: {
    fontSize: fontSize.xs,
    fontFamily: font.medium,
    marginTop: 2,
  },
  rowReading: {
    fontFamily: font.bold,
  },
  rowValue: {
    fontSize: fontSize.sm,
    fontFamily: font.bold,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
  },
  statusText: {
    fontSize: fontSize.xs,
    fontFamily: font.bold,
  },
  emptyBox: {
    alignItems: 'center',
    gap: 6,
    padding: 24,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: fontSize.md,
    fontFamily: font.bold,
  },
  emptyText: {
    fontSize: fontSize.sm,
    fontFamily: font.regular,
    textAlign: 'center',
    lineHeight: 19,
  },
});
