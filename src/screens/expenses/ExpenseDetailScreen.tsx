import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert, Animated, StatusBar } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { deleteExpense } from '../../services/expenseService';
import { useTranslation } from 'react-i18next';

export const ExpenseDetailScreen = ({ route, navigation }: any) => {
    const { expense } = route.params;
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();

    // Animation refs
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleDelete = () => {
        Alert.alert(
            t('expenses.deleteTitle') || "Delete Expense",
            t('expenses.deleteConfirm') || "Are you sure you want to delete this expense?",
            [
                { text: t('common.cancel'), style: "cancel" },
                {
                    text: t('common.delete'),
                    style: "destructive",
                    onPress: async () => {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        await deleteExpense(expense.id);
                        navigation.goBack();
                    }
                }
            ]
        );
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor="transparent" translucent />

            {/* Header Gradient Background */}
            <LinearGradient
                colors={[theme.primary, theme.secondary]}
                style={styles.headerBackground}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            {/* Custom Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.headerButton}
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back-outline" size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <Typography weight="bold" size="xl" color="#FFFFFF">{t('expenses.details') || 'Details'}</Typography>

                <TouchableOpacity
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); handleDelete(); }}
                    style={[styles.headerButton, { backgroundColor: 'rgba(255,59,48,0.2)' }]}
                    activeOpacity={0.7}
                >
                    <Ionicons name="trash-outline" size={22} color="#FFFFFF" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Main Card */}
                <Animated.View
                    style={[
                        styles.mainCard,
                        {
                            backgroundColor: theme.card,
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                            shadowColor: theme.shadow,
                        }
                    ]}
                >
                    {/* Category Icon */}
                    <View style={[styles.iconContainer, { backgroundColor: (expense.category_color || theme.primary) + '15' }]}>
                        <Ionicons
                            name={(expense.category_icon || 'receipt-outline') as any}
                            size={40}
                            color={expense.category_color || theme.primary}
                        />
                    </View>

                    <Typography size="s" color={theme.textSecondary} style={{ marginTop: 12 }}>
                        {expense.category_name || t('expenses.expense')}
                    </Typography>

                    <Typography size="xxxl" weight="bold" color={theme.error} style={{ marginVertical: 8 }}>
                        ${expense.amount.toFixed(2)}
                    </Typography>

                    <View style={[styles.divider, { backgroundColor: theme.border }]} />

                    {/* Details Grid */}
                    <View style={styles.detailsGrid}>
                        <View style={styles.detailRow}>
                            <View style={styles.detailItem}>
                                <Typography size="s" color={theme.textSecondary}>{t('expenses.date') || 'Date'}</Typography>
                                <View style={styles.detailValueRow}>
                                    <Ionicons name="calendar-outline" size={16} color={theme.text} />
                                    <Typography weight="600" style={{ marginLeft: 8 }}>{expense.date}</Typography>
                                </View>
                            </View>
                            <View style={styles.detailItem}>
                                <Typography size="s" color={theme.textSecondary}>{t('expenses.time') || 'Time'}</Typography>
                                <View style={styles.detailValueRow}>
                                    <Ionicons name="time-outline" size={16} color={theme.text} />
                                    <Typography weight="600" style={{ marginLeft: 8 }}>--:--</Typography>
                                </View>
                            </View>
                        </View>

                        <View style={[styles.detailRow, { marginTop: 24 }]}>
                            <View style={styles.detailItem}>
                                <Typography size="s" color={theme.textSecondary}>{t('expenses.paymentMode') || 'Payment Mode'}</Typography>
                                <View style={styles.detailValueRow}>
                                    <Ionicons name="card-outline" size={16} color={theme.text} />
                                    <Typography weight="600" style={{ marginLeft: 8 }}>{expense.payment_mode || 'Cash'}</Typography>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Note Section */}
                    {expense.note ? (
                        <View style={[styles.noteContainer, { backgroundColor: theme.background }]}>
                            <Typography size="s" color={theme.textSecondary} style={{ marginBottom: 8 }}>{t('expenses.note') || 'Note'}</Typography>
                            <Typography style={{ lineHeight: 22 }}>"{expense.note}"</Typography>
                        </View>
                    ) : null}

                </Animated.View>
            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 250, // Covers top part
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60, // approximate status bar
        paddingBottom: 20,
        zIndex: 10,
    },
    headerButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 20,
        paddingTop: 10,
        paddingBottom: 40,
    },
    mainCard: {
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        // shadowColor: theme.shadow, // Moved inline
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
        minHeight: 400,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    divider: {
        width: '100%',
        height: 1,
        // backgroundColor: theme.border, // Moved inline
        marginVertical: 24,
    },
    detailsGrid: {
        width: '100%',
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    detailItem: {
        flex: 1,
    },
    detailValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    noteContainer: {
        width: '100%',
        padding: 16,
        borderRadius: 16,
        marginTop: 24,
    }
});
