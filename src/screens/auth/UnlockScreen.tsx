import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    TextInput,
    Alert,
    TouchableOpacity,
    Animated,
    KeyboardAvoidingView,
    Platform,
    StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import * as LocalAuthentication from 'expo-local-authentication';
import { Icon } from '../../components/ui/Icon';
import { useTranslation } from 'react-i18next';

export const UnlockScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { verifyPin, login, isBiometricEnabled } = useAuth();
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);
    const [biometricLabel, setBiometricLabel] = useState(t('auth.biometric.types.biometrics'));

    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
        }).start();

        // Check biometrics after a short delay
        if (isBiometricEnabled) {
            checkBiometricType();
            setTimeout(() => {
                checkBiometrics();
            }, 300);
        }
    }, [isBiometricEnabled]);

    const checkBiometricType = async () => {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
            setBiometricLabel(t('auth.biometric.types.faceId'));
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
            setBiometricLabel(t('auth.biometric.types.touchId'));
        }
    };

    const checkBiometrics = async () => {
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            const isEnrolled = await LocalAuthentication.isEnrolledAsync();

            if (hasHardware && isEnrolled) {
                const result = await LocalAuthentication.authenticateAsync({
                    promptMessage: t('auth.unlockScreen.prompt'),
                    fallbackLabel: t('auth.unlockScreen.fallback'),
                });

                if (result.success) {
                    login();
                }
            }
        } catch (error) {
            console.log('Biometric error:', error);
        }
    };

    const handleUnlock = async (overridePin?: string) => {
        const pinToVerify = overridePin || pin;

        if (pinToVerify.length < 4) {
            Alert.alert(t('auth.unlockScreen.incomplete'), t('auth.unlockScreen.incompleteMsg'));
            return;
        }

        setLoading(true);

        await new Promise(r => setTimeout(r, 300));

        const isValid = await verifyPin(pinToVerify);
        setLoading(false);

        if (isValid) {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }).start(() => {
                login();
            });
        } else {
            Alert.alert(t('auth.unlockScreen.denied'), t('auth.unlockScreen.deniedMsg'));
            setPin('');
        }
    };

    const renderPinDots = () => {
        return (
            <View style={styles.pinDotsContainer}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <View
                        key={i}
                        style={[
                            styles.pinDotContainer,
                            {
                                borderColor: theme.textSecondary + '30',
                                backgroundColor: i < pin.length ? theme.primary : 'transparent'
                            }
                        ]}
                    />
                ))}
            </View>
        );
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle="light-content" backgroundColor={theme.background} />

            <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
                {/* Background Gradient */}
                <LinearGradient
                    colors={[theme.primary + '08', theme.background]}
                    style={styles.backgroundGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                />

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardAvoid}
                >
                    <View style={styles.content}>
                        {/* Header */}
                        <View style={styles.header}>
                            <LinearGradient
                                colors={[theme.primary, theme.secondary]}
                                style={styles.iconGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Icon name="lock-closed" size={32} color="#FFFFFF" />
                            </LinearGradient>

                            <Typography
                                size="xxl"
                                weight="bold"
                                style={[styles.title, { color: theme.text }]}
                            >
                                {t('auth.unlockScreen.welcome')}
                            </Typography>

                            <Typography
                                size="m"
                                color={theme.textSecondary}
                                style={styles.subtitle}
                            >
                                {t('auth.unlockScreen.subtitle')}
                            </Typography>
                        </View>

                        {/* PIN Input */}
                        <View style={styles.pinSection}>
                            <Typography
                                size="s"
                                color={theme.textSecondary}
                                weight="600"
                                style={styles.pinLabel}
                            >
                                {t('auth.unlockScreen.label')}
                            </Typography>

                            {renderPinDots()}

                            {/* Hidden Input */}
                            <TextInput
                                style={styles.hiddenInput}
                                value={pin}
                                onChangeText={(text) => {
                                    const numericText = text.replace(/[^0-9]/g, '');
                                    setPin(numericText);
                                    if (numericText.length === 6) {
                                        handleUnlock(numericText);
                                    }
                                }}
                                keyboardType="number-pad"
                                maxLength={6}
                                secureTextEntry
                                autoFocus
                                caretHidden
                            />

                            {/* Unlock Button */}
                            <TouchableOpacity
                                style={[
                                    styles.unlockButton,
                                    {
                                        backgroundColor: pin.length >= 4 ? theme.primary : theme.border,
                                    }
                                ]}
                                onPress={() => handleUnlock()}
                                disabled={pin.length < 4 || loading}
                                activeOpacity={0.8}
                            >
                                <Typography
                                    size="m"
                                    weight="600"
                                    color="#FFFFFF"
                                >
                                    {loading ? t('auth.unlockScreen.verifying') : t('auth.unlockScreen.button')}
                                </Typography>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={checkBiometrics}
                                style={styles.biometricButton}
                                activeOpacity={0.6}
                            >
                                <View style={[styles.biometricIcon, { backgroundColor: theme.primary + '15' }]}>
                                    <Icon name={biometricLabel === 'Face ID' ? 'scan' : 'finger-print'} size={28} color={theme.primary} />
                                </View>
                                <Typography
                                    size="s"
                                    color={theme.primary}
                                    weight="600"
                                    style={{ marginTop: 8 }}
                                >
                                    {t('auth.unlockScreen.use', { type: biometricLabel })}
                                </Typography>
                            </TouchableOpacity>

                            {/* Forgot PIN */}
                            <TouchableOpacity
                                style={styles.forgotContainer}
                                onPress={() => Alert.alert(
                                    t('auth.unlockScreen.resetTitle'),
                                    t('auth.unlockScreen.resetMsg'),
                                    [{ text: 'OK' }]
                                )}
                            >
                                <Typography
                                    size="s"
                                    color={theme.textSecondary}
                                >
                                    {t('auth.unlockScreen.forgot')}
                                </Typography>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Animated.View>
        </ScreenWrapper >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backgroundGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    keyboardAvoid: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 48,
    },
    iconGradient: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    title: {
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        textAlign: 'center',
        maxWidth: 280,
        lineHeight: 22,
    },
    pinSection: {
        alignItems: 'center',
    },
    pinLabel: {
        marginBottom: 20,
        letterSpacing: 2,
        opacity: 0.7,
    },
    pinDotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 40,
    },
    pinDotContainer: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 2,
        marginHorizontal: 8,
    },
    hiddenInput: {
        position: 'absolute',
        width: 1,
        height: 1,
        opacity: 0,
    },
    unlockButton: {
        width: '100%',
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
    },
    biometricButton: {
        alignItems: 'center',
        marginBottom: 24,
    },
    biometricIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    forgotContainer: {
        padding: 16,
    },
});