import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Share, Animated, StatusBar, Modal, FlatList, TouchableWithoutFeedback, Dimensions } from 'react-native';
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
import { seedDemoData } from '../../services/seedService';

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
                <View
                    style={[
                        styles.settingItem,
                        {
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
                </View>
            </TouchableOpacity>
        );
    };

    const renderThemeSelector = () => {
        const themes: { mode: ThemeMode; label: string }[] = [
            { mode: 'light', label: t('settings.themes.light') },
            { mode: 'dark', label: t('settings.themes.dark') },
            { mode: 'midnight', label: t('settings.themes.midnight') },
            { mode: 'forest', label: t('settings.themes.forest') },
            { mode: 'ocean', label: t('settings.themes.ocean') },
            { mode: 'sunset', label: t('settings.themes.sunset') },
            { mode: 'aurora', label: t('settings.themes.aurora') },
            { mode: 'rose', label: t('settings.themes.rose') },
            { mode: 'cyberpunk', label: t('settings.themes.cyberpunk') },
        ];

        return (
            <View style={[styles.themeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.themeSelectorGrid}>
                    {themes.map((t) => {
                        const isActive = themeMode === t.mode;
                        const themeColors = COLORS[t.mode];

                        return (
                            <TouchableOpacity
                                key={t.mode}
                                style={[
                                    styles.themeOptionCompact,
                                    {
                                        borderColor: isActive ? theme.primary : 'transparent',
                                    }
                                ]}
                                onPress={() => setTheme(t.mode)}
                                activeOpacity={0.8}
                            >
                                <View style={[styles.themeColorBubble, { backgroundColor: themeColors.background, borderColor: themeColors.border || theme.border }]}>
                                    <View style={[styles.colorDot, { backgroundColor: themeColors.primary }]} />
                                    {isActive && (
                                        <View style={[styles.smallActiveBadge, { backgroundColor: theme.primary }]}>
                                            <Icon name="checkmark" size={8} color="#FFFFFF" />
                                        </View>
                                    )}
                                </View>
                                <Typography
                                    size="xs"
                                    weight={isActive ? "700" : "500"}
                                    style={{
                                        color: theme.text,
                                        marginTop: 6,
                                        fontSize: 10
                                    }}
                                    numberOfLines={1}
                                    centered
                                >
                                    {t.label}
                                </Typography>
                            </TouchableOpacity>
                        );
                    })}
                </View>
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

                    <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <SettingItem
                            title={t('settings.items.appLanguage')}
                            icon="earth"
                            color={theme.primary}
                            showChevron={true}
                            onPress={() => setLanguageModalVisible(true)}
                        />
                    </View>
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

                    <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <SettingItem
                            title={t('settings.items.biometricUnlock')}
                            icon="finger-print"
                            color={theme.primary}
                            showSwitch={true}
                            switchValue={isBiometricEnabled}
                            onSwitchChange={(v: any) => { v ? enableBiometrics() : disableBiometrics() }}
                        />

                        <View style={[styles.itemSeparator, { backgroundColor: theme.border }]} />

                        <SettingItem
                            title={t('settings.items.changePin')}
                            icon="keypad"
                            color={theme.primary}
                            showChevron={true}
                            onPress={() => navigation.navigate('SetPin')}
                        />

                        <View style={[styles.itemSeparator, { backgroundColor: theme.border }]} />

                        <View style={[styles.itemSeparator, { backgroundColor: theme.border }]} />

                        <SettingItem
                            title={t('settings.items.manageTags')}
                            icon="pricetag"
                            color={theme.primary}
                            showChevron={true}
                            onPress={() => navigation.navigate('TagManager')}
                        />

                        <View style={[styles.itemSeparator, { backgroundColor: theme.border }]} />

                        <SettingItem
                            title={t('settings.items.lockApp')}
                            icon="lock-closed"
                            isDestructive={true}
                            onPress={logout}
                        />
                    </View>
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

                    <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <SettingItem
                            title={t('settings.items.exportBackup')}
                            icon="cloud-upload"
                            color={theme.primary}
                            showChevron={true}
                            onPress={handleExportData}
                        />

                        <View style={[styles.itemSeparator, { backgroundColor: theme.border }]} />

                        <SettingItem
                            title={t('settings.items.importBackup')}
                            icon="cloud-download"
                            color={theme.primary}
                            showChevron={true}
                            onPress={handleImportData}
                        />

                        <View style={[styles.itemSeparator, { backgroundColor: theme.border }]} />

                        <SettingItem
                            title={t('settings.items.clearData')}
                            icon="trash"
                            isDestructive={true}
                            onPress={handleClearData}
                        />

                        <View style={[styles.itemSeparator, { backgroundColor: theme.border }]} />

                        <SettingItem
                            title="Generate Demo Data"
                            icon="flask"
                            color={theme.secondary}
                            onPress={() => {
                                Alert.alert(
                                    "Generate Demo Data?",
                                    "This will add sample tasks, habits, expenses and health data to your app. Existing data will be preserved.",
                                    [
                                        { text: "Cancel", style: "cancel" },
                                        {
                                            text: "Generate",
                                            onPress: async () => {
                                                const success = await seedDemoData();
                                                if (success) {
                                                    Alert.alert("Success", "Demo data generated! Please refresh or restart to see changes.");
                                                } else {
                                                    Alert.alert("Error", "Failed to generate data.");
                                                }
                                            }
                                        }
                                    ]
                                );
                            }}
                        />
                    </View>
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
                        {t('settings.about.title')}
                    </Typography>

                    <Typography size="m" color={theme.textSecondary}>
                        {t('settings.about.version')}
                    </Typography>

                    <Typography
                        size="s"
                        color={theme.textSecondary + '80'}
                        style={{ marginTop: 8, textAlign: 'center' }}
                    >
                        {t('settings.about.builtWith')}
                    </Typography>

                    <Typography
                        size="xs"
                        color={theme.textSecondary + '60'}
                        style={{ marginTop: 24 }}
                    >
                        {t('settings.about.privacy')}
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
    sectionCard: {
        borderRadius: 24,
        borderWidth: 1,
        overflow: 'hidden',
    },
    settingItem: {
        borderRadius: 0,
        borderWidth: 0,
    },
    itemSeparator: {
        height: 1,
        marginHorizontal: 20,
        opacity: 0.5,
    },
    settingItemContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    themeCard: {
        borderRadius: 24,
        borderWidth: 1,
        padding: 16,
    },
    themeSelectorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        justifyContent: 'center',
    },
    themeOptionCompact: {
        width: (Dimensions.get('window').width - 48 - 32 - 24) / 3, // ScreenWidth - OuterPadding - InnerPadding - Gaps
        alignItems: 'center',
        marginBottom: 8,
        padding: 4,
        borderWidth: 2,
        borderRadius: 16,
    },
    themeColorBubble: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    colorDot: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },
    smallActiveBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 14,
        height: 14,
        borderRadius: 7,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#FFF',
    },
    aboutSection: {
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 24,
        padding: 24,
        borderRadius: 24,
    },
    aboutIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomSpacing: {
        height: 20,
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
    }
});