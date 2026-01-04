import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    TextInput,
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

export const ProfileSetupScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { updateProfile } = useAuth();
    const [name, setName] = useState('');

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const inputSlide = useRef(new Animated.Value(50)).current;
    const iconScale = useRef(new Animated.Value(0.8)).current;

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
            Animated.spring(iconScale, {
                toValue: 1,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleContinue = async () => {
        if (!name.trim()) return;

        await updateProfile({ name: name.trim() });

        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(inputSlide, {
                toValue: -50,
                duration: 300,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start(() => {
            navigation.navigate('SetPin');
        });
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
                        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
                            <LinearGradient
                                colors={[theme.primary, theme.secondary]}
                                style={styles.iconContainer}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Icon name="person" size={36} color="#FFFFFF" />
                            </LinearGradient>
                        </Animated.View>

                        <Typography
                            size="xxxl"
                            weight="bold"
                            centered
                            style={[styles.title, { color: theme.text }]}
                        >
                            {t('auth.profile.title')}
                        </Typography>

                        <Typography
                            size="m"
                            color={theme.textSecondary}
                            centered
                            style={styles.subtitle}
                        >
                            {t('auth.profile.subtitle')}
                        </Typography>
                    </View>

                    {/* Input Section */}
                    <View style={styles.inputSection}>
                        <View style={styles.inputGroup}>
                            <Typography
                                size="xs"
                                weight="800"
                                color={theme.primary}
                                style={styles.inputLabel}
                            >
                                {t('auth.profile.nameLabel')}
                            </Typography>
                            <View style={[styles.inputWrapper, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                <Icon name="person-outline" size={20} color={theme.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: theme.text }]}
                                    placeholder={t('auth.profile.namePlaceholder')}
                                    placeholderTextColor={theme.textSecondary + '80'}
                                    value={name}
                                    onChangeText={setName}
                                    autoFocus
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={[
                                styles.continueButton,
                                {
                                    backgroundColor: name.trim().length > 0 ? theme.primary : theme.border,
                                    opacity: name.trim().length > 0 ? 1 : 0.6
                                }
                            ]}
                            onPress={handleContinue}
                            disabled={name.trim().length === 0}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={name.trim().length > 0 ? [theme.primary, theme.secondary] : [theme.border, theme.border]}
                                style={styles.buttonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Typography weight="700" color="#FFFFFF" size="m">
                                    {t('auth.profile.continue')}
                                </Typography>
                                <Icon name="arrow-forward" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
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
        paddingTop: 80,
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
    inputSection: {
        flex: 1,
        justifyContent: 'center',
    },
    inputGroup: {
        marginBottom: 24,
    },
    inputLabel: {
        marginBottom: 12,
        letterSpacing: 2,
        marginLeft: 4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 64,
        borderRadius: 20,
        borderWidth: 1.5,
        paddingHorizontal: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    inputIcon: {
        marginRight: 16,
    },
    input: {
        flex: 1,
        fontSize: 18,
        fontWeight: '600',
    },
    footer: {
        paddingTop: 20,
    },
    continueButton: {
        height: 64,
        borderRadius: 32,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    buttonGradient: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
