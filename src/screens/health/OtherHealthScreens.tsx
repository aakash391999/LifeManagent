import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Alert,
    ScrollView,
    Animated,
    StatusBar,
    Dimensions,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { useTheme } from '../../context/ThemeContext';
import { getHealthNotes, addHealthNote, getEmergencyInfo, saveEmergencyInfo, HealthNote } from '../../services/healthService';
import { t } from 'i18next';

const { width } = Dimensions.get('window');

export const HealthNotesScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [notes, setNotes] = useState<HealthNote[]>([]);
    const [newNote, setNewNote] = useState('');

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    const loadData = async () => {
        const data = await getHealthNotes();
        setNotes(data);
    };

    useEffect(() => {
        // Entrance animations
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

        loadData();
    }, []);

    const handleAdd = async () => {
        if (!newNote) return;
        try {
            await addHealthNote({
                date: new Date().toISOString().split('T')[0],
                title: 'Note',
                content: newNote,
                type: 'General'
            });
            setNewNote('');
            loadData();
        } catch (error) {
            console.error('Failed to add note:', error);
            Alert.alert(t('common.error'), t('health.healthNotes.addError'));
        }
    };

    const getNoteTypeColor = (type: string) => {
        switch (type?.toLowerCase()) {
            case 'symptom': return '#EF4444';
            case 'medication': return '#2E7D32';
            case 'appointment': return '#1565C0';
            default: return '#666666';
        }
    };

    const getNoteTypeIcon = (type: string) => {
        switch (type?.toLowerCase()) {
            case 'symptom': return 'warning';
            case 'medication': return 'medkit';
            case 'appointment': return 'calendar';
            default: return 'document-text';
        }
    };

    const renderItem = ({ item, index }: { item: HealthNote; index: number }) => {
        const typeColor = getNoteTypeColor(item.type);
        const typeIcon = getNoteTypeIcon(item.type);

        return (
            <Animated.View
                style={[
                    styles.noteCard,
                    {
                        backgroundColor: theme.card,
                        opacity: fadeAnim,
                        transform: [
                            {
                                translateY: slideAnim.interpolate({
                                    inputRange: [0, 30],
                                    outputRange: [0, index * 10]
                                })
                            }
                        ]
                    }
                ]}
            >
                <View style={styles.noteContent}>
                    {/* Note Header */}
                    <View style={styles.noteHeader}>
                        <View style={styles.noteTypeContainer}>
                            <View style={[styles.noteTypeIcon, { backgroundColor: typeColor + '15' }]}>
                                <Icon name={typeIcon as any} size={16} color={typeColor} />
                            </View>
                            <Typography size="xs" color={typeColor} weight="500" style={{ marginLeft: 8 }}>
                                {item.type}
                            </Typography>
                        </View>

                        <Typography size="xs" color={theme.textSecondary}>
                            {item.date}
                        </Typography>
                    </View>

                    {/* Note Content */}
                    <Typography
                        size="m"
                        color={theme.text}
                        style={styles.noteText}
                        numberOfLines={3}
                    >
                        {item.content}
                    </Typography>

                    {/* Note Footer */}
                    <View style={styles.noteFooter}>
                        {item.title !== 'Note' && (
                            <View style={[styles.titleBadge, { backgroundColor: typeColor + '10' }]}>
                                <Typography size="xs" color={typeColor} weight="500">
                                    {item.title}
                                </Typography>
                            </View>
                        )}
                    </View>
                </View>
            </Animated.View>
        );
    };

    const today = new Date().toISOString().split('T')[0];
    const todayNotes = notes.filter(note => note.date === today).length;

    return (
        <ScreenWrapper>
            <StatusBar barStyle="light-content" backgroundColor="#1565C0" translucent />

            {/* Header Gradient */}
            <LinearGradient
                colors={['#1565C0', '#1976D2']}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.headerButton, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
                        activeOpacity={0.7}
                    >
                        <Icon name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>

                    <Typography weight="bold" size="xl" color="#FFFFFF">
                        {t('health.healthNotes.title')}
                    </Typography>

                    <TouchableOpacity
                        style={[styles.headerButton, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('HealthStats')}
                    >
                        <Icon name="stats-chart" size={22} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                {/* Stats Card */}
                <Animated.View style={[styles.statsCard, { opacity: fadeAnim }]}>
                    <LinearGradient
                        colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.98)']}
                        style={styles.statsCardGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.statsHeader}>
                            <Typography size="s" color="#666666" weight="500">
                                {t('health.healthNotes.summary')}
                            </Typography>
                            <Typography size="s" color="#1565C0" weight="bold">
                                {notes.length} {t('health.stats.total')}
                            </Typography>
                        </View>

                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('health.healthNotes.today')}</Typography>
                                <Typography size="m" weight="bold" color="#1565C0">
                                    {todayNotes}
                                </Typography>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('health.healthNotes.thisWeek')}</Typography>
                                <Typography size="m" weight="bold" color="#1565C0">
                                    {notes.filter(n => {
                                        const noteDate = new Date(n.date);
                                        const todayDate = new Date();
                                        const diffDays = Math.floor((todayDate.getTime() - noteDate.getTime()) / (1000 * 60 * 60 * 24));
                                        return diffDays <= 7;
                                    }).length}
                                </Typography>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Typography size="s" color="#666666">{t('health.healthNotes.thisMonth')}</Typography>
                                <Typography size="m" weight="bold" color="#1565C0">
                                    {notes.filter(n => n.date.substring(0, 7) === today.substring(0, 7)).length}
                                </Typography>
                            </View>
                        </View>
                    </LinearGradient>
                </Animated.View>
            </LinearGradient>

            {/* Add Note Input */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.inputContainer}
            >
                <Animated.View
                    style={[
                        styles.addNoteCard,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                            backgroundColor: theme.card
                        }
                    ]}
                >
                    <TextInput
                        style={[
                            styles.noteInput,
                            {
                                color: theme.text,
                                minHeight: 80,
                                textAlignVertical: 'top'
                            }
                        ]}
                        value={newNote}
                        onChangeText={setNewNote}
                        placeholder={t('health.healthNotes.placeholder')}
                        placeholderTextColor={theme.textSecondary + '60'}
                        multiline
                        numberOfLines={3}
                    />

                    <View style={styles.addButtonContainer}>
                        <Typography size="xs" color={theme.textSecondary}>
                            {newNote.length}/500 {t('health.healthNotes.characters')}
                        </Typography>

                        <TouchableOpacity
                            onPress={handleAdd}
                            style={[
                                styles.addButton,
                                {
                                    backgroundColor: newNote ? '#1565C0' : theme.border,
                                    opacity: newNote ? 1 : 0.6
                                }
                            ]}
                            disabled={!newNote}
                            activeOpacity={0.7}
                        >
                            <Icon name="add" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Typography size="s" weight="600" color="#FFFFFF">
                                {t('health.healthNotes.add')}
                            </Typography>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>

            {/* Notes List */}
            <FlatList
                data={notes}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.notesList}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <LinearGradient
                            colors={['#1565C0' + '10', '#1976D2' + '10']}
                            style={styles.emptyIconContainer}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="document-text" size={48} color="#666666" />
                        </LinearGradient>
                        <Typography
                            size="l"
                            weight="600"
                            color={theme.textSecondary}
                            style={styles.emptyTitle}
                        >
                            {t('health.healthNotes.empty')}
                        </Typography>
                        <Typography
                            size="s"
                            color={theme.textSecondary}
                            centered
                            style={styles.emptySubtitle}
                        >
                            {t('health.healthNotes.emptyDesc')}
                        </Typography>
                    </View>
                }
                ListHeaderComponent={
                    notes.length > 0 ? (
                        <Typography
                            size="m"
                            weight="600"
                            color={theme.textSecondary}
                            style={styles.listHeader}
                        >
                            {t('health.healthNotes.title')} ({notes.length})
                        </Typography>
                    ) : null
                }
            />
        </ScreenWrapper>
    );
};

