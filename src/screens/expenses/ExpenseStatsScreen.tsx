import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { getExpenseStats } from '../../services/expenseService';

export const ExpenseStatsScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [stats, setStats] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().substring(0, 7));

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        const data = await getExpenseStats(currentMonth);
        setStats(data.byCategory);
        setTotal(data.total);
    };

    const renderBar = ({ item }: any) => {
        const percentage = total > 0 ? (item.total / total) * 100 : 0;
        return (
            <View style={{ marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Typography weight="600">{item.name}</Typography>
                    <Typography weight="600">${item.total.toFixed(2)} ({percentage.toFixed(0)}%)</Typography>
                </View>
                <View style={{ height: 10, backgroundColor: theme.border, borderRadius: 5 }}>
                    <View style={{ height: 10, borderRadius: 5, width: `${percentage}%`, backgroundColor: item.color }} />
                </View>
            </View>
        );
    };

    return (
        <ScreenWrapper>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Typography color={theme.primary}>Back</Typography>
                </TouchableOpacity>
                <Typography weight="bold" size="l">Analysis</Typography>
                <View style={{ width: 40 }} />
            </View>

            <View style={{ padding: 16 }}>
                <Typography size="xxl" weight="bold" style={{ textAlign: 'center', marginBottom: 24 }}>
                    Total: ${total.toFixed(2)}
                </Typography>

                <FlatList
                    data={stats}
                    renderItem={renderBar}
                    keyExtractor={(item) => item.name}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        alignItems: 'center',
    },
});
