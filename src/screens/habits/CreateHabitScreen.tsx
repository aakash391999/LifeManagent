import React, { useState, useEffect } from 'react';
import {
    View,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    Animated,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { createHabit } from '../../services/habitService';
import { SelectPicker } from '../../components/ui/SelectPicker';
import { useTranslation } from 'react-i18next';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';

export const CreateHabitScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [name, setName] = useState('');
    const [color, setColor] = useState('#4F46E5');
    const [frequency, setFrequency] = useState('Daily');
    const [showFrequencyPicker, setShowFrequencyPicker] = useState(false);

    const fadeAnim = useState(new Animated.Value(0))[0];
    const slideAnim = useState(new Animated.Value(30))[0];

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
        ]).start();
    }, []);

    const colors = [
        { value: '#4F46E5', name: t('habits.colors.blue'), icon: 'water-outline' },
        { value: '#10B981', name: t('habits.colors.green'), icon: 'leaf-outline' },
        { value: '#EF4444', name: t('habits.colors.red'), icon: 'flame-outline' },
        { value: '#F59E0B', name: t('habits.colors.orange'), icon: 'sunny-outline' },
        { value: '#8B5CF6', name: t('habits.colors.purple'), icon: 'flower-outline' },
        { value: '#EC4899', name: t('habits.colors.cyan'), icon: 'heart-outline' },
    ];

    const frequencies = [
        { label: t('habits.frequencies.daily'), value: 'Daily' },
        { label: t('habits.frequencies.weekly'), value: 'Weekly' },
        { label: t('habits.frequencies.monthly'), value: 'Monthly' }
    ];

    const handleSave = async () => {
        if (!name.trim()) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Error', t('habits.validation.nameRequired'));
            return;
        }
        try {
            await createHabit({ name, frequency, color });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.goBack();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            <LinearGradient
                colors={['#4F46E5', '#7C3AED']}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}
                        style={styles.navBtn}
                    >
                        <Ionicons name="close" size={24} color="#FFF" />
                    </TouchableOpacity>
                    <Typography weight="800" size="xl" color="#FFF">{t('habits.newHabit')}</Typography>
                    <View style={{ width: 44 }} />
                </View>
            </LinearGradient>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                        {/* Name Input */}
                        <GlassCard intensity={isDark ? 10 : 30} style={styles.formCard}>
                            <Typography size="s" weight="800" color={isDark ? '#94A3B8' : '#64748B'} style={styles.label}>
                                {t('habits.nameLabel').toUpperCase()}
                            </Typography>
                            <TextInput
                                style={[styles.input, { color: isDark ? '#F1F5F9' : '#0F172A', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                value={name}
                                onChangeText={setName}
                                placeholder={t('habits.placeholder')}
                                placeholderTextColor={isDark ? 'rgba(148,163,184,0.4)' : 'rgba(100,116,139,0.4)'}
                                autoFocus
                            />
                        </GlassCard>

                        {/* Frequency Selection */}
                        <GlassCard intensity={isDark ? 10 : 30} style={styles.formCard}>
                            <Typography size="s" weight="800" color={isDark ? '#94A3B8' : '#64748B'} style={styles.label}>
                                {t('habits.frequency').toUpperCase()}
                            </Typography>
                            <TouchableOpacity
                                style={[styles.selectBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowFrequencyPicker(true); }}
                            >
                                <View style={styles.selectContent}>
                                    <Ionicons name="repeat" size={20} color={color} />
                                    <Typography weight="700" style={{ marginLeft: 12 }}>
                                        {frequencies.find(f => f.value === frequency)?.label}
                                    </Typography>
                                </View>
                                <Ionicons name="chevron-down" size={20} color={isDark ? '#475569' : '#CBD5E1'} />
                            </TouchableOpacity>
                        </GlassCard>

                        {/* Color Palette */}
                        <GlassCard intensity={isDark ? 10 : 30} style={styles.formCard}>
                            <Typography size="s" weight="800" color={isDark ? '#94A3B8' : '#64748B'} style={styles.label}>
                                {t('habits.colorTheme').toUpperCase()}
                            </Typography>
                            <View style={styles.colorGrid}>
                                {colors.map((c) => (
                                    <TouchableOpacity
                                        key={c.value}
                                        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setColor(c.value); }}
                                        style={[
                                            styles.colorCircle,
                                            { backgroundColor: c.value },
                                            color === c.value && styles.activeColor
                                        ]}
                                    >
                                        <Ionicons name={c.icon as any} size={20} color="#FFF" />
                                        {color === c.value && (
                                            <View style={styles.checkIcon}>
                                                <Ionicons name="checkmark" size={12} color={c.value} />
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </GlassCard>

                        <View style={styles.action}>
                            <PremiumButton
                                title={t('habits.save')}
                                onPress={handleSave}
                                disabled={!name.trim()}
                                icon="checkmark-outline"
                            />
                        </View>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>

            <SelectPicker
                visible={showFrequencyPicker}
                onClose={() => setShowFrequencyPicker(false)}
                title={t('habits.selectFrequency')}
                options={frequencies}
                onSelect={setFrequency}
                selectedValue={frequency}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    headerGradient: {
        height: 120,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    navBtn: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    formCard: {
        padding: 20,
        borderRadius: 24,
        marginBottom: 20,
    },
    label: {
        marginBottom: 12,
        marginLeft: 4,
    },
    input: {
        fontSize: 16,
        fontWeight: '700',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    selectBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 16,
    },
    selectContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        justifyContent: 'center',
    },
    colorCircle: {
        width: 54,
        height: 54,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'transparent',
    },
    activeColor: {
        borderColor: 'rgba(0,0,0,0.1)',
        transform: [{ scale: 1.1 }],
    },
    checkIcon: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 2,
    },
    action: {
        marginTop: 10,
    }
});