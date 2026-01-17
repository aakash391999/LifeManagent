import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { BORDER_RADIUS } from '../../constants/theme';
import { BlurView } from 'expo-blur';

interface GlassCardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    intensity?: number;
    borderRadius?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({
    children,
    style,
    intensity = 40,
    borderRadius = BORDER_RADIUS.l
}) => {
    const { theme, isDark, themeMode } = useTheme();

    // Determine the best blur tint based on the current theme mode
    const getTint = () => {
        if (themeMode === 'light' || themeMode === 'rose') return 'light';
        if (themeMode === 'midnight' || themeMode === 'cyberpunk' || themeMode === 'dark') return 'dark';
        return 'default'; // Good for Forest, Ocean, Sunset, etc.
    };


    return (
        <View style={[
            styles.container,
            {
                borderRadius,
                borderColor: theme.glassBorder,
                shadowColor: theme.shadow,
            },
            style
        ]}>
            <BlurView
                intensity={intensity}
                tint={getTint()}
                style={styles.blur}
            >
                {children}
            </BlurView>

            {/* Inner highlight/border effect for premium look */}
            <View style={[
                styles.innerBorder,
                {
                    borderRadius,
                    borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.3)'
                }
            ]} pointerEvents="none" />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderWidth: 1.5,
        overflow: 'hidden',
        ...Platform.select({
            ios: {
                // BlurView handles most of the feel
            },
            android: {
                // Elevation removed to avoid harsh shadows on glass cards
                elevation: 0,
            }
        }),
    },
    blur: {
        padding: 16,
    },
    innerBorder: {
        ...StyleSheet.absoluteFillObject,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderRightWidth: 0,
    }
});
