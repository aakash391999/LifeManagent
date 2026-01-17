import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Animated,
    StatusBar,
    Platform,
    Dimensions,
    ScrollView,
    Easing
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { GlassCard } from '../../components/ui/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { getExpenses, getExpenseStats, seedExpenseCategories, Expense } from '../../services/expenseService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { SPACING } from '../../constants/theme';

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = height * 0.35;
const EXPENSE_ITEM_HEIGHT = 100;

const ExpenseItem = ({ item, index, navigation, categories, theme, isDark, t }: any) => {
    const categoryColor = item.category_color || categories.find((c: any) => item.category_name?.toLowerCase().includes(c.id))?.color || theme.primary;
    const entryAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(entryAnim, {
            toValue: 1,
            delay: index * 40,
            useNativeDriver: true,
            tension: 50,
            friction: 8
        }).start();
    }, []);

    const categoryIcon = categories.find((c: any) =>
        item.category_name?.toLowerCase().includes(c.id) ||
        item.note?.toLowerCase().includes(c.id)
    )?.icon || 'receipt-outline';

    return (
        <Animated.View style={{
            opacity: entryAnim,
            transform: [{ scale: entryAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }, { translateY: entryAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }]
        }}>
            <TouchableOpacity
                activeOpacity={0.9}
                style={styles.itemTouchable}
                onPress={() => {
                    Haptics.selectionAsync();
                    navigation.navigate('ExpenseDetail', { expense: item });
                }}
            >
                <GlassCard intensity={isDark ? 8 : 15} style={styles.itemCard}>
                    <View style={styles.itemCardInner}>
                        <View style={styles.itemLeftContent}>
                            <View style={[styles.iconContainer, { backgroundColor: categoryColor + '15' }]}>
                                <LinearGradient
                                    colors={[categoryColor, categoryColor + 'CC']}
                                    style={styles.iconCircle}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Ionicons name={categoryIcon as any} size={22} color="#FFFFFF" />
                                </LinearGradient>
                            </View>

                            <View style={styles.itemMainInfo}>
                                <Typography weight="700" size="m" color={theme.text} numberOfLines={1}>
                                    {item.note || item.category_name || t('expenses.expense')}
                                </Typography>
                                <View style={styles.itemSubInfo}>
                                    <Typography size="xs" color={theme.textSecondary} weight="600">
                                        {item.date}
                                    </Typography>
                                    <View style={[styles.bullet, { backgroundColor: theme.textSecondary + '40' }]} />
                                    <Typography size="xs" color={categoryColor} weight="800">
                                        {(item.category_name || 'General').toUpperCase()}
                                    </Typography>
                                </View>
                            </View>
                        </View>

                        <View style={styles.itemRightContent}>
                            <Typography weight="800" size="l" color={theme.text} style={styles.amountText}>
                                -${item.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                            </Typography>
                            <View style={[styles.chevronBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}>
                                <Ionicons name="chevron-forward" size={14} color={theme.textSecondary} />
                            </View>
                        </View>
                    </View>

                    {/* Decorative side bar */}
                    <View style={[styles.categoryBar, { backgroundColor: categoryColor }]} />
                </GlassCard>
            </TouchableOpacity>
        </Animated.View>
    );
};

export const ExpenseListScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState(0);
    const [filter, setFilter] = useState<'month' | 'all'>('month');
    const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().substring(0, 7));
    const [refreshing, setRefreshing] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scrollY = useRef(new Animated.Value(0)).current;
    const statsScale = useRef(new Animated.Value(0.95)).current;

    const headerTranslateY = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [0, -40],
        extrapolate: 'clamp'
    });

    const categories = [
        { id: 'all', name: t('expenses.categories.all'), icon: 'apps-outline', color: theme.primary },
        { id: 'food', name: t('expenses.categories.food'), icon: 'restaurant-outline', color: theme.error },
        { id: 'shopping', name: t('expenses.categories.shopping'), icon: 'cart-outline', color: '#8B5CF6' },
        { id: 'transport', name: t('expenses.categories.transport'), icon: 'car-outline', color: '#3B82F6' },
        { id: 'entertainment', name: t('expenses.categories.entertainment'), icon: 'game-controller-outline', color: '#10B981' },
        { id: 'bills', name: t('expenses.categories.bills'), icon: 'receipt-outline', color: '#F59E0B' },
        { id: 'health', name: t('expenses.categories.health'), icon: 'medkit-outline', color: '#EC4899' },
    ];

    const loadData = async () => {
        setRefreshing(true);
        try {
            await seedExpenseCategories();
            const monthParam = filter === 'month' ? currentMonth : undefined;
            const data = await getExpenses(monthParam);
            const stats = await getExpenseStats(currentMonth);

            setExpenses(data);
            setMonthlyTotal(stats.total);

            Animated.spring(statsScale, {
                toValue: 1,
                useNativeDriver: true,
                tension: 50,
                friction: 7
            }).start();
        } catch (error) {
            console.error(error);
        } finally {
            setRefreshing(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }).start();
            loadData();
        }, [filter])
    );

    const filteredExpenses = selectedCategory && selectedCategory !== 'all'
        ? expenses.filter(e => e.category_name?.toLowerCase().includes(selectedCategory.toLowerCase()))
        : expenses;

    const stats = {
        count: filteredExpenses.length,
        total: filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
        avg: filteredExpenses.length > 0 ? filteredExpenses.reduce((sum, e) => sum + e.amount, 0) / filteredExpenses.length : 0
    };

    const renderExpenseItem = ({ item, index }: { item: Expense; index: number }) => (
        <ExpenseItem
            item={item}
            index={index}
            navigation={navigation}
            categories={categories}
            theme={theme}
            isDark={isDark}
            t={t}
        />
    );

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            {/* Premium Header */}
            <Animated.View
                style={[
                    styles.headerBackground,
                    {
                        transform: [{ translateY: headerTranslateY }],
                        height: HEADER_HEIGHT
                    }
                ]}
            >
                <LinearGradient
                    colors={[theme.primary, theme.primaryLight || theme.primary]}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.floatingCircles}>
                        <View style={[styles.circle, styles.circle1]} />
                        <View style={[styles.circle, styles.circle2]} />
                    </View>

                    <View style={styles.headerContent}>
                        <View style={styles.topNav}>
                            <TouchableOpacity
                                onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}
                                style={styles.navButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.navButtonGradient}
                                >
                                    <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
                                </LinearGradient>
                            </TouchableOpacity>
                            <Typography weight="800" size="l" color="#FFFFFF" style={styles.headerTitle}>
                                {t('expenses.title')}
                            </Typography>
                            <TouchableOpacity
                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); navigation.navigate('ExpenseAnalytics'); }}
                                style={styles.navButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.navButtonGradient}
                                >
                                    <Ionicons name="bar-chart-outline" size={22} color="#FFFFFF" />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        {/* Stats Card */}
                        <Animated.View style={[styles.statsCard, { transform: [{ scale: statsScale }], opacity: fadeAnim }]}>
                            <GlassCard intensity={20} style={styles.statsCardContent}>
                                <View style={styles.statsHeader}>
                                    <View style={styles.statsMeta}>
                                        <Typography size="s" color="rgba(255,255,255,0.8)" weight="700">
                                            {filter === 'month' ? t('expenses.total.month') : t('expenses.total.all')}
                                        </Typography>
                                        <View style={styles.amountBox}>
                                            <Typography weight="800" size="xxxl" color="#FFFFFF" style={{ fontSize: 36 }}>
                                                ${monthlyTotal.toFixed(0)}
                                            </Typography>
                                            <Typography size="m" weight="600" color="rgba(255,255,255,0.6)" style={{ marginBottom: 4 }}>
                                                .{(monthlyTotal % 1).toFixed(2).substring(2)}
                                            </Typography>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFilter(filter === 'month' ? 'all' : 'month'); }}
                                        activeOpacity={0.7}
                                        style={styles.filterToggle}
                                    >
                                        <Ionicons name="calendar-outline" size={20} color="#FFFFFF" />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.statsRow}>
                                    <View style={styles.miniStat}>
                                        <Ionicons name="receipt-outline" size={16} color="rgba(255,255,255,0.7)" />
                                        <View style={{ marginLeft: 8 }}>
                                            <Typography size="l" weight="800" color="#FFFFFF">{stats.count}</Typography>
                                            <Typography size="xs" color="rgba(255,255,255,0.6)" weight="600">{t('expenses.stats.transactions')}</Typography>
                                        </View>
                                    </View>
                                    <View style={styles.vDivider} />
                                    <View style={styles.miniStat}>
                                        <Ionicons name="cash-outline" size={16} color="rgba(255,255,255,0.7)" />
                                        <View style={{ marginLeft: 8 }}>
                                            <Typography size="l" weight="800" color="#FFFFFF">${stats.avg.toFixed(0)}</Typography>
                                            <Typography size="xs" color="rgba(255,255,255,0.6)" weight="600">{t('expenses.stats.average')}</Typography>
                                        </View>
                                    </View>
                                </View>
                            </GlassCard>
                        </Animated.View>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* Main Content */}
            <Animated.FlatList
                data={filteredExpenses}
                renderItem={renderExpenseItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={[
                    styles.listContainer,
                    filteredExpenses.length === 0 && { flex: 1 }
                ]}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor={theme.primary} />
                }
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles.catTab,
                                        selectedCategory === cat.id && { backgroundColor: theme.primary, borderColor: theme.primary }
                                    ]}
                                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedCategory(selectedCategory === cat.id ? null : cat.id); }}
                                >
                                    <Ionicons name={cat.icon as any} size={16} color={selectedCategory === cat.id ? '#FFFFFF' : theme.textSecondary} />
                                    <Typography size="s" weight="600" color={selectedCategory === cat.id ? '#FFFFFF' : theme.textSecondary} style={{ marginLeft: 8 }}>
                                        {cat.name}
                                    </Typography>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={styles.actionRow}>
                            <Typography weight="800" size="xl" color={theme.text}>
                                {t('expenses.recent')}
                            </Typography>
                            <TouchableOpacity
                                style={styles.addBtn}
                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); navigation.navigate('AddExpense'); }}
                            >
                                <LinearGradient colors={['#EF4444', '#F59E0B']} style={styles.addGradient}>
                                    <Ionicons name="add" size={20} color="#FFFFFF" />
                                    <Typography weight="700" size="s" color="#FFFFFF" style={{ marginLeft: 6 }}>
                                        {t('expenses.newExpense')}
                                    </Typography>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconBox}>
                            <Ionicons name="receipt-outline" size={48} color="#4F46E5" />
                        </View>
                        <Typography weight="800" size="xl" color={theme.text} style={{ marginTop: 24 }}>
                            {t('expenses.empty.title')}
                        </Typography>
                        <Typography weight="500" size="m" color={theme.textSecondary} align="center" style={{ marginTop: 12, paddingHorizontal: 40 }}>
                            {t('expenses.empty.subtitle')}
                        </Typography>
                        <TouchableOpacity
                            style={styles.emptyAction}
                            onPress={() => navigation.navigate('AddExpense')}
                        >
                            <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.emptyActionGradient}>
                                <Typography weight="700" color="#FFFFFF">{t('expenses.empty.action')}</Typography>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                }
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    headerGradient: {
        flex: 1,
    },
    floatingCircles: {
        ...StyleSheet.absoluteFillObject,
    },
    circle: {
        position: 'absolute',
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    circle1: {
        width: 150,
        height: 150,
        top: -30,
        right: -50,
    },
    circle2: {
        width: 100,
        height: 100,
        bottom: 30,
        left: -20,
    },
    headerContent: {
        flex: 1,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: SPACING.l,
        paddingBottom: 20,
    },
    topNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    navButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
    },
    navButtonGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    statsCard: {
        marginTop: 'auto',
        borderRadius: 24,
        overflow: 'hidden',
    },
    statsCardContent: {
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    statsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    statsMeta: {
        flex: 1,
    },
    amountBox: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginTop: 4,
    },
    filterToggle: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    miniStat: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    vDivider: {
        width: 1,
        height: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginHorizontal: 16,
    },
    listContainer: {
        paddingTop: HEADER_HEIGHT + 20,
        paddingHorizontal: SPACING.l,
        paddingBottom: 100,
    },
    listHeader: {
        marginBottom: 24,
    },
    catScroll: {
        paddingBottom: 16,
        gap: 10,
    },
    catTab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: 'rgba(150, 150, 150, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.1)',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    addBtn: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    addGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    itemTouchable: {
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    itemCard: {
        borderRadius: 24,
        overflow: 'hidden',
        position: 'relative',
    },
    itemCardInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        paddingLeft: 20,
    },
    itemLeftContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    iconCircle: {
        width: 42,
        height: 42,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    itemMainInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    itemSubInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    bullet: {
        width: 4,
        height: 4,
        borderRadius: 2,
        marginHorizontal: 8,
    },
    itemRightContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    amountText: {
        marginRight: 12,
        letterSpacing: -0.5,
    },
    chevronBox: {
        width: 28,
        height: 28,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    categoryBar: {
        position: 'absolute',
        top: '25%',
        left: 0,
        width: 4,
        height: '50%',
        borderTopRightRadius: 4,
        borderBottomRightRadius: 4,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyIconBox: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyAction: {
        marginTop: 32,
        width: 200,
        height: 50,
        borderRadius: 25,
        overflow: 'hidden',
    },
    emptyActionGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});