import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Alert,
    RefreshControl,
    Animated,
    StatusBar,
    Dimensions,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { useTheme } from '../../context/ThemeContext';
import { getMedicines, addMedicine, Medicine } from '../../services/healthService';
import { useFocusEffect } from '@react-navigation/native';
import { SelectPicker } from '../../components/ui/SelectPicker';
import { t } from 'i18next';

const { width } = Dimensions.get('window');

export const MedicineListScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    const loadData = async () => {
        setRefreshing(true);
        try {
            const data = await getMedicines();
            setMedicines(data);
        } catch (error) {
            console.error('Failed to load medicines:', error);
            Alert.alert(t('common.error'), t('health.medicationList.loadError'));
        } finally {
            setRefreshing(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            // Entrance animations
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

            loadData();
        }, [])
    );

    const getFrequencyIcon = (frequency: string) => {
        switch (frequency?.toLowerCase()) {
            case 'daily': return 'calendar';
            case 'weekly': return 'calendar-clear';
            case 'monthly': return 'calendar-number';
            default: return 'reload';
        }
    };

    const getFrequencyColor = (frequency: string) => {
        switch (frequency?.toLowerCase()) {
            case 'daily': return '#2E7D32';
            case 'weekly': return '#1565C0';
            case 'monthly': return '#7B1FA2';
            default: return '#666666';
        }
    };

    const renderItem = ({ item, index }: { item: Medicine; index: number }) => {
        const frequencyColor = getFrequencyColor(item.frequency);
        const frequencyIcon = getFrequencyIcon(item.frequency);

        return (
            <Animated.View
                style={[
                    styles.medicineCard,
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
                    style={styles.medicineContent}
                    onPress={() => navigation.navigate('MedicineDetail', { medicine: item })}
                    activeOpacity={0.7}
                >
                    {/* Medicine Icon */}
                    <LinearGradient
                        colors={[frequencyColor, frequencyColor + 'DD']}
                        style={styles.medicineIcon}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Icon name="medkit" size={20} color="#FFFFFF" />
                    </LinearGradient>

                    {/* Medicine Info */}
                    <View style={styles.medicineInfo}>
                        <View style={styles.medicineHeader}>
                            <Typography
                                weight="600"
                                size="m"
                                style={styles.medicineName}
                                numberOfLines={1}
                            >
                                {item.name}
                            </Typography>

                            {/* Frequency Badge */}
                            <View style={[styles.frequencyBadge, { backgroundColor: frequencyColor + '15' }]}>
                                <Icon name={frequencyIcon as any} size={12} color={frequencyColor} style={{ marginRight: 4 }} />
                                <Typography
                                    size="xs"
                                    weight="600"
                                    style={{ color: frequencyColor }}
                                >
                                    {item.frequency}
                                </Typography>
                            </View>
                        </View>

                        {/* Dosage */}
                        <View style={styles.dosageContainer}>
                            <Icon name="flask" size={14} color={theme.textSecondary} />
                            <Typography size="s" color={theme.textSecondary} style={styles.dosageText}>
                                {item.dosage}
                            </Typography>
                        </View>

                        {/* Timing (if available) */}
                        {item.timing && (
                            <View style={styles.timingContainer}>
                                <Icon name="time" size={14} color={theme.textSecondary} />
                                <Typography size="xs" color={theme.textSecondary} style={styles.timingText}>
                                    {item.timing}
                                </Typography>
                            </View>
                        )}
                    </View>

                    {/* Next Dose Indicator */}
                    <View style={styles.nextDoseContainer}>
                        <View style={[styles.nextDoseDot, { backgroundColor: frequencyColor }]} />
                        <Typography size="xs" color={theme.textSecondary}>
                            {t('health.medicationList.nextDose')}
                        </Typography>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const totalMedicines = medicines.length;
    const dailyMedicines = medicines.filter(m => m.frequency?.toLowerCase() === 'daily').length;

    return (
        <ScreenWrapper>
            <StatusBar barStyle="light-content" backgroundColor="#2E7D32" translucent />

            {/* Header Gradient */}
            <LinearGradient
                colors={['#2E7D32', '#388E3C']}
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
                        {t('health.medicines')}
                    </Typography>

                    <TouchableOpacity
                        onPress={() => navigation.navigate('AddMedicine')}
                        style={[styles.headerButton, { backgroundColor: '#FFFFFF' }]}
                        activeOpacity={0.8}
                    >
                        <Icon name="add" size={24} color={theme.primary} />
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
                            <Typography size="s" color="#666666" weight="600">
                                {t('health.medicationList.summary')}
                            </Typography>
                            <Typography size="s" color={theme.primary} weight="bold">
                                {totalMedicines} {t('health.stats.total')}
                            </Typography>
                        </View>

                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('health.stats.daily')}</Typography>
                                <Typography size="m" weight="bold" color={theme.primary}>
                                    {dailyMedicines}
                                </Typography>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('health.stats.weekly')}</Typography>
                                <Typography size="m" weight="bold" color="#1565C0">
                                    {medicines.filter(m => m.frequency?.toLowerCase() === 'weekly').length}
                                </Typography>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('health.stats.monthly')}</Typography>
                                <Typography size="m" weight="bold" color="#7B1FA2">
                                    {medicines.filter(m => m.frequency?.toLowerCase() === 'monthly').length}
                                </Typography>
                            </View>
                        </View>
                    </LinearGradient>
                </Animated.View>
            </LinearGradient>

            {/* Medicines List */}
            <FlatList
                data={medicines}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={loadData}
                        colors={['#2E7D32']}
                        tintColor="#2E7D32"
                    />
                }
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <LinearGradient
                            colors={[theme.primary + '10', theme.primary + '20']}
                            style={styles.emptyIconContainer}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="medkit" size={48} color={theme.textSecondary} />
                        </LinearGradient>
                        <Typography
                            size="l"
                            weight="600"
                            color={theme.textSecondary}
                            style={styles.emptyTitle}
                        >
                            {t('health.medicationList.empty')}
                        </Typography>
                        <Typography
                            size="s"
                            color={theme.textSecondary}
                            centered
                            style={styles.emptySubtitle}
                        >
                            {t('health.medicationList.emptyDesc')}
                        </Typography>
                        <TouchableOpacity
                            style={[styles.addButton, { backgroundColor: theme.primary }]}
                            onPress={() => navigation.navigate('AddMedicine')}
                            activeOpacity={0.8}
                        >
                            <Icon name="add" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Typography size="m" weight="600" color="#FFFFFF">
                                {t('health.medicationList.add')}
                            </Typography>
                        </TouchableOpacity>
                    </View>
                }
                ListHeaderComponent={
                    medicines.length > 0 ? (
                        <Typography
                            size="m"
                            weight="600"
                            color={theme.textSecondary}
                            style={styles.listHeader}
                        >
                            {t('health.medicationList.title')} ({medicines.length})
                        </Typography>
                    ) : null
                }
            />
        </ScreenWrapper>
    );
};

