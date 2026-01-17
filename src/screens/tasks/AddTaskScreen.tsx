import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, Alert, TouchableOpacity, Animated, KeyboardAvoidingView, Platform, StatusBar, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { createTask, updateTask, getCategories, Category } from '../../services/taskService';
import { SelectPicker } from '../../components/ui/SelectPicker';
import { DatePickerModal } from '../../components/ui/DatePickerModal';
import { MultiSelectPicker } from '../../components/ui/MultiSelectPicker';
import { useTags } from '../../context/TagContext';
import { useTranslation } from 'react-i18next';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';

export const AddTaskScreen = ({ navigation, route }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();

    const { task } = route.params || {};
    const isEditing = !!task;

    const [title, setTitle] = useState(task?.title || '');
    const [description, setDescription] = useState(task?.description || '');
    const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>(task?.priority || 'Medium');
    const [dueDate, setDueDate] = useState(task?.due_date || new Date().toISOString().split('T')[0]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(task?.category_id);
    const { tags } = useTags();
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>(task?.tags || []);
    const [showTagPicker, setShowTagPicker] = useState(false);

    // UI States for Modals
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showCategoryPicker, setShowCategoryPicker] = useState(false);

    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(30));

    useEffect(() => {
        getCategories().then(setCategories);
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();
    }, []);

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('Error', t('addTask.validation.titleRequired'));
            return;
        }
        try {
            const taskData = {
                title: title.trim(),
                description: description.trim(),
                priority,
                due_date: dueDate,
                category_id: selectedCategoryId,
                tags: selectedTagIds
            };

            if (isEditing) {
                await updateTask(task.id, taskData);
            } else {
                await createTask(taskData);
            }
            navigation.goBack();
        } catch (error) {
            Alert.alert('Error', t('addTask.validation.error'));
        }
    };

    const getPriorityColor = (p: string) => {
        switch (p) {
            case 'High': return theme.error;
            case 'Medium': return theme.warning;
            case 'Low': return theme.success;
            default: return theme.warning;
        }
    };

    const getSelectedCategory = () => categories.find(c => c.id === selectedCategoryId);

    const renderPriorityPill = (p: 'Low' | 'Medium' | 'High') => {
        const isActive = priority === p;
        const color = getPriorityColor(p);
        return (
            <TouchableOpacity
                key={p}
                onPress={() => setPriority(p)}
                style={[
                    styles.priorityPill,
                    { backgroundColor: isActive ? color : color + '10', borderColor: isActive ? color : 'transparent' }
                ]}
            >
                <Typography
                    size="xs"
                    weight="800"
                    style={{ color: isActive ? '#FFFFFF' : color }}
                >
                    {p.toUpperCase()}
                </Typography>
            </TouchableOpacity>
        );
    };

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor="transparent" translucent />

            <LinearGradient
                colors={[theme.primary, theme.secondary]}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
                        <Icon name="close" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Typography weight="800" size="xl" color="#FFFFFF">{isEditing ? t('addTask.editTitle', { defaultValue: 'Edit Task' }) : t('addTask.title')}</Typography>
                    <View style={{ width: 44 }} />
                </View>
            </LinearGradient>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                        {/* Title & Description Section */}
                        <GlassCard intensity={isDark ? 15 : 40} style={styles.formCard}>
                            <View style={styles.inputGroup}>
                                <Typography size="s" weight="800" color={theme.textSecondary} style={styles.label}>
                                    {t('addTask.taskTitle').toUpperCase()}
                                </Typography>
                                <TextInput
                                    style={[styles.textInput, { color: theme.text, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                    value={title}
                                    onChangeText={setTitle}
                                    placeholder={t('addTask.placeholder')}
                                    placeholderTextColor={theme.textSecondary + '60'}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Typography size="s" weight="800" color={theme.textSecondary} style={styles.label}>
                                    {t('addTask.description').toUpperCase()}
                                </Typography>
                                <TextInput
                                    style={[styles.textInput, styles.textArea, { color: theme.text, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                    value={description}
                                    onChangeText={setDescription}
                                    placeholder={t('addTask.descPlaceholder')}
                                    placeholderTextColor={theme.textSecondary + '60'}
                                    multiline
                                    numberOfLines={4}
                                />
                            </View>
                        </GlassCard>

                        {/* Settings Section */}
                        <GlassCard intensity={isDark ? 10 : 25} style={styles.formCard}>
                            <View style={styles.inputGroup}>
                                <Typography size="s" weight="800" color={theme.textSecondary} style={styles.label}>
                                    {t('addTask.priority').toUpperCase()}
                                </Typography>
                                <View style={styles.priorityRow}>
                                    {(['Low', 'Medium', 'High'] as const).map(renderPriorityPill)}
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Typography size="s" weight="800" color={theme.textSecondary} style={styles.label}>
                                    {t('addTask.dueDate').toUpperCase()}
                                </Typography>
                                <TouchableOpacity
                                    style={[styles.selectBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <View style={styles.selectBoxContent}>
                                        <View style={styles.selectBoxLeft}>
                                            <Icon name="calendar" size={20} color={theme.primary} />
                                            <Typography weight="700" style={{ marginLeft: 12 }}>{dueDate}</Typography>
                                        </View>
                                        <Icon name="chevron-down" size={20} color={theme.textSecondary} />
                                    </View>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.inputGroup}>
                                <Typography size="s" weight="800" color={theme.textSecondary} style={styles.label}>
                                    {t('addTask.category').toUpperCase()}
                                </Typography>
                                <TouchableOpacity
                                    style={[styles.selectBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                    onPress={() => setShowCategoryPicker(true)}
                                >
                                    <View style={styles.selectBoxContent}>
                                        <View style={styles.selectBoxLeft}>
                                            <Icon name="list" size={20} color={theme.secondary} />
                                            <Typography weight="700" style={{ marginLeft: 12 }}>
                                                {getSelectedCategory()?.name || t('addTask.selectCategory')}
                                            </Typography>
                                        </View>
                                        <Icon name="chevron-down" size={20} color={theme.textSecondary} />
                                    </View>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.inputGroup}>
                                <Typography size="s" weight="800" color={theme.textSecondary} style={styles.label}>
                                    {t('addTask.tags', { defaultValue: 'TAGS' }).toUpperCase()}
                                </Typography>
                                <TouchableOpacity
                                    style={[styles.selectBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                    onPress={() => setShowTagPicker(true)}
                                >
                                    <View style={styles.selectBoxContent}>
                                        <View style={styles.selectBoxLeft}>
                                            <Icon name="pricetags-outline" size={20} color={theme.success} />
                                            <Typography weight="700" style={{ marginLeft: 12 }}>
                                                {selectedTagIds.length > 0 ? `${selectedTagIds.length} Tags Selected` : 'ADD TAGS'}
                                            </Typography>
                                        </View>
                                        <Icon name="chevron-down" size={20} color={theme.textSecondary} />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </GlassCard>

                        <View style={styles.actions}>
                            <PremiumButton
                                title={t('addTask.save')}
                                onPress={handleSave}
                                disabled={!title.trim()}
                                icon="checkmark-outline"
                            />
                            <TouchableOpacity
                                onPress={() => navigation.goBack()}
                                style={styles.cancelButton}
                            >
                                <Typography color={theme.textSecondary} weight="700">{t('common.cancel', { defaultValue: 'Cancel' })}</Typography>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                    <View style={{ height: 100 }} />
                </ScrollView>
            </KeyboardAvoidingView>

            <SelectPicker
                visible={showCategoryPicker}
                onClose={() => setShowCategoryPicker(false)}
                title={t('addTask.selectCategory')}
                options={categories.map(c => ({ label: c.name, value: c.id, color: c.color }))}
                onSelect={setSelectedCategoryId}
                selectedValue={selectedCategoryId}
            />

            <DatePickerModal
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                onSelect={setDueDate}
                initialDate={dueDate}
                title={t('addTask.setDueDate')}
            />

            <MultiSelectPicker
                visible={showTagPicker}
                onClose={() => setShowTagPicker(false)}
                title="Select Tags"
                options={tags.map(t => ({ label: t.name, value: t.id, color: t.color }))}
                selectedValues={selectedTagIds}
                onSelect={setSelectedTagIds}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerGradient: {
        height: 120,
        paddingTop: 50,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
    },
    headerButton: {
        width: 44, height: 44, borderRadius: 22,
        justifyContent: 'center', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)'
    },
    scrollContent: { paddingHorizontal: SPACING.l, paddingTop: 24 },
    formCard: { padding: 20, borderRadius: BORDER_RADIUS.xl, marginBottom: 20 },
    inputGroup: { marginBottom: 20 },
    label: { marginBottom: 10, marginLeft: 4, letterSpacing: 0.5 },
    textInput: {
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
    },
    textArea: { height: 100, textAlignVertical: 'top' },
    priorityRow: { flexDirection: 'row', gap: 10 },
    priorityPill: {
        flex: 1,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
    },
    selectBox: {
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    selectBoxContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    selectBoxLeft: { flexDirection: 'row', alignItems: 'center' },
    actions: { gap: 12, marginTop: 10 },
    cancelButton: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
});