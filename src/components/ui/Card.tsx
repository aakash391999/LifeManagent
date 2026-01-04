import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    variant?: 'elevated' | 'flat' | 'outlined';
    padding?: number;
}

export const Card = ({ children, style, variant = 'elevated', padding = 16 }: CardProps) => {
    const { theme } = useTheme();

    const getVariantStyle = () => {
        if (variant === 'flat') return { backgroundColor: theme.card };
        if (variant === 'outlined') return { backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border };

        // Elevated (Default)
        return {
            backgroundColor: theme.card,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 5,
            elevation: 3, // Android shadow
            borderWidth: 0.5,
            borderColor: 'rgba(0,0,0,0.02)'
        };
    };

    return (
        <View style={[styles.card, getVariantStyle(), { padding }, style]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
    }
});
