import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './locales/en.json';
import hi from './locales/hi.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import ur from './locales/ur.json';
import ta from './locales/ta.json';
import pa from './locales/pa.json';
import ar from './locales/ar.json';
import zh from './locales/zh.json';

const RESOURCES = {
    en: { translation: en },
    hi: { translation: hi },
    es: { translation: es },
    fr: { translation: fr },
    ur: { translation: ur },
    ta: { translation: ta },
    pa: { translation: pa },
    ar: { translation: ar },
    zh: { translation: zh }
};

const LANGUAGE_DETECTOR = {
    type: 'languageDetector' as const,
    async: true,
    detect: async (callback: (lang: string) => void) => {
        try {
            // 1. Check AsyncStorage for saved preference
            const savedLanguage = await AsyncStorage.getItem('user-language');
            if (savedLanguage) {
                return callback(savedLanguage);
            }

            // 2. Fallback to device locale
            // Localization.getLocales() returns an array, we take the first one
            const deviceLanguage = Localization.getLocales()?.[0]?.languageCode;

            // returning valid language code or fallback to 'en'
            callback(deviceLanguage || 'en');
        } catch (error) {
            console.log('Error reading language', error);
            callback('en');
        }
    },
    init: () => { },
    cacheUserLanguage: async (language: string) => {
        try {
            await AsyncStorage.setItem('user-language', language);
        } catch (error) {
            console.log('Error saving language', error);
        }
    }
};

i18n
    .use(LANGUAGE_DETECTOR)
    .use(initReactI18next)
    .init({
        compatibilityJSON: 'v4',
        resources: RESOURCES,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false // not needed for react as it escapes by default
        },
        react: {
            useSuspense: false // fix for some android issues
        }
    });

export default i18n;