export const EmergencyInfoScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [bloodGroup, setBloodGroup] = useState('');
    const [allergies, setAllergies] = useState('');
    const [contacts, setContacts] = useState('');

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    useEffect(() => {
        // Entrance animations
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

        getEmergencyInfo().then(data => {
            if (data) {
                setBloodGroup(data.blood_group || '');
                setAllergies(data.allergies || '');
                setContacts(data.contacts || '');
            }
        });
    }, []);

    const handleSave = async () => {
        try {
            await saveEmergencyInfo({ blood_group: bloodGroup, allergies, contacts });
            Alert.alert(t('common.success'), t('health.emergencyInfo.success'));
        } catch (error) {
            console.error('Failed to save emergency info:', error);
            Alert.alert(t('common.error'), t('health.emergencyInfo.saveError'));
        }
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle="light-content" backgroundColor="#C62828" translucent />

            {/* Header Gradient */}
            <LinearGradient
                colors={['#C62828', '#D32F2F']}
                style={styles.emergencyHeaderGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {/* Header */}
                <Animated.View
                    style={[
                        styles.emergencyHeader,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.emergencyHeaderButton, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
                        activeOpacity={0.7}
                    >
                        <Icon name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>

                    <Typography weight="bold" size="xl" color="#FFFFFF">
                        {t('health.emergencyInfo.title')}
                    </Typography>

                    <TouchableOpacity
                        onPress={handleSave}
                        style={[styles.emergencyHeaderButton, { backgroundColor: '#FFFFFF' }]}
                        activeOpacity={0.8}
                    >
                        <Typography weight="bold" color="#C62828" size="m">
                            {t('health.emergencyInfo.save')}
                        </Typography>
                    </TouchableOpacity>
                </Animated.View>

                {/* Warning Banner */}
                <Animated.View
                    style={[
                        styles.warningBanner,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Icon name="warning" size={24} color="#FFFFFF" style={{ marginRight: 12 }} />
                    <Typography size="s" color="#FFFFFF" weight="500" style={{ flex: 1 }}>
                        {t('health.emergencyInfo.warning')}
                    </Typography>
                </Animated.View>
            </LinearGradient>

            <ScrollView
                style={styles.emergencyContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Blood Group Section */}
                <Animated.View
                    style={[
                        styles.emergencySection,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.sectionHeader}>
                        <LinearGradient
                            colors={['#C62828' + '20', '#C62828' + '10']}
                            style={styles.sectionIcon}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="water" size={24} color="#C62828" />
                        </LinearGradient>
                        <Typography weight="bold" size="m" style={{ marginLeft: 12 }}>
                            {t('health.emergencyInfo.bloodGroup')}
                        </Typography>
                    </View>

                    <View style={[styles.inputCard, { backgroundColor: theme.card }]}>
                        <TextInput
                            style={[styles.emergencyInput, { color: theme.text }]}
                            value={bloodGroup}
                            onChangeText={setBloodGroup}
                            placeholder={t('health.emergencyInfo.bloodGroupPlaceholder')}
                            placeholderTextColor={theme.textSecondary + '60'}
                        />
                        <Typography size="xs" color={theme.textSecondary} style={styles.inputHint}>
                            {t('health.emergencyInfo.bloodGroupHint')}
                        </Typography>
                    </View>
                </Animated.View>

                {/* Allergies Section */}
                <Animated.View
                    style={[
                        styles.emergencySection,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.sectionHeader}>
                        <LinearGradient
                            colors={['#FF9800' + '20', '#FF9800' + '10']}
                            style={styles.sectionIcon}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="warning" size={24} color="#FF9800" />
                        </LinearGradient>
                        <Typography weight="bold" size="m" style={{ marginLeft: 12 }}>
                            {t('health.emergencyInfo.allergies')}
                        </Typography>
                    </View>

                    <View style={[styles.inputCard, { backgroundColor: theme.card }]}>
                        <TextInput
                            style={[styles.emergencyTextArea, { color: theme.text }]}
                            value={allergies}
                            onChangeText={setAllergies}
                            placeholder={t('health.emergencyInfo.allergiesPlaceholder')}
                            placeholderTextColor={theme.textSecondary + '60'}
                            multiline
                            numberOfLines={4}
                        />
                        <Typography size="xs" color={theme.textSecondary} style={styles.inputHint}>
                            {t('health.emergencyInfo.allergiesHint')}
                        </Typography>
                    </View>
                </Animated.View>

                {/* Emergency Contacts Section */}
                <Animated.View
                    style={[
                        styles.emergencySection,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.sectionHeader}>
                        <LinearGradient
                            colors={['#2196F3' + '20', '#2196F3' + '10']}
                            style={styles.sectionIcon}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="call" size={24} color="#2196F3" />
                        </LinearGradient>
                        <Typography weight="bold" size="m" style={{ marginLeft: 12 }}>
                            {t('health.emergencyInfo.contacts')}
                        </Typography>
                    </View>

                    <View style={[styles.inputCard, { backgroundColor: theme.card }]}>
                        <TextInput
                            style={[styles.emergencyTextArea, { color: theme.text }]}
                            value={contacts}
                            onChangeText={setContacts}
                            placeholder={t('health.emergencyInfo.contactsPlaceholder')}
                            placeholderTextColor={theme.textSecondary + '60'}
                            multiline
                            numberOfLines={6}
                        />
                        <Typography size="xs" color={theme.textSecondary} style={styles.inputHint}>
                            {t('health.emergencyInfo.contactsHint')}
                        </Typography>
                    </View>
                </Animated.View>

                {/* Additional Info */}
                <Animated.View
                    style={[
                        styles.additionalInfo,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <LinearGradient
                        colors={['#C62828' + '10', '#D32F2F' + '10']}
                        style={styles.infoCard}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Icon name="information-circle" size={24} color="#C62828" style={{ marginBottom: 12 }} />
                        <Typography size="s" color={theme.text} weight="500" centered>
                            {t('health.emergencyInfo.privacyNotice')}
                        </Typography>
                        <Typography size="xs" color={theme.textSecondary} centered style={{ marginTop: 8 }}>
                            {t('health.emergencyInfo.privacyHint')}
                        </Typography>
                    </LinearGradient>
                </Animated.View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: '#C62828' }]}
                    onPress={handleSave}
                    activeOpacity={0.8}
                >
                    <Icon name="shield-checkmark" size={22} color="#FFFFFF" style={{ marginRight: 12 }} />
                    <Typography size="m" weight="600" color="#FFFFFF">
                        {t('health.emergencyInfo.saveButton')}
                    </Typography>
                </TouchableOpacity>

                {/* Bottom Spacing */}
                <View style={styles.bottomSpacing} />
            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    // HealthNotesScreen Styles
    headerGradient: {
        paddingTop: 24,
        paddingBottom: 24,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: -20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    headerButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsCard: {
        marginTop: 20,
        marginHorizontal: 24,
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.2,
        shadowRadius: 24,
        elevation: 12,
    },
    statsCardGradient: {
        padding: 24,
        borderRadius: 24,
    },
    statsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statDivider: {
        width: 1,
        backgroundColor: 'rgba(0,0,0,0.08)',
    },
    inputContainer: {
        paddingHorizontal: 24,
        marginTop: 20,
    },
    addNoteCard: {
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
        marginBottom: 24,
    },
    noteInput: {
        fontSize: 16,
        lineHeight: 22,
        padding: 0,
    },
    addButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    notesList: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    listHeader: {
        marginBottom: 20,
    },
    noteCard: {
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    noteContent: {
        padding: 20,
    },
    noteHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    noteTypeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    noteTypeIcon: {
        width: 32,
        height: 32,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noteText: {
        lineHeight: 22,
        marginBottom: 12,
    },
    noteFooter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    titleBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 24,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        marginBottom: 8,
    },
    emptySubtitle: {
        marginBottom: 32,
        maxWidth: 280,
        lineHeight: 20,
        textAlign: 'center',
    },

    // EmergencyInfoScreen Styles
    emergencyHeaderGradient: {
        paddingTop: 24,
        paddingBottom: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: -20,
    },
    emergencyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 16,
    },
    emergencyHeaderButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        minWidth: 60,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    warningBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
        marginHorizontal: 24,
        padding: 16,
        borderRadius: 16,
        marginTop: 8,
    },
    emergencyContent: {
        paddingHorizontal: 24,
    },
    emergencySection: {
        marginBottom: 32,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    inputCard: {
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    emergencyInput: {
        fontSize: 16,
        padding: 0,
        marginBottom: 8,
    },
    emergencyTextArea: {
        fontSize: 16,
        lineHeight: 22,
        padding: 0,
        minHeight: 100,
        textAlignVertical: 'top',
        marginBottom: 8,
    },
    inputHint: {
        fontStyle: 'italic',
        marginTop: 8,
    },
    additionalInfo: {
        marginVertical: 32,
    },
    infoCard: {
        padding: 24,
        borderRadius: 20,
        alignItems: 'center',
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        paddingHorizontal: 24,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
        marginBottom: 40,
    },
    bottomSpacing: {
        height: 40,
    },
});