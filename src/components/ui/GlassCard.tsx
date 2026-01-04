import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { BORDER_RADIUS } from '../../constants/theme';
import { BlurView } from 'expo-blur';

interface GlassCardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    intensity?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, style, intensity = 50 }) => {
    const { theme, isDark } = useTheme();

    // On Android, we might need a more opaque background since we don't have true blur in all cases
    const backgroundColor = Platform.OS === 'ios' ? theme.glass : (isDark ? 'rgba(30, 41, 59, 0.85)' : 'rgba(255, 255, 255, 0.9)');

    return (
        <View style={[
            styles.container,
            {
                backgroundColor,
                borderColor: theme.glassBorder,
                boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.5)' : '0 4px 12px rgba(0, 0, 0, 0.1)'
            },
            style
        ]}>
            {Platform.OS === 'ios' ? (
                <BlurView intensity={intensity} tint={isDark ? 'dark' : 'light'} style={styles.blur}>
                    {children}
                </BlurView>
            ) : (
                <View style={styles.androidContent}>
                    {children}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderWidth: 1,
        overflow: 'hidden',
        elevation: 5,
    },
    blur: {
        padding: 16,
    },
    androidContent: {
        padding: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.05)', // Subtle additional layer for Android
    }
});
