import React, { useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    Image,
    Animated,
    StatusBar,
    Dimensions,
    Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { useTranslation } from 'react-i18next';

const { width, height } = Dimensions.get('window');

export const WelcomeScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;
    const slideUpAnim = useRef(new Animated.Value(50)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Main entrance animations
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.timing(slideUpAnim, {
                toValue: 0,
                duration: 700,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start();

        // Continuous rotation for icon background
        Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 15000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();

        // Button pulse animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.05,
                    duration: 800,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const handleGetStarted = () => {
        // Animate exit before navigation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(slideUpAnim, {
                toValue: -100,
                duration: 300,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start(() => {
            navigation.navigate('Onboarding');
        });
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

            {/* Background Gradient */}
            <LinearGradient
                colors={[theme.primary + '08', theme.background, theme.background]}
                style={styles.backgroundGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            {/* Floating Background Elements */}
            <View style={styles.floatingElements}>
                <Animated.View
                    style={[
                        styles.floatingCircle,
                        styles.circle1,
                        {
                            backgroundColor: theme.primary + '15',
                            transform: [
                                {
                                    rotate: rotateAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['0deg', '360deg']
                                    })
                                }
                            ]
                        }
                    ]}
                />
                <View style={[styles.floatingCircle, styles.circle2, { backgroundColor: theme.secondary + '10' }]} />
                <View style={[styles.floatingCircle, styles.circle3, { backgroundColor: theme.primary + '05' }]} />
            </View>

            <Animated.View
                style={[
                    styles.container,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideUpAnim }]
                    }
                ]}
            >
                <View style={styles.content}>
                    {/* Animated Main Icon */}
                    <Animated.View
                        style={[
                            styles.iconOuterContainer,
                            {
                                transform: [{ scale: scaleAnim }]
                            }
                        ]}
                    >
                        <LinearGradient
                            colors={[theme.primary + '30', theme.primary + '10']}
                            style={styles.iconBackgroundRing}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        />

                        <LinearGradient
                            colors={[theme.primary, theme.secondary]}
                            style={styles.iconContainer}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="cube" size={48} color="#FFFFFF" />
                        </LinearGradient>

                        {/* Small orbiting dots */}
                        <Animated.View
                            style={[
                                styles.orbitDot,
                                styles.orbitDot1,
                                {
                                    backgroundColor: theme.primary,
                                    transform: [
                                        {
                                            rotate: rotateAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: ['0deg', '360deg']
                                            })
                                        }
                                    ]
                                }
                            ]}
                        />
                        <Animated.View
                            style={[
                                styles.orbitDot,
                                styles.orbitDot2,
                                {
                                    backgroundColor: theme.secondary,
                                    transform: [
                                        {
                                            rotate: rotateAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: ['180deg', '540deg']
                                            })
                                        }
                                    ]
                                }
                            ]}
                        />
                    </Animated.View>

                    {/* Main Title */}
                    <Animated.View
                        style={[
                            styles.titleContainer,
                            {
                                opacity: fadeAnim,
                                transform: [
                                    {
                                        translateY: fadeAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [20, 0]
                                        })
                                    }
                                ]
                            }
                        ]}
                    >
                        <Typography
                            size="xxxl"
                            weight="bold"
                            centered
                            style={[styles.title, { color: theme.text }]}
                        >
                            {t('auth.welcomeTitle')}
                        </Typography>

                        {/* Subtitle with decorative line */}
                        <View style={styles.titleLineContainer}>
                            <View style={[styles.titleLine, { backgroundColor: theme.primary }]} />
                            <View style={[styles.titleDot, { backgroundColor: theme.primary }]} />
                            <View style={[styles.titleLine, { backgroundColor: theme.primary }]} />
                        </View>
                    </Animated.View>

                    {/* Description */}
                    <Animated.View
                        style={[
                            styles.descriptionContainer,
                            {
                                opacity: fadeAnim,
                                transform: [
                                    {
                                        translateY: fadeAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [30, 0]
                                        })
                                    }
                                ]
                            }
                        ]}
                    >
                        <Typography
                            size="xl"
                            color={theme.textSecondary}
                            centered
                            style={styles.description}
                        >
                            {t('auth.welcomeSubtitle')}
                        </Typography>

                        {/* Feature highlights */}
                        <View style={styles.featuresContainer}>
                            <View style={styles.featureRow}>
                                <Icon name="shield-checkmark" size={20} color={theme.primary} />
                                <Typography
                                    size="m"
                                    color={theme.textSecondary}
                                    style={styles.featureText}
                                >
                                    {t('auth.feature1')}
                                </Typography>
                            </View>

                            <View style={styles.featureRow}>
                                <Icon name="lock-closed" size={20} color={theme.primary} />
                                <Typography
                                    size="m"
                                    color={theme.textSecondary}
                                    style={styles.featureText}
                                >
                                    {t('auth.feature2')}
                                </Typography>
                            </View>

                            <View style={styles.featureRow}>
                                <Icon name="cloud-offline" size={20} color={theme.primary} />
                                <Typography
                                    size="m"
                                    color={theme.textSecondary}
                                    style={styles.featureText}
                                >
                                    {t('auth.feature3')}
                                </Typography>
                            </View>
                        </View>
                    </Animated.View>
                </View>

                {/* Footer with Get Started Button */}
                <Animated.View
                    style={[
                        styles.footer,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: pulseAnim }]
                        }
                    ]}
                >
                    <LinearGradient
                        colors={[theme.primary, theme.secondary]}
                        style={styles.buttonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Button
                            title={t('auth.getStarted')}
                            size="l"
                            onPress={handleGetStarted}
                            icon={<Icon name="arrow-forward" color="#FFF" size={24} />}
                            iconPosition="right"
                            style={styles.button}
                            textStyle={{ color: '#FFFFFF' }}
                        />
                    </LinearGradient>

                    {/* Privacy note */}
                    <Typography
                        size="s"
                        color={theme.textSecondary}
                        centered
                        style={styles.privacyNote}
                    >
                        {t('auth.privacyNote')}
                    </Typography>
                </Animated.View>
            </Animated.View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    backgroundGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    floatingElements: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    floatingCircle: {
        position: 'absolute',
        borderRadius: 1000,
    },
    circle1: {
        width: 300,
        height: 300,
        top: -100,
        right: -100,
        opacity: 0.4,
    },
    circle2: {
        width: 200,
        height: 200,
        bottom: -50,
        left: -50,
        opacity: 0.3,
    },
    circle3: {
        width: 150,
        height: 150,
        top: '30%',
        left: -30,
        opacity: 0.2,
    },
    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconOuterContainer: {
        marginBottom: 48,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    iconBackgroundRing: {
        width: 180,
        height: 180,
        borderRadius: 90,
        position: 'absolute',
        opacity: 0.6,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 15,
    },
    orbitDot: {
        position: 'absolute',
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    orbitDot1: {
        top: -20,
        left: '50%',
        marginLeft: -6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    orbitDot2: {
        bottom: -20,
        right: '50%',
        marginRight: -6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    titleContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        marginBottom: 24,
        lineHeight: 48,
        letterSpacing: -0.5,
    },
    titleLineContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 120,
    },
    titleLine: {
        flex: 1,
        height: 2,
        borderRadius: 1,
        opacity: 0.6,
    },
    titleDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginHorizontal: 12,
        opacity: 0.8,
    },
    descriptionContainer: {
        alignItems: 'center',
        marginBottom: 48,
    },
    description: {
        marginBottom: 32,
        lineHeight: 30,
        paddingHorizontal: 24,
    },
    featuresContainer: {
        alignItems: 'center',
        gap: 12,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    featureText: {
        fontSize: 16,
    },
    footer: {
        alignItems: 'center',
    },
    buttonGradient: {
        borderRadius: 30,
        overflow: 'hidden',
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 15,
        marginBottom: 20,
    },
    button: {
        backgroundColor: 'transparent',
    },
    privacyNote: {
        opacity: 0.8,
        paddingHorizontal: 24,
        lineHeight: 18,
    },
});