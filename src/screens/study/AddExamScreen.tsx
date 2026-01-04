import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { addExam } from '../../services/studyService';
import { useTranslation } from 'react-i18next';
import { DatePickerModal } from '../../components/ui/DatePickerModal';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import * as Haptics from 'expo-haptics';

const AddExamScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { t } = useTranslation();
    const { subjectId, subjectName } = route.params;

    const [title, setTitle] = useState('');
    const [date, setDate] = useState<Date | undefined>();
    const [time, setTime] = useState('');
    const [location, setLocation] = useState('');
    const [syllabus, setSyllabus] = useState('');
    const [studyStatus, setStudyStatus] = useState<'Not Started' | 'Studying' | 'Ready'>('Not Started');
    const [showDatePicker, setShowDatePicker] = useState(false);

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert(t('common.error'), 'Please enter exam title');
            return;
        }

        try {
            await addExam({
                subject_id: subjectId,
                title: title.trim(),
                date: date?.toISOString().split('T')[0],
                time: time.trim(),
                location: location.trim(),
                syllabus: syllabus.trim(),
                study_status: studyStatus,
            });

            Alert.alert(t('common.success'), 'Exam added successfully');
            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert(t('common.error'), 'Failed to add exam');
        }
    };

    return (
        <ScrollView style={styles.container}>
            <LinearGradient
                colors={['#6A1B9A', '#8E24AA']}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <TouchableOpacity onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Typography color="#FFFFFF" size="xl" weight="800" style={styles.headerTitle}>{t('study.exam.add')}</Typography>
                <Typography color="rgba(255,255,255,0.9)" style={styles.headerSubtitle}>{subjectName}</Typography>
            </LinearGradient>

            <View style={styles.form}>
                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.exam.name')}</Typography>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Midterm Exam"
                        value={title}
                        onChangeText={setTitle}
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                        <Typography weight="700" color="#333" style={styles.label}>{t('study.exam.date')}</Typography>
                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Ionicons name="calendar-outline" size={20} color="#6A1B9A" />
                            <Typography color="#333" style={styles.dateText}>
                                {date ? date.toLocaleDateString() : 'Select'}
                            </Typography>
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                        <Typography weight="700" color="#333" style={styles.label}>{t('study.exam.time')}</Typography>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. 10:00 AM"
                            value={time}
                            onChangeText={setTime}
                            placeholderTextColor="#999"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.exam.location')}</Typography>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Room 101"
                        value={location}
                        onChangeText={setLocation}
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.exam.syllabus')}</Typography>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Topics covered in this exam..."
                        value={syllabus}
                        onChangeText={setSyllabus}
                        multiline
                        numberOfLines={4}
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.exam.studyStatus')}</Typography>
                    <View style={styles.statusContainer}>
                        {[
                            { key: 'Not Started', icon: 'ellipse-outline', color: '#999' },
                            { key: 'Studying', icon: 'book', color: '#FF9800' },
                            { key: 'Ready', icon: 'checkmark-circle', color: '#4CAF50' }
                        ].map((status) => (
                            <TouchableOpacity
                                key={status.key}
                                style={[
                                    styles.statusButton,
                                    studyStatus === status.key && {
                                        backgroundColor: status.color,
                                        borderColor: status.color
                                    }
                                ]}
                                onPress={() => setStudyStatus(status.key as any)}
                            >
                                <Ionicons
                                    name={status.icon as any}
                                    size={20}
                                    color={studyStatus === status.key ? '#fff' : status.color}
                                />
                                <Typography weight="700" style={[
                                    styles.statusText,
                                    studyStatus === status.key && styles.statusTextActive
                                ]}>
                                    {t(`study.exam.${status.key.toLowerCase().replace(' ', '')}`)}
                                </Typography>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <LinearGradient
                        colors={['#6A1B9A', '#8E24AA']}
                        style={styles.saveButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Ionicons name="checkmark-circle" size={24} color="#fff" />
                        <Typography weight="800" size="l" color="#fff" style={styles.saveButtonText}>{t('common.save')}</Typography>
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            <DatePickerModal
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                onSelect={(dateString: string) => {
                    setDate(new Date(dateString));
                }}
                initialDate={date?.toISOString().split('T')[0]}
            />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    backButton: {
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
    },
    form: {
        padding: 20,
    },
    row: {
        flexDirection: 'row',
    },
    inputGroup: {
        marginBottom: 24,
    },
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
    textArea: {
        height: 120,
        textAlignVertical: 'top',
    },
    dateButton: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    dateText: {
        fontSize: 16,
        color: '#333',
        marginLeft: 12,
    },
    statusContainer: {
        gap: 12,
    },
    statusButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#e0e0e0',
        gap: 12,
    },
    statusText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#666',
    },
    statusTextActive: {
        color: '#fff',
    },
    saveButton: {
        marginTop: 20,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#6A1B9A',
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

export default AddExamScreen;
