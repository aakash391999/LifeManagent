import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { addTimetableEntry, getSubjects } from '../../services/studyService';
import { useTranslation } from 'react-i18next';
import { SelectPicker } from '../../components/ui/SelectPicker';
import { useFocusEffect } from '@react-navigation/native';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import * as Haptics from 'expo-haptics';

const ADD_TIMETABLE_SCREEN = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { t } = useTranslation();
    const { day } = route.params || { day: 'Monday' };

    const [subjects, setSubjects] = useState<any[]>([]);
    const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [type, setType] = useState<'Lecture' | 'Lab' | 'Tutorial'>('Lecture');
    const [room, setRoom] = useState('');

    const [showSubjectPicker, setShowSubjectPicker] = useState(false);

    React.useEffect(() => {
        loadSubjects();
    }, []);

    const loadSubjects = async () => {
        try {
            const data = await getSubjects();
            setSubjects(data);
            if (data.length > 0 && selectedSubject === null) setSelectedSubject(data[0].id!);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSave = async () => {
        if (!selectedSubject || !startTime || !endTime) {
            Alert.alert(t('common.error'), 'Please fill in all required fields');
            return;
        }

        try {
            await addTimetableEntry({
                subject_id: selectedSubject,
                day_of_week: day,
                start_time: startTime,
                end_time: endTime,
                type,
                room: room.trim(),
            });

            Alert.alert(t('common.success'), 'Timetable entry added');
            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert(t('common.error'), 'Failed to add entry');
        }
    };

    return (
        <ScrollView style={styles.container}>
            <LinearGradient
                colors={['#FF6F00', '#FF8F00']}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <TouchableOpacity onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Typography color="#FFFFFF" size="xl" weight="800" style={styles.headerTitle}>{t('study.timetable.add')}</Typography>
                <Typography color="rgba(255,255,255,0.9)" style={styles.headerSubtitle}>{day}</Typography>
            </LinearGradient>

            <View style={styles.form}>
                <View style={styles.inputGroup}>
                    <TouchableOpacity
                        onPress={() => setShowSubjectPicker(true)}
                        style={[styles.input, { backgroundColor: '#fff', borderColor: '#e0e0e0', borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                    >
                        <Typography color={selectedSubject ? '#333' : '#999'}>
                            {subjects.find(s => s.id === selectedSubject)?.name || 'Select Subject'}
                        </Typography>
                        <Ionicons name="chevron-down" size={20} color="#999" />
                    </TouchableOpacity>

                    <SelectPicker
                        visible={showSubjectPicker}
                        onClose={() => setShowSubjectPicker(false)}
                        onSelect={(value) => setSelectedSubject(value as number)}
                        title={t('study.subjects')}
                        options={subjects.map(s => ({ label: s.name, value: s.id }))}
                        selectedValue={selectedSubject}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                        <Typography weight="700" color="#333" style={styles.label}>{t('study.timetable.startTime')}</Typography>
                        <TextInput
                            style={styles.input}
                            placeholder="09:00"
                            value={startTime}
                            onChangeText={setStartTime}
                            placeholderTextColor="#999"
                        />
                    </View>

                    <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                        <Typography weight="700" color="#333" style={styles.label}>{t('study.timetable.endTime')}</Typography>
                        <TextInput
                            style={styles.input}
                            placeholder="10:00"
                            value={endTime}
                            onChangeText={setEndTime}
                            placeholderTextColor="#999"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.timetable.type')}</Typography>
                    <View style={styles.typeContainer}>
                        {(['Lecture', 'Lab', 'Tutorial'] as const).map((tiType) => (
                            <TouchableOpacity
                                key={tiType}
                                style={[
                                    styles.typeButton,
                                    type === tiType && styles.typeButtonActive
                                ]}
                                onPress={() => setType(tiType)}
                            >
                                <Typography weight="700" style={[
                                    styles.typeText,
                                    type === tiType && styles.typeTextActive
                                ]}>
                                    {t(`study.timetable.${tiType.toLowerCase()}`)}
                                </Typography>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.timetable.room')}</Typography>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Room 101"
                        value={room}
                        onChangeText={setRoom}
                        placeholderTextColor="#999"
                    />
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <LinearGradient
                        colors={['#FF6F00', '#FF8F00']}
                        style={styles.saveButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Ionicons name="checkmark-circle" size={24} color="#fff" />
                        <Typography weight="800" size="l" color="#fff" style={styles.saveButtonText}>{t('common.save')}</Typography>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    header: {
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    backButton: { marginBottom: 20 },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    headerSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.9)' },
    form: { padding: 20 },
    row: { flexDirection: 'row' },
    inputGroup: { marginBottom: 24 },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#333',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    typeContainer: { flexDirection: 'row', gap: 12 },
    typeButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#e0e0e0',
        alignItems: 'center',
    },
    typeButtonActive: {
        backgroundColor: '#FF6F00',
        borderColor: '#FF6F00',
    },
    typeText: { fontSize: 14, fontWeight: '600', color: '#666' },
    typeTextActive: { color: '#fff' },
    saveButton: {
        marginTop: 20,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#FF6F00',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    saveButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 8,
    },
    saveButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
});

export default ADD_TIMETABLE_SCREEN;
