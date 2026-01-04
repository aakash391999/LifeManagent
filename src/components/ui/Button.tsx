import React from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator, Animated } from 'react-native';
import { Typography } from '../Typography';
import { useTheme } from '../../context/ThemeContext';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 's' | 'm' | 'l';
    loading?: boolean;
    icon?: React.ReactNode;
    style?: any;
    disabled?: boolean;
}

export const Button = ({
    title,
    onPress,
    variant = 'primary',
    size = 'm',
    loading = false,
    icon,
    style,
    disabled = false
}: ButtonProps) => {
    const { theme } = useTheme();
    const scaleValue = React.useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleValue, {
            toValue: 0.96,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleValue, {
            toValue: 1,
            useNativeDriver: true,
        }).start();
    };

    const getBackgroundColor = () => {
        if (disabled) return theme.border;
        if (variant === 'primary') return theme.primary;
        if (variant === 'secondary') return theme.card;
        return 'transparent';
    };

    const getTextColor = () => {
        if (disabled) return theme.textSecondary;
        if (variant === 'primary') return '#FFFFFF';
        if (variant === 'outline') return theme.primary;
        if (variant === 'ghost') return theme.textSecondary;
        return theme.text;
    };

    const getBorder = () => {
        if (variant === 'outline') return { borderWidth: 1, borderColor: theme.primary };
        return {};
    };

    const getPadding = () => {
        if (size === 's') return 8;
        if (size === 'l') return 16;
        return 12; // m
    };

    return (
        <WrappedTouchableOpacity
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled || loading}
            style={[
                styles.container,
                {
                    backgroundColor: getBackgroundColor(),
                    padding: getPadding(),
                    ...getBorder()
                },
                style,
                { transform: [{ scale: scaleValue }] }
            ]}
        >
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <>
                    {icon && <React.Fragment>{icon}</React.Fragment>}
                    <Typography
                        weight="bold"
                        size={size === 'l' ? 'l' : size === 's' ? 's' : 'm'}
                        color={getTextColor()}
                        style={icon ? { marginLeft: 8 } : {}}
                    >
                        {title}
                    </Typography>
                </>
            )}
        </WrappedTouchableOpacity>
    );
};

const WrappedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

const styles = StyleSheet.create({
    container: {
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    }
});
