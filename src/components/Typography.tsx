import React from 'react';
import { Text, TextProps, StyleSheet, TextStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONT_SIZE } from '../constants/theme';

interface TypographyProps extends TextProps {
    size?: keyof typeof FONT_SIZE;
    color?: string;
    weight?: 'normal' | 'bold' | '500' | '600' | '700' | '800';
    align?: 'left' | 'center' | 'right' | 'justify';
    centered?: boolean;
    opacity?: number;
}

export const Typography: React.FC<TypographyProps> = ({
    children,
    style,
    size = 'm',
    color,
    weight = 'normal',
    align,
    centered,
    opacity,
    ...props
}) => {
    const { theme } = useTheme();

    const textStyle: TextStyle = {
        fontSize: FONT_SIZE[size],
        color: color || theme.text,
        fontWeight: weight as any,
        textAlign: centered ? 'center' : align,
        opacity: opacity,
    };

    return (
        <Text style={[textStyle, style]} {...props}>
            {children}
        </Text>
    );
};
