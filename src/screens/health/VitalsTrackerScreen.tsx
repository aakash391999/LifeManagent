import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    StatusBar,
    Animated,
    RefreshControl,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { useTheme } from '../../context/ThemeContext';
import { getVitals, Vital, deleteVital } from '../../services/healthService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export const VitalsTrackerScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [vitals, setVitals] = useState<Vital[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [activeFilter, setActiveFilter] = useState<string>('all');

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const loadData = async () => {
        setRefreshing(true);
        try {
            const data = await getVitals();
            setVitals(data);
        } catch (e) {
            console.error(e);
        } finally {
            setRefreshing(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            loadData();
        }, [])
    );

    const handleDelete = async (id: number) => {
        await deleteVital(id);
        loadData();
    };

    const getVitalTypeColor = (type: string) => {
        switch (type.toLowerCase()) {
            case 'weight': return '#7B1FA2';
            case 'blood pressure': return '#EF4444';
            case 'heart rate': return '#F59E0B';
            case 'glucose': return '#10B981';
            case 'temperature': return '#3B82F6';
            default: return theme.primary;
        }
    };

    const getVitalTypeIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case 'weight': return 'scale';
            case 'blood pressure': return 'heart';
            case 'heart rate': return 'pulse';
            case 'glucose': return 'water';
            case 'temperature': return 'thermometer';
            default: return 'stats-chart';
        }
    };

    const getVitalTypeUnit = (type: string) => {
        switch (type.toLowerCase()) {
            case 'weight': return 'kg';
            case 'blood pressure': return 'mmHg';
            case 'heart rate': return 'bpm';
            case 'glucose': return 'mg/dL';
            case 'temperature': return '°C';
            default: return '';
        }
    };

    const filterVitals = () => {
        if (activeFilter === 'all') return vitals;
        return vitals.filter(vital => vital.type === activeFilter);
    };

    const calculateStats = () => {
        const filteredVitals = filterVitals();
        const total = filteredVitals.length;

        if (total === 0) return { total, average: 0, latestValue: t('common.latest') || '--' };

        // For Blood Pressure, handle differently (it might have format like "120/80")
        if (activeFilter === 'Blood Pressure' && filteredVitals.length > 0) {
            return {
                total,
                average: t('common.average') || '--',
                latestValue: filteredVitals[0].value + ' ' + (filteredVitals[0].unit || getVitalTypeUnit(filteredVitals[0].type))
            };
        }

        // For other vitals, calculate average if values are numeric
        const numericValues = filteredVitals
            .filter(v => !isNaN(parseFloat(v.value)))
            .map(v => parseFloat(v.value));

        const average = numericValues.length > 0
            ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(1)
            : t('common.average') || '--';

        const latestValue = filteredVitals.length > 0
            ? filteredVitals[0].value + ' ' + (filteredVitals[0].unit || getVitalTypeUnit(filteredVitals[0].type))
            : t('common.latest') || '--';

        return { total, average, latestValue };
    };

    const getHealthStatus = (type: string, value: string) => {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) return 'normal';

        switch (type.toLowerCase()) {
            case 'Heart Rate':
                if (numValue < 60) return 'low';
                if (numValue > 100) return 'high';
                return 'normal';
            case 'Blood Pressure':
                // Simple check for systolic (first number in "120/80")
                const systolic = parseFloat(value.split('/')[0]);
                if (systolic < 90) return 'low';
                if (systolic > 140) return 'high';
                return 'normal';
            case 'Temperature':
                if (numValue < 36.1) return 'low';
                if (numValue > 37.5) return 'high';
                return 'normal';
            default:
                return 'normal';
        }
    };

    const renderItem = ({ item, index }: { item: Vital; index: number }) => {
        const vitalColor = getVitalTypeColor(item.type);
        const vitalIcon = getVitalTypeIcon(item.type);
        const healthStatus = getHealthStatus(item.type, item.value);
        const statusColor = healthStatus === 'normal' ? '#10B981' :
            healthStatus === 'high' ? '#EF4444' : '#3B82F6';

        return (
            <Animated.View
                style={[
                    styles.card,
                    {
                        backgroundColor: theme.card,
                        opacity: fadeAnim,
                        transform: [
                            {
                                translateY: slideAnim.interpolate({
                                    inputRange: [0, 30],
                                    outputRange: [0, index * 10]
                                })
                            }
                        ]
                    }
                ]}
            >
                <TouchableOpacity
                    style={styles.cardContent}
                    activeOpacity={0.7}
                    onPress={() => navigation.navigate('VitalDetail', { vital: item })}
                >
                    {/* Vital Icon */}
                    <LinearGradient
                        colors={[vitalColor, vitalColor + 'DD']}
                        style={styles.vitalIcon}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Icon name={vitalIcon as any} size={20} color="#FFFFFF" />
                    </LinearGradient>

                    {/* Vital Info */}
                    <View style={styles.vitalInfo}>
                        <View style={styles.vitalHeader}>
                            <Typography
                                weight="600"
                                size="m"
                                style={styles.vitalType}
                                numberOfLines={1}
                            >
                                {t(`health.vitalsTracker.${item.type.toLowerCase().replace(/\s+/g, '')}`) || item.type}
                            </Typography>

                            {/* Health Status */}
                            <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
                                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                                <Typography size="xs" weight="500" style={{ color: statusColor, marginLeft: 4 }}>
                                    {t(`common.${healthStatus}`)}
                                </Typography>
                            </View>
                        </View>

                        {/* Date & Time */}
                        <View style={styles.dateTimeContainer}>
                            <Icon name="calendar" size={12} color={theme.textSecondary} />
                            <Typography size="xs" color={theme.textSecondary} style={styles.dateTimeText}>
                                {new Date(item.date).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                })}
                                {item.time ? ` • ${item.time}` : ''}
                            </Typography>
                        </View>

                        {/* Value Display */}
                        <View style={styles.valueContainer}>
                            <Typography
                                size="xxxl"
                                weight="bold"
                                style={{ color: vitalColor, marginTop: 4 }}
                            >
                                {item.value}
                            </Typography>
                            <Typography
                                size="m"
                                color={theme.textSecondary}
                                style={{ marginLeft: 4 }}
                            >
                                {item.unit || getVitalTypeUnit(item.type)}
                            </Typography>
                        </View>

                        {/* Note (if available) */}
                        {item.note ? (
                            <Typography
                                size="s"
                                color={theme.textSecondary}
                                numberOfLines={2}
                                style={styles.noteText}
                            >
                                {item.note}
                            </Typography>
                        ) : null}
                    </View>

                    {/* Delete Button */}
                    <TouchableOpacity
                        onPress={() => handleDelete(item.id)}
                        style={styles.deleteButton}
                        activeOpacity={0.6}
                    >
                        <Icon name="trash-outline" size={20} color={theme.error + '80'} />
                    </TouchableOpacity>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const vitalTypes = useMemo(() => [
        { id: 'all', label: t('common.all') },
        { id: 'Weight', label: t('health.vitalsTracker.weight') },
        { id: 'Blood Pressure', label: t('health.vitalsTracker.bloodPressure') },
        { id: 'Heart Rate', label: t('health.vitalsTracker.heartRate') },
        { id: 'Glucose', label: t('health.vitalsTracker.glucose') },
        { id: 'Temperature', label: t('health.vitalsTracker.temperature') }
    ], [t]);

    const stats = calculateStats();

    return (
        <ScreenWrapper>
            <StatusBar barStyle="light-content" backgroundColor="#7B1FA2" translucent />

            {/* Header Gradient */}
            <LinearGradient
                colors={['#7B1FA2', '#9C27B0']}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.headerButton, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
                        activeOpacity={0.7}
                    >
                        <Icon name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>

                    <Typography weight="bold" size="xl" color="#FFFFFF">
                        {t('health.vitalsTracker.title')}
                    </Typography>

                    <TouchableOpacity
                        onPress={() => navigation.navigate('AddVital')}
                        style={[styles.headerButton, { backgroundColor: '#FFFFFF' }]}
                        activeOpacity={0.8}
                    >
                        <Icon name="add" size={24} color="#7B1FA2" />
                    </TouchableOpacity>
                </View>

                {/* Stats Card */}
                <Animated.View style={[styles.statsCard, { opacity: fadeAnim }]}>
                    <LinearGradient
                        colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.98)']}
                        style={styles.statsCardGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.statsHeader}>
                            <Typography size="s" color="#666666" weight="500">
                                {activeFilter === 'all' ? t('health.vitalsTracker.lastReadings') : t(`health.vitalsTracker.${activeFilter.toLowerCase().replace(/\s+/g, '')}`)}
                            </Typography>
                            <Typography size="s" color={theme.primary} weight="bold">
                                {stats.total} {stats.total === 1 ? t('common.record') : t('common.records')}
                            </Typography>
                        </View>

                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('health.vitalsTracker.lastReading') || t('common.latest')}</Typography>
                                <Typography size="l" weight="bold" color={theme.primary}>
                                    {stats.latestValue}
                                </Typography>
                            </View>

                            <View style={styles.statDivider} />

                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('common.average') || 'Average'}</Typography>
                                <Typography size="l" weight="bold" color={theme.primary}>
                                    {stats.average}
                                </Typography>
                            </View>
                        </View>
                    </LinearGradient>
                </Animated.View>
            </LinearGradient>

            {/* Filter Tabs */}
            <View style={styles.filterContainer}>
                <FlatList
                    data={vitalTypes}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterList}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[
                                styles.filterButton,
                                {
                                    backgroundColor: activeFilter === item.id
                                        ? theme.primary + '15'
                                        : theme.card,
                                    borderColor: activeFilter === item.id
                                        ? theme.primary + '40'
                                        : theme.border,
                                }
                            ]}
                            onPress={() => setActiveFilter(item.id)}
                            activeOpacity={0.7}
                        >
                            <Typography
                                size="s"
                                weight="600"
                                style={{
                                    color: activeFilter === item.id
                                        ? theme.primary
                                        : theme.text
                                }}
                            >
                                {item.label}
                            </Typography>
                        </TouchableOpacity>
                    )}
                    keyExtractor={(item) => item.id}
                />
            </View>

            {/* Vitals List */}
            <FlatList
                data={filterVitals()}
                renderItem={renderItem}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={loadData}
                        colors={[theme.primary]}
                        tintColor={theme.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <LinearGradient
                            colors={[theme.primary + '10', theme.primary + '20']}
                            style={styles.emptyIconContainer}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="pulse" size={48} color={theme.textSecondary} />
                        </LinearGradient>
                        <Typography
                            size="l"
                            weight="600"
                            color={theme.textSecondary}
                            style={styles.emptyTitle}
                        >
                            {t('health.vitalsTracker.empty')}
                        </Typography>
                        <Typography
                            size="s"
                            color={theme.textSecondary}
                            centered
                            style={styles.emptySubtitle}
                        >
                            {activeFilter === 'all'
                                ? t('health.vitalsTracker.emptyDesc')
                                : t('health.vitalsTracker.noFilterResults', { filter: activeFilter === 'all' ? t('common.all') : t(`health.vitalsTracker.${activeFilter.toLowerCase().replace(/\s+/g, '')}`) })
                            }
                        </Typography>
                        <TouchableOpacity
                            style={[styles.addButton, { backgroundColor: theme.primary }]}
                            onPress={() => navigation.navigate('AddVital')}
                            activeOpacity={0.8}
                        >
                            <Icon name="add" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Typography size="m" weight="600" color="#FFFFFF">
                                {t('health.vitalsTracker.add')}
                            </Typography>
                        </TouchableOpacity>
                    </View>
                }
                ListHeaderComponent={
                    filterVitals().length > 0 ? (
                        <Typography
                            size="m"
                            weight="600"
                            color={theme.textSecondary}
                            style={styles.listHeader}
                        >
                            {filterVitals().length} {filterVitals().length === 1 ? t('common.record') : t('common.records')}
                        </Typography>
                    ) : null
                }
            />
        </ScreenWrapper >
    );
};

