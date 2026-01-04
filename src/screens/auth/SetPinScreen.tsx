import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    TextInput,
    Alert,
    TouchableOpacity,
    Animated,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../../components/ui/Icon';
import { useTranslation } from 'react-i18next';

export const SetPinScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { setPin } = useAuth();
    const [pin, setPinValue] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [activeInput, setActiveInput] = useState<'pin' | 'confirm'>('pin');

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const iconScale = useRef(new Animated.Value(1)).current;
    const inputSlide = useRef(new Animated.Value(50)).current;
    const pinInputRef = useRef<TextInput>(null);
    const confirmPinInputRef = useRef<TextInput>(null);

    useEffect(() => {
        // Entrance animations
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(inputSlide, {
                toValue: 0,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const shakeInput = () => {
        Animated.sequence([
            Animated.timing(shakeAnim, {
                toValue: 10,
                duration: 50,
                useNativeDriver: true
            }),
            Animated.timing(shakeAnim, {
                toValue: -10,
                duration: 50,
                useNativeDriver: true
            }),
            Animated.timing(shakeAnim, {
                toValue: 10,
                duration: 50,
                useNativeDriver: true
            }),
            Animated.timing(shakeAnim, {
                toValue: 0,
                duration: 50,
                useNativeDriver: true
            }),
        ]).start();
    };

    const handleSave = async () => {
        if (pin.length < 4) {
            Animated.sequence([
                Animated.timing(iconScale, {
                    toValue: 1.2,
                    duration: 100,
                    useNativeDriver: true
                }),
                Animated.timing(iconScale, {
                    toValue: 1,
                    duration: 100,
                    useNativeDriver: true
                }),
            ]).start();
            Alert.alert(t('auth.pin.invalid'), t('auth.pin.tooShort'));
            return;
        }
        if (pin !== confirmPin) {
            shakeInput();
            Alert.alert(t('auth.pin.mismatch'), t('auth.pin.mismatchError'));
            return;
        }

        // Animate success before saving
        Animated.sequence([
            Animated.timing(progressAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
        ]).start(async () => {
            await setPin(pin);
            if (navigation.canGoBack()) {
                Alert.alert(t('auth.pin.success'), t('auth.pin.successMessage'));
                navigation.goBack();
            } else {
                navigation.navigate('BiometricSetup');
            }
        });
    };

    const renderPinDots = (value: string, isConfirm = false) => {
        const dots = [];
        const maxLength = 6;

        for (let i = 0; i < maxLength; i++) {
            const isFilled = i < value.length;
            const isActive = (isConfirm && activeInput === 'confirm') ||
                (!isConfirm && activeInput === 'pin');

            dots.push(
                <View key={i} style={styles.pinDotContainer}>
                    <View
                        style={[
                            styles.pinDotOutline,
                            {
                                borderColor: isActive ? theme.primary + '40' : theme.textSecondary + '20',
                                backgroundColor: isActive ? theme.primary + '08' : 'transparent'
                            }
                        ]}
                    >
                        {isFilled && (
                            <Animated.View
                                style={[
                                    styles.pinDotFilled,
                                    {
                                        backgroundColor: theme.primary,
                                        transform: [{ scale: iconScale }]
                                    }
                                ]}
                            />
                        )}
                    </View>
                    {i < maxLength - 1 && (
                        <View style={[styles.dotConnector, { backgroundColor: theme.textSecondary + '10' }]} />
                    )}
                </View>
            );
        }
        return dots;
    };

    const getStrengthColor = () => {
        if (pin.length === 0) return theme.textSecondary;
        if (pin.length < 4) return theme.error;
        if (pin.length < 6) return theme.warning;
        return theme.success;
    };

    const getStrengthText = () => {
        if (pin.length === 0) return t('auth.pin.strength.enter');
        if (pin.length < 4) return t('auth.pin.strength.short');
        if (pin.length < 6) return t('auth.pin.strength.good');
        return t('auth.pin.strength.strong');
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

            {/* Background Gradient */}
            <LinearGradient
                colors={[theme.primary + '05', theme.background]}
                style={styles.backgroundGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardAvoid}
            >
                <Animated.View
                    style={[
                        styles.container,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: inputSlide }]
                        }
                    ]}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        {navigation.canGoBack() && (
                            <TouchableOpacity
                                style={{ position: 'absolute', left: 0, top: 0, padding: 8 }}
                                onPress={() => navigation.goBack()}
                            >
                                <Icon name="arrow-back" size={24} color={theme.text} />
                            </TouchableOpacity>
                        )}

                        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
                            <LinearGradient
                                colors={[theme.primary, theme.secondary]}
                                style={styles.iconContainer}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Icon name="shield-checkmark" size={36} color="#FFFFFF" />
                            </LinearGradient>
                        </Animated.View>

                        <Typography
                            size="xxxl"
                            weight="bold"
                            centered
                            style={[styles.title, { color: theme.text }]}
                        >
                            {navigation.canGoBack() ? t('auth.pin.title.change') : t('auth.pin.title.setup')}
                        </Typography>

                        <Typography
                            size="m"
                            color={theme.textSecondary}
                            centered
                            style={styles.subtitle}
                        >
                            {navigation.canGoBack() ? t('auth.pin.subtitle.change') : t('auth.pin.subtitle.setup')}
                        </Typography>
                    </View>

                    {/* PIN Setup Section */}
                    <Animated.View
                        style={[
                            styles.pinSection,
                            { transform: [{ translateX: shakeAnim }] }
                        ]}
                    >
                        {/* PIN Strength Indicator */}
                        <View style={styles.strengthContainer}>
                            <Typography
                                size="s"
                                color={getStrengthColor()}
                                weight="600"
                                style={styles.strengthLabel}
                            >
                                {getStrengthText()}
                            </Typography>
                            <View style={[styles.strengthBar, { backgroundColor: theme.border }]}>
                                <Animated.View
                                    style={[
                                        styles.strengthFill,
                                        {
                                            backgroundColor: getStrengthColor(),
                                            width: Animated.multiply(progressAnim, 100).interpolate({
                                                inputRange: [0, 100],
                                                outputRange: ['0%', `${(pin.length / 6) * 100}%`]
                                            })
                                        }
                                    ]}
                                />
                            </View>
                        </View>

                        {/* Create PIN */}
                        <View style={styles.inputGroup}>
                            <View style={styles.inputHeader}>
                                <Typography
                                    size="m"
                                    weight="bold"
                                    style={{ color: theme.text }}
                                >
                                    {t('auth.pin.createLabel')}
                                </Typography>
                                <Typography
                                    size="xs"
                                    color={theme.textSecondary}
                                >
                                    {pin.length}/6 digits
                                </Typography>
                            </View>

                            <TouchableOpacity
                                style={styles.pinInputContainer}
                                onPress={() => {
                                    setActiveInput('pin');
                                    pinInputRef.current?.focus();
                                }}
                                activeOpacity={0.8}
                            >
                                <View style={styles.pinDotsRow}>
                                    {renderPinDots(pin, false)}
                                </View>
                            </TouchableOpacity>

                            {/* Hidden Input */}
                            <TextInput
                                ref={pinInputRef}
                                style={styles.hiddenInput}
                                placeholder="Enter PIN"
                                keyboardType="number-pad"
                                secureTextEntry
                                maxLength={6}
                                value={pin}
                                onChangeText={(text) => {
                                    const numericText = text.replace(/[^0-9]/g, '');
                                    setPinValue(numericText);
                                    if (numericText.length === 6) {
                                        setActiveInput('confirm');
                                        confirmPinInputRef.current?.focus();
                                    }
                                }}
                                onFocus={() => setActiveInput('pin')}
                                autoFocus
                                caretHidden
                            />
                        </View>

                        {/* Confirm PIN */}
                        <View style={[styles.inputGroup, { marginTop: 32 }]}>
                            <View style={styles.inputHeader}>
                                <Typography
                                    size="m"
                                    weight="bold"
                                    style={{ color: theme.text }}
                                >
                                    {t('auth.pin.confirmLabel')}
                                </Typography>
                                <View style={styles.matchIndicator}>
                                    <Icon
                                        name={pin === confirmPin && confirmPin.length > 0 ? "checkmark-circle" : "alert-circle"}
                                        size={16}
                                        color={pin === confirmPin && confirmPin.length > 0 ? theme.success : theme.textSecondary}
                                    />
                                    <Typography
                                        size="xs"
                                        color={pin === confirmPin && confirmPin.length > 0 ? theme.success : theme.textSecondary}
                                        style={{ marginLeft: 4 }}
                                    >
                                        {pin === confirmPin && confirmPin.length > 0 ? t('auth.pin.match') : t('auth.pin.noMatch')}
                                    </Typography>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.pinInputContainer}
                                onPress={() => {
                                    setActiveInput('confirm');
                                    confirmPinInputRef.current?.focus();
                                }}
                                activeOpacity={0.8}
                            >
                                <View style={styles.pinDotsRow}>
                                    {renderPinDots(confirmPin, true)}
                                </View>
                            </TouchableOpacity>

                            {/* Hidden Input */}
                            <TextInput
                                ref={confirmPinInputRef}
                                style={styles.hiddenInput}
                                placeholder="Confirm PIN"
                                keyboardType="number-pad"
                                secureTextEntry
                                maxLength={6}
                                value={confirmPin}
                                onChangeText={setConfirmPin}
                                onFocus={() => setActiveInput('confirm')}
                                caretHidden
                            />
                        </View>

                        {/* Security Tips */}
                        <View style={styles.tipsContainer}>
                            <Typography
                                size="xs"
                                color={theme.textSecondary}
                                weight="600"
                                style={styles.tipsTitle}
                            >
                                {t('auth.pin.securityTips')}
                            </Typography>
                            <View style={styles.tipsList}>
                                <View style={styles.tipItem}>
                                    <Icon name="checkmark-circle" size={14} color={theme.success} />
                                    <Typography size="xs" color={theme.textSecondary} style={styles.tipText}>
                                        {t('auth.pin.tip1')}
                                    </Typography>
                                </View>
                                <View style={styles.tipItem}>
                                    <Icon name="checkmark-circle" size={14} color={theme.success} />
                                    <Typography size="xs" color={theme.textSecondary} style={styles.tipText}>
                                        {t('auth.pin.tip2')}
                                    </Typography>
                                </View>
                                <View style={styles.tipItem}>
                                    <Icon name="checkmark-circle" size={14} color={theme.success} />
                                    <Typography size="xs" color={theme.textSecondary} style={styles.tipText}>
                                        {t('auth.pin.tip3')}
                                    </Typography>
                                </View>
                            </View>
                        </View>
                    </Animated.View>

                    {/* Action Button */}
                    <Animated.View
                        style={[
                            styles.footer,
                            {
                                opacity: fadeAnim,
                                transform: [{ translateY: inputSlide }]
                            }
                        ]}
                    >
                        <TouchableOpacity
                            style={[
                                styles.saveButton,
                                {
                                    backgroundColor: pin.length >= 4 && confirmPin.length >= 4 ? theme.primary : theme.border,
                                    opacity: pin.length >= 4 && confirmPin.length >= 4 ? 1 : 0.6
                                }
                            ]}
                            onPress={handleSave}
                            disabled={pin.length < 4 || confirmPin.length < 4}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={pin.length >= 4 && confirmPin.length >= 4 ?
                                    [theme.primary, theme.secondary] :
                                    [theme.border, theme.border]
                                }
                                style={styles.saveButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Icon
                                    name="lock-closed"
                                    size={20}
                                    color="#FFFFFF"
                                    style={{ marginRight: 12 }}
                                />
                                <Typography
                                    size="m"
                                    weight="600"
                                    color="#FFFFFF"
                                >
                                    {t('auth.pin.save')}
                                </Typography>
                            </LinearGradient>
                        </TouchableOpacity>

                        <Typography
                            size="xs"
                            color={theme.textSecondary}
                            centered
                            style={styles.privacyNote}
                        >
                            {t('auth.pin.privacy')}
                        </Typography>
                    </Animated.View>
                </Animated.View>
            </KeyboardAvoidingView>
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
    keyboardAvoid: {
        flex: 1,
    },
    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    title: {
        marginBottom: 12,
        lineHeight: 44,
    },
    subtitle: {
        maxWidth: 320,
        lineHeight: 22,
    },
    pinSection: {
        flex: 1,
        justifyContent: 'center',
    },
    strengthContainer: {
        marginBottom: 32,
    },
    strengthLabel: {
        marginBottom: 8,
        letterSpacing: 1,
    },
    strengthBar: {
        width: '100%',
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
    },
    strengthFill: {
        height: '100%',
        borderRadius: 3,
    },
    inputGroup: {
        marginBottom: 8,
    },
    inputHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    matchIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pinInputContainer: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.02)',
    },
    pinDotsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pinDotContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pinDotOutline: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pinDotFilled: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    dotConnector: {
        width: 8,
        height: 2,
        marginHorizontal: 4,
    },
    hiddenInput: {
        position: 'absolute',
        width: 1,
        height: 1,
        opacity: 0,
    },
    tipsContainer: {
        marginTop: 40,
        padding: 20,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.02)',
    },
    tipsTitle: {
        marginBottom: 12,
        letterSpacing: 2,
    },
    tipsList: {
        gap: 10,
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tipText: {
        marginLeft: 8,
        flex: 1,
    },
    footer: {
        paddingTop: 20,
    },
    saveButton: {
        width: '100%',
        height: 56,
        borderRadius: 28,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        marginBottom: 16,
    },
    saveButtonGradient: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    privacyNote: {
        opacity: 0.7,
        lineHeight: 16,
    },
});