export const AddMedicineScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [name, setName] = useState('');
    const [dosage, setDosage] = useState('');
    const [frequency, setFrequency] = useState('Daily');
    const [showFrequencyPicker, setShowFrequencyPicker] = useState(false);

    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(50));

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

    const handleSave = async () => {
        if (!name) {
            Alert.alert(t('common.error'), t('health.addMedication.errorName'));
            return;
        }
        try {
            await addMedicine({ name, dosage, frequency });
            navigation.goBack();
        } catch (error) {
            console.error('Failed to add medicine:', error);
            Alert.alert(t('common.error'), t('health.addMedication.saveError'));
        }
    };

    const getFrequencyColor = (freq: string) => {
        switch (freq?.toLowerCase()) {
            case 'daily': return '#2E7D32';
            case 'weekly': return '#1565C0';
            case 'monthly': return '#7B1FA2';
            default: return '#666666';
        }
    };

    const getFrequencyIcon = (freq: string) => {
        switch (freq?.toLowerCase()) {
            case 'daily': return 'calendar';
            case 'weekly': return 'calendar-clear';
            case 'monthly': return 'calendar-number';
            default: return 'reload';
        }
    };

    const frequencyColor = getFrequencyColor(frequency);
    const frequencyIcon = getFrequencyIcon(frequency);

    return (
        <ScreenWrapper>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

            {/* Background Gradient */}
            <LinearGradient
                colors={[frequencyColor + '08', theme.background]}
                style={styles.backgroundGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                {/* Header */}
                <Animated.View
                    style={[
                        styles.addHeader,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.addHeaderButton, { backgroundColor: theme.card }]}
                        activeOpacity={0.7}
                    >
                        <Icon name="close" size={24} color={theme.text} />
                    </TouchableOpacity>

                    <Typography weight="bold" size="xl" style={{ color: theme.text }}>
                        {t('health.addMedication.title')}
                    </Typography>

                    <TouchableOpacity
                        onPress={handleSave}
                        style={[
                            styles.addHeaderButton,
                            {
                                backgroundColor: name ? frequencyColor : theme.border,
                                opacity: name ? 1 : 0.6
                            }
                        ]}
                        disabled={!name}
                        activeOpacity={0.7}
                    >
                        <Typography weight="bold" color="#FFFFFF" size="m">
                            {t('health.addMedication.save')}
                        </Typography>
                    </TouchableOpacity>
                </Animated.View>

                {/* Form */}
                <Animated.View
                    style={[
                        styles.addForm,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    {/* Medicine Name */}
                    <View style={styles.addFormGroup}>
                        <Typography style={[styles.addLabel, { color: theme.textSecondary }]}>{t('health.addMedication.name')}</Typography>
                        <TextInput
                            style={[
                                styles.addInput,
                                {
                                    color: theme.text,
                                    backgroundColor: theme.card,
                                    borderColor: name ? frequencyColor + '40' : theme.border,
                                    borderWidth: name ? 2 : 1,
                                }
                            ]}
                            value={name}
                            onChangeText={setName}
                            placeholder={t('health.addMedication.namePlaceholder')}
                            placeholderTextColor={theme.textSecondary + '60'}
                            returnKeyType="next"
                            autoFocus
                        />
                    </View>

                    {/* Dosage */}
                    <View style={styles.addFormGroup}>
                        <Typography style={[styles.addLabel, { color: theme.textSecondary }]}>
                            {t('health.addMedication.dosage')} <Typography size="xs" color={theme.textSecondary + '60'}>{t('health.addMedication.optional')}</Typography>
                        </Typography>
                        <TextInput
                            style={[
                                styles.addInput,
                                {
                                    color: theme.text,
                                    backgroundColor: theme.card,
                                    borderColor: theme.border,
                                }
                            ]}
                            value={dosage}
                            onChangeText={setDosage}
                            placeholder={t('health.addMedication.dosagePlaceholder')}
                            placeholderTextColor={theme.textSecondary + '60'}
                        />
                    </View>

                    {/* Frequency Selection */}
                    <View style={styles.addFormGroup}>
                        <Typography style={[styles.addLabel, { color: theme.textSecondary }]}>{t('health.addMedication.frequency')}</Typography>
                        <TouchableOpacity
                            style={[
                                styles.addSelectButton,
                                {
                                    backgroundColor: theme.card,
                                    borderColor: frequencyColor + '40',
                                    borderWidth: 2,
                                }
                            ]}
                            onPress={() => setShowFrequencyPicker(true)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.addSelectButtonContent}>
                                <View style={styles.frequencyDisplay}>
                                    <LinearGradient
                                        colors={[frequencyColor + '20', frequencyColor + '10']}
                                        style={styles.frequencyIconContainer}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                    >
                                        <Icon name={frequencyIcon as any} size={20} color={frequencyColor} />
                                    </LinearGradient>
                                    <Typography weight="600" style={{ marginLeft: 12, flex: 1 }}>
                                        {frequency}
                                    </Typography>
                                </View>
                                <Icon name="chevron-down" size={20} color={theme.textSecondary} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Frequency Info */}
                    <View style={styles.frequencyInfo}>
                        <Typography size="s" color={theme.textSecondary} weight="600" style={styles.infoTitle}>
                            {t('health.addMedication.frequencyGuide')}
                        </Typography>
                        <View style={styles.infoItems}>
                            <View style={styles.infoItem}>
                                <View style={[styles.infoDot, { backgroundColor: '#2E7D32' }]} />
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('health.addMedication.daily')}
                                </Typography>
                            </View>
                            <View style={styles.infoItem}>
                                <View style={[styles.infoDot, { backgroundColor: '#1565C0' }]} />
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('health.addMedication.weekly')}
                                </Typography>
                            </View>
                            <View style={styles.infoItem}>
                                <View style={[styles.infoDot, { backgroundColor: '#7B1FA2' }]} />
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('health.addMedication.monthly')}
                                </Typography>
                            </View>
                            <View style={styles.infoItem}>
                                <View style={[styles.infoDot, { backgroundColor: '#666666' }]} />
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('health.addMedication.asNeeded')}
                                </Typography>
                            </View>
                        </View>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>

            {/* Keep existing picker modal exactly the same */}
            <SelectPicker
                visible={showFrequencyPicker}
                onClose={() => setShowFrequencyPicker(false)}
                title="Select Frequency"
                options={[
                    { label: 'Daily', value: 'Daily', color: '#2E7D32' },
                    { label: 'Weekly', value: 'Weekly', color: '#1565C0' },
                    { label: 'Monthly', value: 'Monthly', color: '#7B1FA2' },
                    { label: 'As Needed', value: 'As Needed', color: '#666666' },
                ]}
                onSelect={setFrequency}
                selectedValue={frequency}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    // MedicineListScreen Styles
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
    list: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    listHeader: {
        marginBottom: 20,
    },
    medicineCard: {
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    medicineContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
    },
    medicineIcon: {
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
    medicineInfo: {
        flex: 1,
    },
    medicineHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    medicineName: {
        flex: 1,
        marginRight: 12,
        lineHeight: 22,
    },
    frequencyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    dosageContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    dosageText: {
        marginLeft: 6,
    },
    timingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timingText: {
        marginLeft: 6,
    },
    nextDoseContainer: {
        alignItems: 'center',
        marginLeft: 12,
    },
    nextDoseDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginBottom: 4,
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

    // AddMedicineScreen Styles
    backgroundGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    container: {
        flex: 1,
    },
    addHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 24,
    },
    addHeaderButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        minWidth: 60,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    addForm: {
        flex: 1,
        paddingHorizontal: 24,
    },
    addFormGroup: {
        marginBottom: 24,
    },
    addLabel: {
        marginBottom: 12,
        fontWeight: '600',
        fontSize: 14,
    },
    addInput: {
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    addSelectButton: {
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    addSelectButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    frequencyDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    frequencyIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    frequencyInfo: {
        marginTop: 32,
        padding: 20,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.02)',
    },
    infoTitle: {
        marginBottom: 16,
        letterSpacing: 1,
        opacity: 0.8,
    },
    infoItems: {
        gap: 12,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    infoDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
});