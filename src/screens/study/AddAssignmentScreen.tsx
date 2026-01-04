import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { addAssignment } from '../../services/studyService';
import { useTranslation } from 'react-i18next';
import { DatePickerModal } from '../../components/ui/DatePickerModal';
import { SelectPicker } from '../../components/ui/SelectPicker';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import * as Haptics from 'expo-haptics';

const AddAssignmentScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { t } = useTranslation();
    const { subjectId, subjectName } = route.params;

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState<Date | undefined>();
    const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
    const [showDatePicker, setShowDatePicker] = useState(false);

    const priorityOptions = [
        { label: t('study.assignment.priority') + ': Low', value: 'Low' },
        { label: t('study.assignment.priority') + ': Medium', value: 'Medium' },
        { label: t('study.assignment.priority') + ': High', value: 'High' },
    ];

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert(t('common.error'), 'Please enter assignment title');
            return;
        }

        try {
            await addAssignment({
                subject_id: subjectId,
                title: title.trim(),
                description: description.trim(),
                due_date: dueDate?.toISOString(),
                priority,
                status: 'Pending',
            });

            Alert.alert(t('common.success'), 'Assignment added successfully');
            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert(t('common.error'), 'Failed to add assignment');
        }
    };

    return (
        <ScrollView style={styles.container}>
            <LinearGradient
                colors={['#1565C0', '#1976D2']}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <TouchableOpacity onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Typography color="#FFFFFF" size="xl" weight="800" style={styles.headerTitle}>{t('study.assignment.add')}</Typography>
                <Typography color="rgba(255,255,255,0.9)" style={styles.headerSubtitle}>{subjectName}</Typography>
            </LinearGradient>

            <View style={styles.form}>
                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.assignment.name')}</Typography>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Chapter 5 Exercises"
                        value={title}
                        onChangeText={setTitle}
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.assignment.description')}</Typography>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Add details about the assignment..."
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={4}
                        placeholderTextColor="#999"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.assignment.dueDate')}</Typography>
                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Ionicons name="calendar-outline" size={20} color="#1565C0" />
                        <Typography color="#333" style={styles.dateText}>
                            {dueDate ? dueDate.toLocaleDateString() : 'Select due date'}
                        </Typography>
                    </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                    <Typography weight="700" color="#333" style={styles.label}>{t('study.assignment.priority')}</Typography>
                    <View style={styles.priorityContainer}>
                        {['Low', 'Medium', 'High'].map((p) => (
                            <TouchableOpacity
                                key={p}
                                style={[
                                    styles.priorityButton,
                                    priority === p && styles.priorityButtonActive,
                                    priority === p && {
                                        backgroundColor: p === 'High' ? '#F44336' : p === 'Medium' ? '#FF9800' : '#4CAF50'
                                    }
                                ]}
                                onPress={() => setPriority(p as any)}
                            >
                                <Typography weight="700" style={[
                                    styles.priorityText,
                                    priority === p && styles.priorityTextActive
                                ]}>
                                    {p}
                                </Typography>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <LinearGradient
                        colors={['#1565C0', '#1976D2']}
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
                    setDueDate(new Date(dateString));
                }}
                initialDate={dueDate?.toISOString().split('T')[0]}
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
    priorityContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    priorityButton: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#e0e0e0',
        alignItems: 'center',
    },
    priorityButtonActive: {
        borderColor: 'transparent',
    },
    priorityText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    priorityTextActive: {
        color: '#fff',
    },
    saveButton: {
        marginTop: 20,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#1565C0',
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

export default AddAssignmentScreen;
