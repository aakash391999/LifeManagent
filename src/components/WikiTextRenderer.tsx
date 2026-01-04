import React from 'react';
import { Text, StyleSheet, TouchableOpacity, View, StyleProp, TextStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from './Typography';

interface WikiTextRendererProps {
    text: string;
    style?: StyleProp<TextStyle>;
}

export const WikiTextRenderer = ({ text, style }: WikiTextRendererProps) => {
    const { theme } = useTheme();
    const navigation = useNavigation<any>();

    if (!text) return null;

    // Regex to capture [[link]] pattern
    const parts = text.split(/(\[\[.*?\]\])/g);

    return (
        <Text style={[styles.baseText, { color: theme.text }, style]}>
            {parts.map((part, index) => {
                if (part.startsWith('[[') && part.endsWith(']]')) {
                    const linkContent = part.slice(2, -2); // Remove [[ and ]]
                    return (
                        <Text
                            key={index}
                            style={{ color: theme.primary, fontWeight: 'bold' }}
                            onPress={() => {
                                // Navigate to UniversalSearch with the query
                                // We can pass a param to auto-search
                                navigation.navigate('UniversalSearch', { initialQuery: linkContent });
                            }}
                        >
                            {linkContent}
                        </Text>
                    );
                }
                return <Text key={index}>{part}</Text>;
            })}
        </Text>
    );
};

const styles = StyleSheet.create({
    baseText: {
        fontSize: 16,
    }
});
