import React, { useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Animated,
    StatusBar,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export const HealthDashboardScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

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

    const healthCards = [
        {
            id: 'medicines',
            title: t('health.medicines'),
            description: t('health.medicinesDesc'),
            icon: 'medkit',
            gradient: ['#E8F5E9', '#C8E6C9'] as [string, string],
            color: '#2E7D32',
            route: 'MedicineList'
        },
        {
            id: 'notes',
            title: t('health.notes'),
            description: t('health.notesDesc'),
            icon: 'document-text',
            gradient: ['#E3F2FD', '#BBDEFB'] as [string, string],
            color: '#1565C0',
            route: 'HealthNotes'
        },
        {
            id: 'emergency',
            title: t('health.emergency'),
            description: t('health.emergencyDesc'),
            icon: 'alert-circle',
            gradient: ['#FFEBEE', '#FFCDD2'] as [string, string],
            color: '#C62828',
            route: 'EmergencyInfo'
        },
        {
            id: 'vitals',
            title: t('health.vitals'),
            description: t('health.vitalsDesc'),
            icon: 'pulse',
            gradient: ['#F3E5F5', '#E1BEE7'] as [string, string],
            color: '#7B1FA2',
            route: 'VitalsTracker'
        }
    ];

    return (
        <ScreenWrapper>
            <StatusBar barStyle="light-content" backgroundColor="#2E7D32" translucent />

            {/* Header Gradient */}
            <LinearGradient
                colors={[theme.primary, theme.secondary]}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {/* Header */}
                <Animated.View
                    style={[
                        styles.header,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View>
                        <Typography color="#FFFFFF" opacity={0.8} weight="600" size="s">
                            {t('health.healthWellness')}
                        </Typography>
                        <Typography color="#FFFFFF" weight="800" size="xxl">
                            {t('health.healthCenter')}
                        </Typography>
                    </View>
                    <TouchableOpacity
                        style={styles.profileBadge}
                        onPress={() => navigation.navigate('EmergencyInfo')}
                    >
                        <Icon name="medkit" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </Animated.View>

                {/* Welcome Message */}
                <Animated.View
                    style={[
                        styles.welcomeContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Typography size="s" color="rgba(255,255,255,0.8)" centered style={styles.welcomeSubtitle}>
                        {t('health.healthSubtitle')}
                    </Typography>
                </Animated.View>

                {/* Stats Summary */}
                <Animated.View
                    style={[
                        styles.statsContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.statsCard}>
                        <View style={styles.statItem}>
                            <Typography color={theme.primary} weight="800" size="xl">12</Typography>
                            <Typography color={theme.textSecondary} size="xs" weight="600">
                                {t('health.stats.medications').toUpperCase()}
                            </Typography>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Typography color={theme.primary} weight="800" size="xl">08</Typography>
                            <Typography color={theme.textSecondary} size="xs" weight="600">
                                {t('health.stats.healthNotes').toUpperCase()}
                            </Typography>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Typography color={theme.primary} weight="800" size="xl">24</Typography>
                            <Typography color={theme.textSecondary} size="xs" weight="600">
                                {t('health.stats.vitalRecords').toUpperCase()}
                            </Typography>
                        </View>
                    </View>
                </Animated.View>
            </LinearGradient>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Typography
                    weight="bold"
                    size="m"
                    color={theme.textSecondary}
                    style={styles.sectionTitle}
                >
                    {t('health.features')}
                </Typography>

                <View style={styles.cardsGrid}>
                    {healthCards.map((card, index) => (
                        <Animated.View
                            key={card.id}
                            style={[
                                styles.healthCard,
                                {
                                    opacity: fadeAnim,
                                    transform: [
                                        {
                                            translateY: slideAnim.interpolate({
                                                inputRange: [0, 50],
                                                outputRange: [0, index * 15]
                                            })
                                        }
                                    ]
                                }
                            ]}
                        >
                            <TouchableOpacity
                                style={styles.cardTouchable}
                                onPress={() => navigation.navigate(card.route)}
                                activeOpacity={0.8}
                            >
                                {/* Card Background Gradient */}
                                <LinearGradient
                                    colors={card.gradient}
                                    style={styles.cardGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    {/* Icon Container */}
                                    <LinearGradient
                                        colors={[card.color, card.color + 'DD']}
                                        style={styles.cardIconContainer}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                    >
                                        <Icon name={card.icon as any} size={28} color="#FFFFFF" />
                                    </LinearGradient>

                                    {/* Card Content */}
                                    <View style={styles.cardContent}>
                                        <Typography
                                            weight="bold"
                                            size="xl"
                                            style={{ color: card.color, marginBottom: 8 }}
                                        >
                                            {card.title}
                                        </Typography>

                                        <Typography
                                            size="s"
                                            color={theme.textSecondary}
                                            style={styles.cardDescription}
                                        >
                                            {card.description}
                                        </Typography>
                                    </View>

                                    {/* Arrow Icon */}
                                    <View style={styles.cardArrow}>
                                        <Icon name="chevron-forward" size={20} color={card.color + '80'} />
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        </Animated.View>
                    ))}
                </View>

                {/* Health Tips */}
                <Animated.View
                    style={[
                        styles.tipsContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <LinearGradient
                        colors={[theme.primary + '10', theme.secondary + '10']}
                        style={styles.tipsCard}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Typography
                            weight="bold"
                            size="s"
                            color={theme.textSecondary}
                            style={styles.tipsTitle}
                        >
                            {t('health.tipTitle')}
                        </Typography>
                        <Typography
                            size="s"
                            color={theme.text}
                            style={styles.tipsText}
                        >
                            {t('health.tipText')}
                        </Typography>
                        <Typography
                            size="xs"
                            color={theme.textSecondary + '80'}
                            style={styles.tipsSource}
                        >
                            {t('health.privacyNote')}
                        </Typography>
                    </LinearGradient>
                </Animated.View>

                {/* Bottom Spacing */}
                <View style={styles.bottomSpacing} />
            </ScrollView>
        </ScreenWrapper>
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
    profileBadge: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    headerButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    welcomeContainer: {
        paddingHorizontal: 24,
        marginTop: 16,
        alignItems: 'center',
    },
    welcomeTitle: {
        lineHeight: 44,
        letterSpacing: -0.5,
        marginVertical: 8,
    },
    welcomeSubtitle: {
        maxWidth: 280,
        lineHeight: 18,
        marginTop: 4,
    },
    statsContainer: {
        paddingHorizontal: 24,
        marginTop: 20,
    },
    statsCard: {
        borderRadius: 20,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-around',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
        elevation: 8,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(0,0,0,0.05)',
        alignSelf: 'center',
    },
    statIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    statInfo: {
        alignItems: 'center',
    },
    content: {
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 40,
    },
    sectionTitle: {
        marginBottom: 20,
        letterSpacing: 0.5,
    },
    cardsGrid: {
        gap: 20,
    },
    healthCard: {
        borderRadius: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 8,
    },
    cardTouchable: {
        borderRadius: 24,
        overflow: 'hidden',
    },
    cardGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 24,
        minHeight: 140,
    },
    cardIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    cardContent: {
        flex: 1,
    },
    cardDescription: {
        lineHeight: 18,
    },
    cardArrow: {
        marginLeft: 12,
    },
    tipsContainer: {
        marginTop: 32,
    },
    tipsCard: {
        padding: 24,
        borderRadius: 20,
    },
    tipsTitle: {
        marginBottom: 12,
        letterSpacing: 1,
    },
    tipsText: {
        lineHeight: 20,
        marginBottom: 8,
    },
    tipsSource: {
        fontSize: 11,
        fontStyle: 'italic',
    },
    bottomSpacing: {
        height: 40,
    },
});