import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

export interface IconProps {
    name: keyof typeof Ionicons.glyphMap;
    size?: number;
    color?: string;
    style?: any;
    opacity?: number;
}

export const Icon = ({ name, size = 24, color, style, opacity }: IconProps) => {
    const { theme } = useTheme();
    return <Ionicons name={name} size={size} color={color || theme.text} style={[style, opacity !== undefined && { opacity }]} />;
};
