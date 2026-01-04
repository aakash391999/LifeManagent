import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert, Button } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import * as LocalAuthentication from 'expo-local-authentication';

export const BiometricSetupScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { enableBiometrics, completeOnboarding, login } = useAuth();
    const [biometricType, setBiometricType] = useState<LocalAuthentication.AuthenticationType[]>([]);
    const [isSupported, setIsSupported] = useState(false);

    useEffect(() => {
        (async () => {
            const compatible = await LocalAuthentication.hasHardwareAsync();
            setIsSupported(compatible);
            if (compatible) {
                const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
                setBiometricType(types);
            }
        })();
    }, []);

    const getBiometricLabel = () => {
        if (biometricType.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
            return t('auth.biometric.types.faceId');
        }
        if (biometricType.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
            return t('auth.biometric.types.touchId');
        }
        return t('auth.biometric.types.biometrics');
    };

    const handleEnable = async () => {
        const result = await LocalAuthentication.authenticateAsync();
        if (result.success) {
            await enableBiometrics();
            finishSetup();
        } else {
            Alert.alert(t('auth.biometric.failed'), t('auth.biometric.failedMsg'));
        }
    };

    const handleSkip = () => {
        finishSetup();
    };

    const finishSetup = async () => {
        await completeOnboarding();
        login(); // Set authenticated
        // Navigation will automatically update due to isAuthenticated change in RootNavigator
    };

    return (
        <ScreenWrapper style={styles.container}>
            <Typography size="xxl" weight="bold" centered style={{ marginBottom: 16 }}>
                {t('auth.biometric.use', { type: getBiometricLabel() })}
            </Typography>
            <Typography size="m" color={theme.textSecondary} centered style={{ marginBottom: 40 }}>
                {t('auth.biometric.unlockWith', { type: getBiometricLabel() })}
            </Typography>

            {isSupported ? (
                <View style={styles.buttonContainer}>
                    <Button title={t('auth.biometric.enable', { type: getBiometricLabel() })} color={theme.primary} onPress={handleEnable} />
                    <View style={{ height: 16 }} />
                    <Button title={t('auth.biometric.skip')} color={theme.textSecondary} onPress={handleSkip} />
                </View>
            ) : (
                <View>
                    <Typography centered color={theme.error}>{t('auth.biometric.notSupported')}</Typography>
                    <Button title={t('auth.biometric.continue')} onPress={handleSkip} />
                </View>
            )}
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 24,
        justifyContent: 'center',
    },
    buttonContainer: {
        width: '100%',
    }
});
