import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Share, Animated, StatusBar, Modal, FlatList, TouchableWithoutFeedback } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as FileSystem from 'expo-file-system/legacy';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme, ThemeMode } from '../../context/ThemeContext';
import { COLORS } from '../../constants/theme';
import { Icon } from '../../components/ui/Icon';
import { useAuth } from '../../context/AuthContext';
import { getDBConnection } from '../../services/database';
import { exportData, importData } from '../../services/backupService';

export const SettingsScreen = ({ navigation }: any) => {
    const { theme, isDark, themeMode, setTheme } = useTheme();
    const { logout, hasPin, enableBiometrics, disableBiometrics, isBiometricEnabled } = useAuth();
    const { t, i18n } = useTranslation();

    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(50));
    const [isLanguageModalVisible, setLanguageModalVisible] = useState(false);

    const LANGUAGES = [
        { code: 'en', label: t('settings.languageSelector.en') },
        { code: 'hi', label: t('settings.languageSelector.hi') },
        { code: 'es', label: t('settings.languageSelector.es') },
        { code: 'fr', label: t('settings.languageSelector.fr') },
        { code: 'ur', label: t('settings.languageSelector.ur') },
        { code: 'ta', label: t('settings.languageSelector.ta') },
        { code: 'pa', label: t('settings.languageSelector.pa') },
        { code: 'ar', label: t('settings.languageSelector.ar') },
        { code: 'zh', label: t('settings.languageSelector.zh') }
    ];

    // Language Selection Modal
    const changeLanguage = (lang: string) => {
        i18n.changeLanguage(lang);
        setLanguageModalVisible(false);
        // Optional: Show a small toast or confirmation if needed, but UI update is usually enough.
    };

    React.useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleExportData = async () => {
        const success = await exportData();
        if (!success) {
            // Error handling is already in the service via Alert, but we can do extra here if needed
        }
    };

    const handleImportData = async () => {
        Alert.alert(
            t('settings.items.importBackup'),
            'This will overwrite all current data with the backup. This action cannot be undone. Are you sure?',
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: 'Import & Overwrite',
                    style: 'destructive',
                    onPress: async () => {
                        const success = await importData();
                        if (success) {
                            // Ideally restart or reload app context
                        }
                    }
                }
            ]
        );
    };

    const handleClearData = () => {
        Alert.alert(t('common.warning'), 'This will wipe all data. Are you sure?', [
            { text: t('common.cancel'), style: 'cancel' },
            {
                text: t('settings.items.clearData').toUpperCase(), style: 'destructive', onPress: async () => {
                    const db = await getDBConnection();
                    await db.execAsync(`
                        DELETE FROM tasks;
                        DELETE FROM habits;
                        DELETE FROM expenses;
                        DELETE FROM notes;
                        DELETE FROM medicines;
                        DELETE FROM medicine_intake_history;
                        DELETE FROM goals;
                        DELETE FROM subjects;
                        DELETE FROM assignments;
                        DELETE FROM exams;
                        DELETE FROM timetable;
                        DELETE FROM focus_sessions;
                    `);
                    Alert.alert(t('common.success'), 'Data cleared. Please restart app.');
                }
            }
        ]);
    };

    interface SettingItemProps {
        title: string;
        icon: string;
        color?: string;
        showSwitch?: boolean;
        switchValue?: boolean;
        onSwitchChange?: (value: boolean) => void;
        onPress?: () => void;
        showChevron?: boolean;
        isDestructive?: boolean;
        disabled?: boolean;
    }

    const SettingItem = ({
        title,
        icon,
        color = theme.text,
        showSwitch = false,
        switchValue = false,
        onSwitchChange = () => { },
        onPress = undefined,
        showChevron = false,
        isDestructive = false,
        disabled = false
    }: SettingItemProps) => {
        const [scaleAnim] = useState(new Animated.Value(1));

        const handlePressIn = () => {
            Animated.spring(scaleAnim, {
                toValue: 0.98,
                useNativeDriver: true,
            }).start();
        };

        const handlePressOut = () => {
            Animated.spring(scaleAnim, {
                toValue: 1,
                useNativeDriver: true,
            }).start();
        };

        return (
            <TouchableOpacity
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={0.7}
                disabled={disabled || (!onPress && !showSwitch)}
            >
                <Animated.View
                    style={[
                        styles.settingItem,
                        {
                            backgroundColor: theme.card,
                            borderColor: theme.border,
                            transform: [{ scale: scaleAnim }],
                            opacity: disabled ? 0.6 : 1
                        }
                    ]}
                >
                    <View style={styles.settingItemContent}>
                        <View style={styles.settingIconContainer}>
                            <LinearGradient
                                colors={isDestructive ? [theme.error, theme.error + 'DD'] : [color + '20', color + '10']}
                                style={styles.iconGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Icon name={icon as any} size={20} color={isDestructive ? '#FFFFFF' : color} />
                            </LinearGradient>
                            <Typography
                                weight="600"
                                style={{
                                    marginLeft: 16,
                                    color: isDestructive ? theme.error : theme.text
                                }}
                            >
                                {title}
                            </Typography>
                        </View>

                        {showSwitch ? (
                            <Switch
                                value={switchValue}
                                onValueChange={onSwitchChange}
                                trackColor={{ false: theme.border, true: color }}
                                thumbColor={theme.card}
                            />
                        ) : showChevron ? (
                            <Icon name="chevron-forward" size={20} color={theme.textSecondary} />
                        ) : (
                            <View style={styles.arrowPlaceholder} />
                        )}
                    </View>
                </Animated.View>
            </TouchableOpacity>
        );
    };

    const renderThemeSelector = () => {
        const themes: { mode: ThemeMode; color: string; label: string }[] = [
            { mode: 'light', color: '#6366F1', label: 'Light' },
            { mode: 'dark', color: '#1E293B', label: 'Dark' },
            { mode: 'midnight', color: '#0F172A', label: 'Midnight' },
            { mode: 'forest', color: '#064E3B', label: 'Forest' },
        ];

        return (
            <View style={styles.themeSelectorContainer}>
                {themes.map((t) => {
                    const isActive = themeMode === t.mode;
                    return (
                        <TouchableOpacity
                            key={t.mode}
                            style={[
                                styles.themeOption,
                                {
                                    borderColor: isActive ? theme.primary : 'transparent',
                                    backgroundColor: t.color
                                }
                            ]}
                            onPress={() => setTheme(t.mode)}
                            activeOpacity={0.8}
                        >
                            {isActive && (
                                <View style={styles.activeThemeBadge}>
                                    <Icon name="checkmark" size={12} color="#FFFFFF" />
                                </View>
                            )}
                            <Typography
                                size="xs"
                                weight="700"
                                style={{
                                    color: t.mode === 'light' ? '#0F172A' : '#FFFFFF',
                                    marginTop: 40
                                }}
                            >
                                {t.label}
                            </Typography>
                        </TouchableOpacity>
                    );
                })}
            </View>
        );
    };

    return (
        <ScreenWrapper>


            {/* Background Gradient */}
            <LinearGradient
                colors={[theme.primary + '05', theme.background]}
                style={styles.backgroundGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            {/* Header */}
            <Animated.View
                style={[
                    styles.header,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }]
                    }
                ]}
            >
                <Typography weight="bold" size="xxxl" style={{ color: theme.text }}>
                    {t('settings.title')}
                </Typography>
                <Typography size="s" color={theme.textSecondary} style={{ marginTop: 4 }}>
                    {t('settings.subtitle')}
                </Typography>
            </Animated.View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Language Section */}
                <Animated.View
                    style={[
                        styles.section,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Typography
                        weight="bold"
                        size="s"
                        color={theme.textSecondary}
                        style={styles.sectionTitle}
                    >
                        {t('settings.sections.language')}
                    </Typography>

                    <SettingItem
                        title={t('settings.items.appLanguage')}
                        icon="earth"
                        color={theme.primary}
                        showChevron={true}
                        onPress={() => setLanguageModalVisible(true)}
                    />
                </Animated.View>

                <Animated.View
                    style={[
                        styles.section,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Typography
                        weight="bold"
                        size="s"
                        color={theme.textSecondary}
                        style={styles.sectionTitle}
                    >
                        {t('settings.sections.appearance')}
                    </Typography>

                    {renderThemeSelector()}
                </Animated.View>

                {/* Security Section */}
                <Animated.View
                    style={[
                        styles.section,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Typography
                        weight="bold"
                        size="s"
                        color={theme.textSecondary}
                        style={styles.sectionTitle}
                    >
                        {t('settings.sections.security')}
                    </Typography>

                    <SettingItem
                        title={t('settings.items.biometricUnlock')}
                        icon="finger-print"
                        color={theme.primary}
                        showSwitch={true}
                        switchValue={isBiometricEnabled}
                        onSwitchChange={(v: any) => { v ? enableBiometrics() : disableBiometrics() }}
                    />

                    <SettingItem
                        title={t('settings.items.changePin')}
                        icon="keypad"
                        color={theme.primary}
                        showChevron={true}
                        onPress={() => navigation.navigate('SetPin')}
                    />

                    <SettingItem
                        title="Manage Tags"
                        icon="pricetag"
                        color={theme.primary}
                        showChevron={true}
                        onPress={() => navigation.navigate('TagManager')}
                    />

                    <SettingItem
                        title={t('settings.items.lockApp')}
                        icon="lock-closed"
                        isDestructive={true}
                        onPress={logout}
                    />
                </Animated.View>

                {/* Data Section */}
                <Animated.View
                    style={[
                        styles.section,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Typography
                        weight="bold"
                        size="s"
                        color={theme.textSecondary}
                        style={styles.sectionTitle}
                    >
                        {t('settings.sections.data')}
                    </Typography>

                    <SettingItem
                        title={t('settings.items.exportBackup')}
                        icon="cloud-upload"
                        color={theme.primary}
                        showChevron={true}
                        onPress={handleExportData}
                    />

                    <SettingItem
                        title={t('settings.items.importBackup') || "Import Backup"}
                        icon="cloud-download"
                        color={theme.primary}
                        showChevron={true}
                        onPress={handleImportData}
                    />

                    <SettingItem
                        title={t('settings.items.clearData')}
                        icon="trash"
                        isDestructive={true}
                        onPress={handleClearData}
                    />
                </Animated.View>

                {/* About Section */}
                <Animated.View
                    style={[
                        styles.aboutSection,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <LinearGradient
                        colors={[theme.primary + '10', theme.secondary + '10']}
                        style={{ ...styles.aboutIconContainer, backgroundColor: theme.card, }}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Icon name="cube" size={40} color={theme.primary} />
                    </LinearGradient>

                    <Typography
                        weight="bold"
                        size="l"
                        color={theme.text}
                        style={{ marginTop: 16, marginBottom: 4 }}
                    >
                        Offline Life Manager
                    </Typography>

                    <Typography size="m" color={theme.textSecondary}>
                        v1.0.0
                    </Typography>

                    <Typography
                        size="s"
                        color={theme.textSecondary + '80'}
                        style={{ marginTop: 8, textAlign: 'center' }}
                    >
                        Built with Expo & React Native
                    </Typography>

                    <Typography
                        size="xs"
                        color={theme.textSecondary + '60'}
                        style={{ marginTop: 24 }}
                    >
                        Your data never leaves this device
                    </Typography>
                </Animated.View>

                {/* Bottom Spacing */}
                <View style={styles.bottomSpacing} />
            </ScrollView>

            <Modal
                transparent={true}
                visible={isLanguageModalVisible}
                onRequestClose={() => setLanguageModalVisible(false)}
                animationType="fade"
            >
                <TouchableWithoutFeedback onPress={() => setLanguageModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback onPress={() => { }}>
                            <View style={[styles.modalContent, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                <Typography weight="bold" size="l" style={{ marginBottom: 16, textAlign: 'center' }}>
                                    {t('settings.languageSelector.title')}
                                </Typography>
                                <FlatList
                                    data={LANGUAGES}
                                    keyExtractor={(item) => item.code}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            style={[styles.languageItem, { borderBottomColor: theme.border }]}
                                            onPress={() => changeLanguage(item.code)}
                                        >
                                            <Typography
                                                color={i18n.language === item.code ? theme.primary : theme.text}
                                                weight={i18n.language === item.code ? "bold" : "normal"}
                                            >
                                                {item.label}
                                            </Typography>
                                            {i18n.language === item.code && (
                                                <Icon name="checkmark" size={20} color={theme.primary} />
                                            )}
                                        </TouchableOpacity>
                                    )}
                                />
                                <TouchableOpacity
                                    style={[styles.closeButton, { backgroundColor: theme.card }]}
                                    onPress={() => setLanguageModalVisible(false)}
                                >
                                    <Typography color={theme.error} weight="600">{t('common.cancel')}</Typography>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    backgroundGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    header: {
        paddingHorizontal: 24,
        paddingBottom: 32,
    },
    content: {
        paddingHorizontal: 24,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        marginBottom: 12,
        letterSpacing: 1,
        opacity: 0.8,
    },
    settingItem: {
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    settingItemContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
    },
    settingIconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconGradient: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    arrowPlaceholder: {
        width: 20,
    },
    aboutSection: {
        alignItems: 'center',
        marginTop: 32,
        marginBottom: 40,
        padding: 24,
        borderRadius: 24,

    },
    aboutIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomSpacing: {
        height: 40,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24
    },
    modalContent: {
        width: '100%',
        maxHeight: '70%',
        borderRadius: 24,
        borderWidth: 1,
        padding: 24,
        paddingBottom: 16
    },
    languageItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)'
    },
    closeButton: {
        marginTop: 16,
        alignItems: 'center',
        paddingVertical: 12
    },
    themeSelectorContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        gap: 8,
    },
    themeOption: {
        flex: 1,
        height: 80,
        borderRadius: 16,
        borderWidth: 2,
        padding: 8,
        justifyContent: 'flex-end',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    activeThemeBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
    }
});