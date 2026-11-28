import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  calculateMonthBalance,
  calculateMonthSummaries,
  formatNumber,
  getCurrentMonthKey,
  getMonthTitle,
} from '../utils/calculator';
import { HERO_GLOW, HERO_GLOW_DARK, button, buttonText, font, fontSize, radius } from '../constants/theme';

interface QuickStatsProps {
  onEnterReading: () => void;
}

interface HeroStat {
  key: string;
  label: string;
  value: string;
  /** Значение требует внимания (рост расходов, долг) */
  alert?: boolean;
}

/**
 * Главная карточка: сумма за текущий месяц и три показателя под ней —
 * динамика, сколько счетчиков сдано, сколько осталось оплатить.
 * Показатели стоят в колонках с подписями, а не россыпью ярлыков.
 */
export const QuickStats: React.FC<QuickStatsProps> = ({ onEnterReading }) => {
  const { theme, isDark, readings, payments, settings, meters, t } = useApp();

  // Период — всегда календарный текущий месяц, а не последний месяц с данными
  const currentMonthKey = getCurrentMonthKey();
  const summaries = calculateMonthSummaries(readings, t);
  const currentMonth = summaries.find(s => s.monthKey === currentMonthKey);
  const previousMonth = summaries.find(s => s.monthKey < currentMonthKey);
  const balance = calculateMonthBalance(currentMonthKey, readings, payments);
  const totalCost = currentMonth ? currentMonth.totalCost : 0;

  // Сколько счетчиков объекта уже сданы в этом месяце (считаем счетчики, а не записи)
  const enteredMetersCount = new Set(
    readings.filter(r => r.date.startsWith(currentMonthKey)).map(r => r.meterId)
  ).size;
  const totalMeters = meters.length;
  const isAllSubmitted = totalMeters > 0 && enteredMetersCount >= totalMeters;

  const reminderDay = settings.reminderDay || 25;
  const daysUntilDeadline = reminderDay - new Date().getDate();
  const showDeadline = totalMeters > 0 && !isAllSubmitted && daysUntilDeadline >= 0;

  const stats: HeroStat[] = [];
  if (currentMonth && previousMonth && previousMonth.totalCost > 0) {
    const diff = Math.round(((currentMonth.totalCost - previousMonth.totalCost) / previousMonth.totalCost) * 100);
    stats.push({
      key: 'diff',
      label: t('stats.vsPrevLabel'),
      value: `${diff > 0 ? '↑' : diff < 0 ? '↓' : ''} ${Math.abs(diff)}%`.trim(),
      alert: diff > 0,
    });
  }
  if (totalMeters > 0) {
    stats.push({
      key: 'entered',
      label: t('stats.enteredLabel'),
      value: `${Math.min(enteredMetersCount, totalMeters)} / ${totalMeters}`,
    });
  }
  if (balance.charged > 0) {
    stats.push(
      balance.due > 0
        ? { key: 'due', label: t('stats.dueLabel'), value: formatNumber(balance.due), alert: true }
        : balance.due < 0
          ? { key: 'due', label: t('stats.overpaidLabel'), value: formatNumber(-balance.due) }
          : { key: 'due', label: t('stats.paidLabel'), value: '✓' }
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.heroBg, experimental_backgroundImage: isDark ? HERO_GLOW_DARK : HERO_GLOW },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: theme.heroTextMuted }]} numberOfLines={1}>
          {t('stats.heroLabel', { month: getMonthTitle(currentMonthKey, t) })}
        </Text>
        {showDeadline && (
          <View style={[styles.deadline, { backgroundColor: theme.heroChipBg }]}>
            <Ionicons name="time-outline" size={13} color={theme.heroText} />
            <Text style={[styles.deadlineText, { color: theme.heroText }]}>
              {daysUntilDeadline === 0
                ? t('stats.deadlineTodayShort')
                : t('stats.deadlineShort', { day: reminderDay })}
            </Text>
          </View>
        )}
        {isAllSubmitted && (
          <View style={[styles.deadline, { backgroundColor: theme.heroChipBg }]}>
            <Ionicons name="checkmark-circle" size={13} color={theme.heroText} />
            <Text style={[styles.deadlineText, { color: theme.heroText }]}>{t('stats.allDone')}</Text>
          </View>
        )}
      </View>

      <View style={styles.sumRow}>
        <Text style={[styles.sum, { color: theme.heroText }]} numberOfLines={1} adjustsFontSizeToFit>
          {formatNumber(totalCost)}
        </Text>
        <Text style={[styles.currency, { color: theme.heroTextMuted }]}>{settings.currency}</Text>
      </View>

      {/* Структура затрат по ресурсам */}
      {totalCost > 0 && currentMonth && (
        <View style={[styles.breakdown, { backgroundColor: theme.heroChipBg }]}>
          {meters.map(m => {
            const cost = currentMonth.byMeter[m.type]?.cost || 0;
            if (cost <= 0) return null;
            return <View key={m.id} style={{ flex: cost, backgroundColor: m.color }} />;
          })}
        </View>
      )}

      {stats.length > 0 && (
        <View style={[styles.stats, { backgroundColor: theme.heroChipBg }]}>
          {stats.map((stat, index) => (
            <React.Fragment key={stat.key}>
              {index > 0 && <View style={styles.statDivider} />}
              <View style={styles.stat}>
                <Text style={[styles.statLabel, { color: theme.heroTextMuted }]} numberOfLines={1}>
                  {stat.label}
                </Text>
                <Text
                  style={[styles.statValue, { color: stat.alert ? HERO_ALERT : theme.heroText }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {stat.value}
                </Text>
              </View>
            </React.Fragment>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.cta} onPress={onEnterReading} activeOpacity={0.85}>
        <Ionicons name="add-circle" size={20} color={HERO_INK} />
        <Text style={[styles.ctaText, { color: HERO_INK }]}>{t('entry.title')}</Text>
      </TouchableOpacity>
    </View>
  );
};

/** Текст на белой кнопке внутри синей карточки */
const HERO_INK = '#1749C2';
/** Значение, требующее внимания (рост расходов, долг), — теплый цвет на синем фоне */
const HERO_ALERT = '#FFD27A';

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.xxl,
    padding: 18,
    gap: 14,
    marginBottom: 20,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flexShrink: 1,
    fontSize: fontSize.sm,
    fontFamily: font.medium,
  },
  deadline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  deadlineText: {
    fontSize: fontSize.xs,
    fontFamily: font.semibold,
  },
  sumRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: -4,
  },
  sum: {
    fontSize: 40,
    fontFamily: font.extrabold,
    letterSpacing: -1,
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
  currency: {
    fontSize: fontSize.md,
    fontFamily: font.semibold,
  },
  breakdown: {
    flexDirection: 'row',
    height: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
    gap: 2,
  },
  stats: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  stat: {
    flex: 1,
    paddingHorizontal: 10,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  statLabel: {
    fontSize: fontSize.xs,
    fontFamily: font.medium,
    marginBottom: 3,
  },
  statValue: {
    fontSize: fontSize.md,
    fontFamily: font.bold,
    fontVariant: ['tabular-nums'],
  },
  cta: {
    ...button.lg,
    backgroundColor: '#FFFFFF',
  },
  ctaText: {
    ...buttonText.lg,
  },
});
