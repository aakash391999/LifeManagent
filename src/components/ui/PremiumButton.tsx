import React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography } from '../Typography';
import { Icon } from './Icon';
import { useTheme } from '../../context/ThemeContext';
import { BORDER_RADIUS, SPACING } from '../../constants/theme';

interface PremiumButtonProps {
    title: string;
    onPress: () => void;
    style?: ViewStyle;
    textStyle?: TextStyle;
    colors?: string[];
    loading?: boolean;
    disabled?: boolean;
    icon?: string;
    iconSize?: number;
}

export const PremiumButton: React.FC<PremiumButtonProps> = ({
    title,
    onPress,
    style,
    textStyle,
    colors,
    loading,
    disabled,
    icon,
    iconSize = 20
}) => {
    const { theme } = useTheme();
    const buttonColors = colors || [theme.primary, theme.primaryLight || theme.primary];

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
            style={[
                styles.container,
                { boxShadow: `0 4px 8px ${theme.primary}4D` },
                style
            ]}
        >
            <LinearGradient
                colors={buttonColors as [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
            >
                <View style={styles.content}>
                    {icon && !loading && (
                        <Icon name={icon as any} size={iconSize} color="#FFFFFF" style={{ marginRight: 8 }} />
                    )}
                    <Typography
                        weight="bold"
                        color="#FFFFFF"
                        style={[styles.text, textStyle]}
                    >
                        {loading ? '...' : title}
                    </Typography>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: BORDER_RADIUS.m,
        overflow: 'hidden',
        shadowColor: '#000', // Default, will be overridden or we can use theme in style prop
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    gradient: {
        paddingVertical: SPACING.m,
        paddingHorizontal: SPACING.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        fontSize: 16,
        letterSpacing: 0.5,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    }
});
