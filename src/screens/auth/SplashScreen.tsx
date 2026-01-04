import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export const SplashScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { isLoading, isOnboarded, hasPin } = useAuth();
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Fade in animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
        }).start();

        const timer = setTimeout(() => {
            if (!isLoading) {
                if (!isOnboarded) {
                    navigation.replace('Welcome');
                } else if (hasPin) {
                    navigation.replace('Unlock');
                } else {
                    navigation.replace('Welcome'); // Fallback to Welcome if odd state, or could go straight to Main if no PIN needed
                }
            }
        }, 3000); // Enforce minimum 2s splash for branding

        return () => clearTimeout(timer);
    }, [isLoading, isOnboarded, hasPin, navigation]);

    return (
        <View style={styles.container}>
            <Image
                source={require('../../../assets/custom-splash.png')}
                style={styles.image}
                resizeMode="cover"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF', // Fallback color matching image bg likely
    },
    image: {
        width: width,
        height: height,
    }
});
