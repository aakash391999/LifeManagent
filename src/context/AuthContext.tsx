import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

interface AuthContextType {
    isAuthenticated: boolean;
    isOnboarded: boolean;
    hasPin: boolean;
    isBiometricEnabled: boolean;
    isLoading: boolean;
    completeOnboarding: () => Promise<void>;
    setPin: (pin: string) => Promise<void>;
    verifyPin: (pin: string) => Promise<boolean>;
    enableBiometrics: () => Promise<void>;
    disableBiometrics: () => Promise<void>;
    checkAuth: () => Promise<void>;
    login: () => void;
    logout: () => void;
    userData: { name: string } | null;
    updateProfile: (data: { name: string }) => Promise<void>;
    setIgnoreBackground: (value: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isOnboarded, setIsOnboarded] = useState(false);
    const [hasPin, setHasPin] = useState(false);
    const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
    const [userData, setUserData] = useState<{ name: string } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const appState = useRef(AppState.currentState);
    const ignoreBackground = useRef(false);

    useEffect(() => {
        checkAuth();
    }, []);

    // Auto-lock on background
    useEffect(() => {
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (
                appState.current.match(/active/) &&
                (nextAppState === 'background' || nextAppState === 'inactive')
            ) {
                // App going to background/inactive
                if (isAuthenticated && hasPin && !ignoreBackground.current) {
                    setIsAuthenticated(false);
                }
            }

            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [isAuthenticated, hasPin]);

    const checkAuth = async () => {
        try {
            const onboarded = await AsyncStorage.getItem('has_onboarded');
            const pin = await AsyncStorage.getItem('user_pin');
            const bioEnabled = await AsyncStorage.getItem('is_biometric_enabled');
            const storedUserData = await AsyncStorage.getItem('user_data');

            setIsOnboarded(!!onboarded);
            setHasPin(!!pin);
            setIsBiometricEnabled(!!bioEnabled);
            if (storedUserData) {
                setUserData(JSON.parse(storedUserData));
            }
        } catch (error) {
            console.error('Auth check failed', error);
        } finally {
            setIsLoading(false);
        }
    };

    const completeOnboarding = async () => {
        try {
            await AsyncStorage.setItem('has_onboarded', 'true');
            setIsOnboarded(true);
        } catch (error) {
            console.error('Failed to set onboarding status', error);
        }
    };

    const setPin = async (pin: string) => {
        try {
            // In a real app, hash this PIN before storing
            await AsyncStorage.setItem('user_pin', pin);
            setHasPin(true);
        } catch (error) {
            console.error('Failed to set PIN', error);
        }
    };

    const verifyPin = async (inputPin: string): Promise<boolean> => {
        try {
            const storedPin = await AsyncStorage.getItem('user_pin');
            return storedPin === inputPin;
        } catch (error) {
            return false;
        }
    };

    const enableBiometrics = async () => {
        try {
            await AsyncStorage.setItem('is_biometric_enabled', 'true');
            setIsBiometricEnabled(true);
        } catch (error) {
            console.error('Failed to enable biometrics', error);
        }
    };

    const disableBiometrics = async () => {
        try {
            await AsyncStorage.removeItem('is_biometric_enabled');
            setIsBiometricEnabled(false);
        } catch (error) {
            console.error('Failed to disable biometrics', error);
        }
    };

    const updateProfile = async (data: { name: string }) => {
        try {
            await AsyncStorage.setItem('user_data', JSON.stringify(data));
            setUserData(data);
        } catch (error) {
            console.error('Failed to update profile', error);
        }
    };

    const login = () => setIsAuthenticated(true);
    const logout = () => setIsAuthenticated(false);

    return (
        <AuthContext.Provider value={{
            isAuthenticated,
            isOnboarded,
            hasPin,
            isBiometricEnabled,
            isLoading,
            completeOnboarding,
            setPin,
            verifyPin,
            enableBiometrics,
            disableBiometrics,
            checkAuth,
            login,
            logout,
            userData,
            updateProfile,
            setIgnoreBackground: (value: boolean) => { ignoreBackground.current = value; }
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
