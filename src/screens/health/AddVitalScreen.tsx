import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    StatusBar,
    Animated,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { useTheme } from '../../context/ThemeContext';
import { addVital } from '../../services/healthService';
import { useTranslation } from 'react-i18next';

export const AddVitalScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [type, setType] = useState('');
    const [value, setValue] = useState('');
    const [unit, setUnit] = useState('');
    const [note, setNote] = useState('');

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    useEffect(() => {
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

    const predefinedTypes = [
        { label: 'Weight', unit: 'kg', icon: 'scale' },
        { label: 'Blood Pressure', unit: 'mmHg', icon: 'heart' },
        { label: 'Heart Rate', unit: 'bpm', icon: 'pulse' },
        { label: 'Glucose', unit: 'mg/dL', icon: 'water' },
        { label: 'Temperature', unit: '°C', icon: 'thermometer' },
    ];

    const handleTypeSelect = (selectedType: any) => {
        setType(selectedType.label);
        setUnit(selectedType.unit);
    };

    const handleSave = async () => {
        if (!type || !value) {
            Alert.alert(t('common.error'), t('health.addVital.errorValue'));
            return;
        }

        try {
            const now = new Date();
            await addVital({
                type,
                value,
                unit,
                date: now.toISOString(),
                time: now.toLocaleTimeString(),
                note
            });
            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert(t('common.error'), t('health.addVital.saveError'));
        }
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
            <LinearGradient
                colors={['#7B1FA2' + '08', theme.background]}
                style={StyleSheet.absoluteFill}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                        <Icon name="close" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <Typography weight="bold" size="xl">{t('health.addVital.title')}</Typography>
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={!type || !value}
                        style={[styles.saveButton, { backgroundColor: (!type || !value) ? theme.border : '#7B1FA2' }]}
                    >
                        <Typography weight="bold" color="#FFFFFF">{t('health.addVital.save')}</Typography>
                    </TouchableOpacity>
                </Animated.View>

                <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <Typography style={styles.label}>{t('health.addVital.type')}</Typography>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
                        {predefinedTypes.map((t) => (
                            <TouchableOpacity
                                key={t.label}
                                style={[
                                    styles.typeCard,
                                    type === t.label && { backgroundColor: '#7B1FA2', borderColor: '#7B1FA2' }
                                ]}
                                onPress={() => handleTypeSelect(t)}
                            >
                                <Icon name={t.icon as any} size={24} color={type === t.label ? '#FFFFFF' : '#7B1FA2'} />
                                <Typography
                                    size="s"
                                    weight="600"
                                    style={{ marginTop: 8, color: type === t.label ? '#FFFFFF' : theme.text }}
                                >
                                    {t.label}
                                </Typography>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <View style={styles.formGroup}>
                        <Typography style={styles.label}>{t('health.addVital.value')}</Typography>
                        <View style={styles.valueRow}>
                            <TextInput
                                style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border }]}
                                value={value}
                                onChangeText={setValue}
                                placeholder="0"
                                placeholderTextColor={theme.textSecondary}
                                keyboardType="numeric"
                                autoFocus={type !== ''}
                            />
                            <Typography style={{ marginLeft: 12, width: 60 }} color={theme.textSecondary}>{unit}</Typography>
                        </View>
                    </View>

                    <View style={styles.formGroup}>
                        <Typography style={styles.label}>{t('health.addVital.notes')} <Typography size="xs" color={theme.textSecondary + '60'}>({t('common.optional')})</Typography></Typography>
                        <TextInput
                            style={[styles.input, { color: theme.text, borderColor: theme.border, minHeight: 80 }]}
                            value={note}
                            onChangeText={setNote}
                            placeholder={t('health.addVital.notesPlaceholder') || 'Add context...'}
                            placeholderTextColor={theme.textSecondary + '60'}
                            multiline
                        />
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
    },
    closeButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    saveButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
    },
    label: {
        marginBottom: 12,
        fontWeight: '600',
        fontSize: 14,
        color: '#666',
    },
    typeScroll: {
        marginBottom: 24,
        maxHeight: 100,
    },
    typeCard: {
        width: 100,
        height: 90,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        backgroundColor: '#FFFFFF',
    },
    formGroup: {
        marginBottom: 24,
    },
    valueRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    input: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        fontSize: 18,
        backgroundColor: '#FFFFFF',
    }
});
