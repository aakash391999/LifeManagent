import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, ThemeType } from '../constants/theme';

export type ThemeMode =
    | 'light'
    | 'dark'
    | 'midnight'
    | 'forest'
    | 'ocean'
    | 'sunset'
    | 'aurora'
    | 'rose'
    | 'cyberpunk';


interface ThemeContextType {
    theme: ThemeType;
    isDark: boolean;
    themeMode: ThemeMode;
    setTheme: (mode: ThemeMode) => void;
    setAccentColor: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const systemScheme = useColorScheme();
    const [themeMode, setThemeMode] = useState<ThemeMode>(systemScheme === 'dark' ? 'dark' : 'light');
    const [accentColor, setAccentColor] = useState(COLORS.light.primary); // Default, overridden by theme

    useEffect(() => {
        loadTheme();
    }, []);

    // Effect to update status bar style or other global theme side effects could go here

    const loadTheme = async () => {
        try {
            const storedTheme = await AsyncStorage.getItem('app_theme');
            const storedAccent = await AsyncStorage.getItem('app_accent');

            const validThemes: ThemeMode[] = ['light', 'dark', 'midnight', 'forest', 'ocean', 'sunset', 'aurora', 'rose', 'cyberpunk'];
            if (storedTheme && validThemes.includes(storedTheme as ThemeMode)) {
                setThemeMode(storedTheme as ThemeMode);
            } else {
                setThemeMode(systemScheme === 'dark' ? 'dark' : 'light');
            }

            if (storedAccent) {
                setAccentColor(storedAccent);
            }
        } catch (error) {
            console.error('Failed to load theme', error);
        }
    };

    const setTheme = async (mode: ThemeMode) => {
        setThemeMode(mode);
        try {
            await AsyncStorage.setItem('app_theme', mode);
        } catch (error) {
            console.error('Failed to save theme', error);
        }
    };

    const updateAccent = async (color: string) => {
        setAccentColor(color);
        try {
            await AsyncStorage.setItem('app_accent', color);
        } catch (error) {
            console.error('Failed to save accent', error);
        }
    };

    // Derived properties
    const isDark = !['light', 'rose'].includes(themeMode);

    // Select the base palette from COLORS
    const basePalette = COLORS[themeMode] || COLORS.light;

    // Construct the final theme object
    // We prioritize the theme's default accent unless specifically overridden?
    // Actually, looking at previous implementation, setAccentColor overrode 'primary'.
    // For the new themes, they have distinct defaults. Let's start by using the theme's defined colors.
    // If we want to support custom accents on TOP of themes, we can keep that logic.
    // For now, let's respect the theme's definition, but if 'accentColor' was manually set (separately), we might use it.
    // However, switching themes should probably reset to that theme's default primary/accent 
    // OR we just use the theme and ignore the custom accent logic for now unless explicitly requested.
    // The previous code had:  theme = { ...COLORS..., primary: accentColor }
    // Let's assume for now we want the THEME's primary color when we switch themes.

    const theme = {
        ...basePalette,
        // If we want to support custom accent override:
        // primary: accentColor 
        // BUT, for a multi-theme system, usually the theme dictates the palette. 
        // Let's Stick to the theme's palette for consistency first.
    };

    return (
        <ThemeContext.Provider value={{ theme, isDark, themeMode, setTheme, setAccentColor: updateAccent }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
