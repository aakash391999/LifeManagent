import React, { useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    Animated,
    StatusBar,
    Dimensions,
    ScrollView,
    Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { GlassCard } from '../../components/ui/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { SPACING } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

export const HabitDetailScreen = ({ navigation, route }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const { habit } = route.params;

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scrollY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();
    }, []);

    const habitColor = habit.color || '#4F46E5';

    const headerHeight = scrollY.interpolate({
        inputRange: [0, 150],
        outputRange: [height * 0.4, height * 0.25],
        extrapolate: 'clamp'
    });

    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.9],
        extrapolate: 'clamp'
    });

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            {/* Premium Animated Header */}
            <Animated.View style={[styles.headerContainer, { height: headerHeight, opacity: headerOpacity }]}>
                <LinearGradient
                    colors={[habitColor, `${habitColor}EE`, `${habitColor}CC`]}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.circles}>
                        <View style={[styles.circle, styles.c1]} />
                        <View style={[styles.circle, styles.c2]} />
                    </View>

                    <View style={styles.topNav}>
                        <TouchableOpacity
                            onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}
                            style={styles.navBtn}
                        >
                            <Ionicons name="arrow-back" size={24} color="#FFF" />
                        </TouchableOpacity>
                        <Typography weight="800" size="l" color="#FFF">{t('habitDetails.title')}</Typography>
                        <TouchableOpacity
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); /* Edit logic */ }}
                            style={styles.navBtn}
                        >
                            <Ionicons name="create-outline" size={24} color="#FFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.headerContent}>
                        <Animated.View style={[styles.iconBox, { opacity: fadeAnim }]}>
                            <GlassCard intensity={30} style={styles.iconGlass}>
                                <Ionicons name={habit.icon || 'star'} size={40} color="#FFF" />
                            </GlassCard>
                        </Animated.View>
                        <Typography weight="800" size="xxl" color="#FFF" style={styles.habitName}>
                            {habit.name}
                        </Typography>
                        <View style={styles.freqBadge}>
                            <Ionicons name="repeat" size={14} color="#FFF" style={{ marginRight: 6 }} />
                            <Typography weight="700" size="xs" color="#FFF">
                                {habit.frequency.toUpperCase()}
                            </Typography>
                        </View>
                    </View>
                </LinearGradient>
            </Animated.View>

            <Animated.ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
            >
                <View style={styles.contentWrap}>
                    {/* Stats Grid */}
                    <View style={styles.statsGrid}>
                        <GlassCard intensity={isDark ? 5 : 15} style={styles.statCard}>
                            <View style={[styles.statIcon, { backgroundColor: '#F59E0B20' }]}>
                                <Ionicons name="flame" size={20} color="#F59E0B" />
                            </View>
                            <Typography weight="800" size="xxl" color={isDark ? '#FFF' : '#0F172A'}>
                                {habit.streak || 0}
                            </Typography>
                            <Typography size="xs" color={isDark ? '#94A3B8' : '#64748B'} weight="600">
                                {t('habitDetails.currentStreak')}
                            </Typography>
                        </GlassCard>

                        <GlassCard intensity={isDark ? 5 : 15} style={styles.statCard}>
                            <View style={[styles.statIcon, { backgroundColor: '#10B98120' }]}>
                                <Ionicons name="trending-up" size={20} color="#10B981" />
                            </View>
                            <Typography weight="800" size="xxl" color={isDark ? '#FFF' : '#0F172A'}>
                                {habit.completion_rate || 0}%
                            </Typography>
                            <Typography size="xs" color={isDark ? '#94A3B8' : '#64748B'} weight="600">
                                {t('habitDetails.completion')}
                            </Typography>
                        </GlassCard>

                        <GlassCard intensity={isDark ? 5 : 15} style={styles.statCard}>
                            <View style={[styles.statIcon, { backgroundColor: '#3B82F620' }]}>
                                <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
                            </View>
                            <Typography weight="800" size="xxl" color={isDark ? '#FFF' : '#0F172A'}>
                                {habit.best_streak || habit.streak || 0}
                            </Typography>
                            <Typography size="xs" color={isDark ? '#94A3B8' : '#64748B'} weight="600">
                                {t('habitDetails.bestStreak')}
                            </Typography>
                        </GlassCard>
                    </View>

                    {/* Details Section */}
                    <View style={styles.detailsGroup}>
                        <Typography weight="800" size="l" color={isDark ? '#F1F5F9' : '#0F172A'} style={styles.sectionTitle}>
                            {t('habitDetails.info')}
                        </Typography>

                        <GlassCard intensity={isDark ? 5 : 15} style={styles.detailsCard}>
                            <View style={styles.detailRow}>
                                <View style={[styles.detailIcon, { backgroundColor: habitColor + '15' }]}>
                                    <Ionicons name="calendar" size={18} color={habitColor} />
                                </View>
                                <View style={styles.detailText}>
                                    <Typography size="xs" color={isDark ? '#64748B' : '#94A3B8'} weight="700">
                                        {t('habitDetails.startedOn').toUpperCase()}
                                    </Typography>
                                    <Typography weight="700" color={isDark ? '#F1F5F9' : '#0F172A'}>
                                        {habit.created_date || 'Today'}
                                    </Typography>
                                </View>
                            </View>

                            {habit.reminder_time && (
                                <View style={styles.detailRow}>
                                    <View style={[styles.detailIcon, { backgroundColor: '#F59E0B15' }]}>
                                        <Ionicons name="alarm" size={18} color="#F59E0B" />
                                    </View>
                                    <View style={styles.detailText}>
                                        <Typography size="xs" color={isDark ? '#64748B' : '#94A3B8'} weight="700">
                                            {t('habitDetails.reminder').toUpperCase()}
                                        </Typography>
                                        <Typography weight="700" color={isDark ? '#F1F5F9' : '#0F172A'}>
                                            {habit.reminder_time}
                                        </Typography>
                                    </View>
                                </View>
                            )}

                            {habit.category && (
                                <View style={styles.detailRow}>
                                    <View style={[styles.detailIcon, { backgroundColor: '#10B98115' }]}>
                                        <Ionicons name="pricetag" size={18} color="#10B981" />
                                    </View>
                                    <View style={styles.detailText}>
                                        <Typography size="xs" color={isDark ? '#64748B' : '#94A3B8'} weight="700">
                                            {t('habitDetails.category').toUpperCase()}
                                        </Typography>
                                        <Typography weight="700" color={isDark ? '#F1F5F9' : '#0F172A'}>
                                            {habit.category}
                                        </Typography>
                                    </View>
                                </View>
                            )}
                        </GlassCard>
                    </View>

                    {/* Progress Chart Placeholder */}
                    <View style={styles.detailsGroup}>
                        <Typography weight="800" size="l" color={isDark ? '#F1F5F9' : '#0F172A'} style={styles.sectionTitle}>
                            Progress History
                        </Typography>
                        <GlassCard intensity={isDark ? 5 : 15} style={styles.chartCard}>
                            <View style={styles.emptyChart}>
                                <Ionicons name="bar-chart-outline" size={40} color={isDark ? '#334155' : '#E2E8F0'} />
                                <Typography color={isDark ? '#94A3B8' : '#64748B'} align="center" style={{ marginTop: 12 }}>
                                    Activity tracking visualization coming soon to help you stay motivated!
                                </Typography>
                            </View>
                        </GlassCard>
                    </View>
                </View>
                <View style={{ height: 100 }} />
            </Animated.ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    headerContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        overflow: 'hidden',
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
    },
    headerGradient: {
        flex: 1,
    },
    circles: {
        ...StyleSheet.absoluteFillObject,
    },
    circle: {
        position: 'absolute',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 100,
    },
    c1: { width: 200, height: 200, top: -50, right: -50 },
    c2: { width: 120, height: 120, bottom: 20, left: -30 },
    topNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: 20,
    },
    navBtn: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 20,
    },
    iconBox: {
        marginBottom: 16,
    },
    iconGlass: {
        width: 80,
        height: 80,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    habitName: {
        textAlign: 'center',
    },
    freqBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.1)',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
        marginTop: 12,
    },
    scrollContent: {
        paddingTop: height * 0.4 + 20,
    },
    contentWrap: {
        paddingHorizontal: 20,
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    statCard: {
        width: (width - 60) / 3,
        padding: 16,
        alignItems: 'center',
        borderRadius: 24,
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    detailsGroup: {
        marginBottom: 32,
    },
    sectionTitle: {
        marginBottom: 16,
        marginLeft: 4,
    },
    detailsCard: {
        borderRadius: 24,
        padding: 12,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    detailIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    detailText: {
        flex: 1,
    },
    chartCard: {
        borderRadius: 24,
        padding: 32,
        minHeight: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyChart: {
        alignItems: 'center',
    }
});