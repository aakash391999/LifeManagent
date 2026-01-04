import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { useFocusEffect } from '@react-navigation/native';
import { getExpenseStats } from '../../services/expenseService';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Icon } from '../../components/ui/Icon';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export default function ExpenseAnalyticsScreen({ navigation }: any) {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [stats, setStats] = useState<{ byCategory: any[], total: number } | null>(null);
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

    const loadStats = async () => {
        const data = await getExpenseStats(month);
        setStats(data);
    };

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [month])
    );

    const pieData = stats?.byCategory.map((item) => ({
        name: item.name,
        population: item.total,
        color: item.color,
        legendFontColor: theme.text,
        legendFontSize: 12,
    })) || [];

    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Typography weight="700" size="xl">{t('expenses.analytics_title', { defaultValue: 'Analytics' })}</Typography>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.monthSelector}>
                    <Typography>{month}</Typography>
                    {/* Placeholder for month picker */}
                </View>

                {stats && (
                    <>
                        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <Typography weight="700" size="l" style={{ marginBottom: 16 }}>{t('expenses.spending_breakdown', { defaultValue: 'Spending Breakdown' })}</Typography>
                            <PieChart
                                data={pieData}
                                width={width - SPACING.l * 2 - 32}
                                height={220}
                                chartConfig={{
                                    backgroundColor: theme.card,
                                    backgroundGradientFrom: theme.card,
                                    backgroundGradientTo: theme.card,
                                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                                }}
                                accessor="population"
                                backgroundColor="transparent"
                                paddingLeft="15"
                                absolute
                            />
                        </View>

                        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, marginTop: 16 }]}>
                            <Typography weight="700" size="l" style={{ marginBottom: 8 }}>{t('expenses.total_spent', { defaultValue: 'Total Spent' })}</Typography>
                            <Typography weight="800" size="xxl" color={theme.error}>${stats.total.toFixed(2)}</Typography>
                        </View>
                    </>
                )}
            </ScrollView>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
        paddingTop: 10,
        paddingBottom: 20,
    },
    backButton: {
        padding: 8,
    },
    content: {
        padding: SPACING.l,
    },
    monthSelector: {
        alignItems: 'center',
        marginBottom: 20,
    },
    card: {
        borderRadius: BORDER_RADIUS.l,
        padding: 16,
        borderWidth: 1,
        alignItems: 'center',
    },
});