const styles = StyleSheet.create({
    headerGradient: {
        paddingTop: 24,
        paddingBottom: 24,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: -20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    headerButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsCard: {
        marginTop: 20,
        marginHorizontal: 24,
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.2,
        shadowRadius: 24,
        elevation: 12,
    },
    statsCardGradient: {
        padding: 24,
        borderRadius: 24,
    },
    statsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statDivider: {
        width: 1,
        backgroundColor: 'rgba(0,0,0,0.08)',
    },
    filterContainer: {
        paddingTop: 32,
        paddingBottom: 16,
    },
    filterList: {
        paddingHorizontal: 24,
        gap: 12,
    },
    filterButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 16,
        borderWidth: 1,
    },
    list: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    listHeader: {
        marginBottom: 20,
    },
    card: {
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    cardContent: {
        flexDirection: 'row',
        padding: 20,
    },
    vitalIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    vitalInfo: {
        flex: 1,
    },
    vitalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    vitalType: {
        flex: 1,
        marginRight: 12,
        lineHeight: 22,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    dateTimeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    dateTimeText: {
        marginLeft: 6,
    },
    valueContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginBottom: 12,
    },
    noteText: {
        lineHeight: 18,
    },
    deleteButton: {
        padding: 8,
        marginLeft: 8,
        alignSelf: 'flex-start',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 24,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        marginBottom: 8,
    },
    emptySubtitle: {
        marginBottom: 32,
        maxWidth: 240,
        lineHeight: 20,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 28,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
});