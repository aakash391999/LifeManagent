import React, { useState, useEffect } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert,
    Dimensions,
    Animated,
    ScrollView
} from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { getNotes, saveNote, Note, deleteNote } from '../../services/storageService';
import { RichTextEditor } from '../../components/RichTextEditor';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { MultiSelectPicker } from '../../components/ui/MultiSelectPicker';
import { useTags } from '../../context/TagContext';
import { Icon } from '../../components/ui/Icon';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export const NotesListScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { tags: allTags } = useTags();
    const [notes, setNotes] = useState<Note[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [scrollY] = useState(new Animated.Value(0));

    const loadData = async () => {
        const data = await getNotes();
        setNotes(data);
    };

    useFocusEffect(
        React.useCallback(() => { loadData(); }, [])
    );

    const getTag = (id: string) => allTags.find(t => t.id === id);

    const filteredNotes = notes.filter(note => {
        const matchesSearch = searchQuery === '' ||
            note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.content?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesTags = selectedTags.length === 0 ||
            (note.tags && selectedTags.some(tagId => note.tags?.includes(tagId)));

        return matchesSearch && matchesTags;
    });

    const pinnedNotes = filteredNotes.filter(note => note.is_pinned);
    const otherNotes = filteredNotes.filter(note => !note.is_pinned);

    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.95],
        extrapolate: 'clamp'
    });

    return (
        <ScreenWrapper>
            {/* Animated Header */}
            <Animated.View style={[styles.headerContainer, { backgroundColor: theme.background, opacity: headerOpacity }]}>
                <BlurView intensity={80} tint="light" style={styles.blurHeader}>
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.selectionAsync();
                                navigation.goBack();
                            }}
                            style={[styles.iconButton, { backgroundColor: theme.card }]}
                        >
                            <Icon name="arrow-back" size={24} color={theme.primary} />
                        </TouchableOpacity>
                        <Typography weight="bold" size="xl" style={styles.headerTitle}>
                            {t('notes.title')}
                        </Typography>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                navigation.navigate('AddEditNote');
                            }}
                            style={[styles.iconButton, styles.addButton, { backgroundColor: theme.primary }]}
                        >
                            <Icon name="add" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                </BlurView>
            </Animated.View>

            {/* Search and Filter Section */}
            <LinearGradient
                colors={[theme.primary + '20', 'transparent']}
                style={styles.searchSection}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={styles.searchContainer}>
                    <View style={[styles.searchInputContainer, { backgroundColor: theme.card }]}>
                        <Icon name="search" size={20} color={theme.textSecondary} />
                        <TextInput
                            style={[styles.searchInput, { color: theme.text }]}
                            placeholder={t('notes.searchPlaceholder')}
                            placeholderTextColor={theme.textSecondary + '80'}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Icon name="close-circle" size={20} color={theme.textSecondary} />
                            </TouchableOpacity>
                        )}
                    </View>

                    <TouchableOpacity
                        style={[styles.filterButton, { backgroundColor: theme.card }]}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            // Implement tag filter modal
                        }}
                    >
                        <Icon
                            name="filter"
                            size={20}
                            color={selectedTags.length > 0 ? theme.primary : theme.text}
                        />
                        {selectedTags.length > 0 && (
                            <View style={[styles.filterBadge, { backgroundColor: theme.primary }]}>
                                <Typography size="xs" color="#FFFFFF">{selectedTags.length}</Typography>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Selected Tags Display */}
                {selectedTags.length > 0 && (
                    <View style={styles.selectedTagsContainer}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectedTagsScroll}>
                            {selectedTags.map(tagId => {
                                const tag = getTag(tagId);
                                if (!tag) return null;
                                return (
                                    <LinearGradient
                                        key={tagId}
                                        colors={[tag.color, tag.color + 'AA']}
                                        style={styles.selectedTag}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <Typography size="s" color="#FFFFFF" weight="bold">{tag.name}</Typography>
                                        <TouchableOpacity
                                            onPress={() => setSelectedTags(prev => prev.filter(id => id !== tagId))}
                                            style={styles.removeTagButton}
                                        >
                                            <Icon name="close" size={14} color="#FFFFFF" />
                                        </TouchableOpacity>
                                    </LinearGradient>
                                );
                            })}
                        </ScrollView>
                    </View>
                )}
            </LinearGradient>

            {/* Notes List */}
            <Animated.FlatList
                data={[...pinnedNotes, ...otherNotes]}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <LinearGradient
                            colors={[theme.primary + '10', theme.primary + '05']}
                            style={styles.emptyIllustration}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="document-text-outline" size={80} color={theme.primary + '60'} />
                        </LinearGradient>
                        <Typography size="l" weight="bold" style={styles.emptyTitle}>
                            {searchQuery ? t('notes.noResults') : t('notes.emptyTitle')}
                        </Typography>
                        <Typography style={styles.emptyText} color={theme.textSecondary}>
                            {searchQuery ? t('notes.tryDifferentSearch') : t('notes.empty')}
                        </Typography>
                        <TouchableOpacity
                            style={[styles.emptyButton, { backgroundColor: theme.primary }]}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                navigation.navigate('AddEditNote');
                            }}
                        >
                            <Icon name="add" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Typography weight="bold" color="#FFFFFF">
                                {t('notes.createFirst')}
                            </Typography>
                        </TouchableOpacity>
                    </View>
                }
                ListHeaderComponent={
                    pinnedNotes.length > 0 ? (
                        <View style={styles.sectionHeader}>
                            <Icon name="pin" size={20} color={theme.primary} />
                            <Typography weight="bold" size="l" style={styles.sectionTitle}>
                                {t('notes.pinned')}
                            </Typography>
                        </View>
                    ) : null
                }
                renderItem={({ item, index }) => {
                    const isPinned = item.is_pinned;
                    const isFirstOfSection = (isPinned && index === 0) || (!isPinned && index === pinnedNotes.length);

                    return (
                        <>
                            {isFirstOfSection && !isPinned && otherNotes.length > 0 && (
                                <View style={styles.sectionHeader}>
                                    <Icon name="document-text-outline" size={20} color={theme.textSecondary} />
                                    <Typography weight="bold" size="l" style={styles.sectionTitle}>
                                        {t('notes.allNotes')}
                                    </Typography>
                                </View>
                            )}

                            <TouchableOpacity
                                style={[
                                    styles.noteCard,
                                    {
                                        transform: [{ translateX: index % 2 === 0 ? 0 : 8 }],
                                        shadowColor: isPinned ? theme.primary : theme.card
                                    }
                                ]}
                                activeOpacity={0.8}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    navigation.navigate('AddEditNote', { note: item });
                                }}
                            >
                                <LinearGradient
                                    colors={[theme.card, theme.card + 'DD']}
                                    style={styles.noteContent}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    {isPinned && (
                                        <View style={styles.pinnedBadge}>
                                            <Icon name="pin" size={14} color={theme.primary} />
                                        </View>
                                    )}

                                    <View style={styles.noteHeader}>
                                        <Typography weight="bold" size="l" style={styles.noteTitle}>
                                            {item.title || t('notes.untitled')}
                                        </Typography>

                                        {item.tags && item.tags.length > 0 && (
                                            <View style={styles.tagIndicators}>
                                                {item.tags.slice(0, 3).map(tagId => {
                                                    const tag = getTag(tagId);
                                                    if (!tag) return null;
                                                    return (
                                                        <View
                                                            key={tagId}
                                                            style={[
                                                                styles.tagDot,
                                                                { backgroundColor: tag.color }
                                                            ]}
                                                        />
                                                    );
                                                })}
                                                {item.tags.length > 3 && (
                                                    <Typography size="xs" color={theme.textSecondary}>
                                                        +{item.tags.length - 3}
                                                    </Typography>
                                                )}
                                            </View>
                                        )}
                                    </View>

                                    {item.content && (
                                        <Typography
                                            size="s"
                                            color={theme.textSecondary}
                                            style={styles.notePreview}
                                            numberOfLines={2}
                                        >
                                            {item.content.replace(/\n/g, ' ')}
                                        </Typography>
                                    )}

                                    <View style={styles.noteFooter}>
                                        <Typography size="xs" color={theme.textSecondary}>
                                            {new Date(item.updated_at).toLocaleDateString()}
                                        </Typography>
                                        <Icon name="chevron-forward" size={20} color={theme.textSecondary} />
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        </>
                    );
                }}
            />
        </ScreenWrapper>
    );
};

import { useAudioRecorder, useAudioRecorderState, useAudioPlayer, useAudioPlayerStatus, RecordingPresets, requestRecordingPermissionsAsync } from 'expo-audio';

// Helper Component for Audio Player
const NoteAudioPlayer = ({ uri, theme, t }: { uri: string, theme: any, t: any }) => {
    const player = useAudioPlayer(uri);

    // Auto-update status
    // useAudioPlayerStatus hook returns the status object
    const status = useAudioPlayerStatus(player);
    const isPlaying = status.playing;

    const togglePlay = () => {
        if (isPlaying) {
            player.pause();
        } else {
            player.play();
        }
    };

    return (
        <TouchableOpacity onPress={togglePlay} style={[styles.audioPlayer, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}>
            <Icon name={isPlaying ? "pause" : "play"} size={24} color={theme.primary} />
            <Typography weight="700" color={theme.primary} style={{ marginLeft: 12 }}>
                {isPlaying ? t('notes.playingVoice') : t('notes.playVoice')}
            </Typography>
        </TouchableOpacity>
    );
};

// ... (previous imports)

export const AddEditNoteScreen = ({ navigation, route }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { tags: allTags } = useTags();
    const note = route.params?.note as Note | undefined;

    const [title, setTitle] = useState(note?.title || '');
    const [content, setContent] = useState(note?.content || '');
    const [saving, setSaving] = useState(false);
    const [backlinks, setBacklinks] = useState<Note[]>([]);
    const [isPinned, setIsPinned] = useState(note?.is_pinned || false);

    const [audioUri, setAudioUri] = useState<string | null>(note?.media_uri || null);

    // Audio Recorder
    const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
    const recorderState = useAudioRecorderState(recorder);
    const isRecording = recorderState.isRecording;

    // Tag state
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>(note?.tags || []);
    const [showTagPicker, setShowTagPicker] = useState(false);
    const [fadeAnim] = useState(new Animated.Value(0));

    // Clean up handled by hooks automatically

    async function startRecording() {
        try {
            const { granted } = await requestRecordingPermissionsAsync();
            if (!granted) {
                Alert.alert(t('common.error'), t('notes.permissionDenied') || 'Permission to access microphone was denied');
                return;
            }

            await recorder.prepareToRecordAsync();
            recorder.record();
        } catch (err) {
            console.error('Failed to start recording', err);
            Alert.alert(t('common.error'), 'Failed to start recording');
        }
    }

    async function stopRecording() {
        if (!isRecording) return;
        try {
            await recorder.stop();
            // Get the URI from the recorder
            if (recorder.uri) {
                setAudioUri(recorder.uri);
            }
        } catch (err) {
            console.error('Failed to stop recording', err);
        }
    }

    // playSound is replaced by NoteAudioPlayer component logic

    const handleSave = async () => {
        if (saving) return;
        if (!title && !content && !audioUri) {
            Alert.alert(t('common.error'), t('notes.contentPlaceholder'));
            return;
        }
        setSaving(true);
        try {
            await saveNote({
                title,
                content,
                is_pinned: isPinned,
                tags: selectedTagIds,
                media_uri: audioUri || undefined,
                type: audioUri ? 'audio' : 'text'
            }, note?.id);

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.goBack();
        } catch (error) {
            console.error('Failed to save note:', error);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(t('common.error'), t('notes.saveError') || 'Failed to save note');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!note?.id) return;
        Alert.alert(
            t('notes.deleteNote'),
            t('notes.deleteConfirm'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteNote(note.id);
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            navigation.goBack();
                        } catch (error) {
                            console.error('Failed to delete note:', error);
                            Alert.alert(t('common.error'), t('notes.deleteError') || 'Failed to delete note');
                        }
                    }
                }
            ]
        );
    };

    function formatWordCount(content: string): number {
        if (!content) return 0;
        return content.trim().split(/\s+/).filter(word => word.length > 0).length;
    }

    function formatCharCount(content: string): number {
        return content ? content.length : 0;
    }

    // ... (rest of the component logic: useEffect, loadBacklinks, etc.)

    // (UI Code needs to be updated too - adding the mic button)

    return (
        <ScreenWrapper>
            <BlurView intensity={90} tint="light" style={styles.editHeader}>
                <LinearGradient
                    colors={[theme.primary + '20', 'transparent']}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                >
                    <View style={styles.editHeaderContent}>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.selectionAsync();
                                navigation.goBack();
                            }}
                            style={[styles.editIconButton, { backgroundColor: theme.card }]}
                        >
                            <Icon name="arrow-back" size={24} color={theme.primary} />
                        </TouchableOpacity>

                        <View style={styles.headerActions}>
                            {/* Audio Button */}
                            <TouchableOpacity
                                onPress={isRecording ? stopRecording : startRecording}
                                style={[styles.actionButton, { backgroundColor: isRecording ? theme.error + '20' : theme.card }]}
                            >
                                <Icon
                                    name={isRecording ? "stop" : "mic"}
                                    size={20}
                                    color={isRecording ? theme.error : theme.text}
                                />
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setIsPinned(!isPinned)}
                                style={[styles.actionButton, { backgroundColor: isPinned ? theme.primary + '20' : theme.card }]}
                            >
                                <Icon
                                    name="pin"
                                    size={20}
                                    color={isPinned ? theme.primary : theme.text}
                                />
                            </TouchableOpacity>

                            {note?.id && (
                                <TouchableOpacity
                                    onPress={handleDelete}
                                    style={[styles.actionButton, { backgroundColor: theme.error + '10' }]}
                                >
                                    <Icon
                                        name="trash"
                                        size={20}
                                        color={theme.error}
                                    />
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setShowTagPicker(true);
                                }}
                                style={[
                                    styles.actionButton,
                                    {
                                        backgroundColor: selectedTagIds.length > 0 ? theme.primary + '20' : theme.card
                                    }
                                ]}
                            >
                                <Icon
                                    name="pricetag"
                                    size={20}
                                    color={selectedTagIds.length > 0 ? theme.primary : theme.text}
                                />
                                {selectedTagIds.length > 0 && (
                                    <View style={[styles.tagCountBadge, { backgroundColor: theme.primary }]}>
                                        <Typography size="xs" color="#FFFFFF">{selectedTagIds.length}</Typography>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            onPress={handleSave}
                            disabled={saving}
                            style={[styles.saveButton, { backgroundColor: theme.primary }]}
                        >
                            {saving ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Typography weight="bold" color="#FFFFFF">{t('notes.save')}</Typography>
                            )}
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </BlurView>

            <Animated.ScrollView
                style={{ opacity: fadeAnim }}
                contentContainerStyle={styles.editContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Audio Player if URI exists */}
                {audioUri && (
                    <NoteAudioPlayer uri={audioUri} theme={theme} t={t} />
                )}

                {/* Selected Tags Display */}
                {selectedTagIds.length > 0 && (
                    // ... (rest of the UI)

                    <View style={styles.editTagsContainer}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {selectedTagIds.map(tagId => {
                                const tag = allTags.find(t => t.id === tagId);
                                if (!tag) return null;
                                return (
                                    <LinearGradient
                                        key={tagId}
                                        colors={[tag.color, tag.color + 'AA']}
                                        style={styles.editTag}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <Icon name="pricetag" size={14} color="#FFFFFF" />
                                        <Typography size="xs" color="#FFFFFF" weight="bold" style={{ marginLeft: 4 }}>
                                            {tag.name}
                                        </Typography>
                                        <TouchableOpacity
                                            onPress={() => setSelectedTagIds(prev => prev.filter(id => id !== tagId))}
                                            style={styles.editRemoveTagButton}
                                        >
                                            <Icon name="close" size={12} color="#FFFFFF" />
                                        </TouchableOpacity>
                                    </LinearGradient>
                                );
                            })}
                        </ScrollView>
                    </View>
                )}

                {/* Title Input */}
                <TextInput
                    style={[styles.editTitle, { color: theme.text }]}
                    placeholder={t('notes.titlePlaceholder')}
                    placeholderTextColor={theme.textSecondary + '80'}
                    value={title}
                    onChangeText={setTitle}
                    multiline
                />

                {/* Content Editor */}
                <View style={[styles.editorContainer, { backgroundColor: theme.card }]}>
                    <RichTextEditor
                        style={[styles.editContent, { color: theme.text }]}
                        placeholder={t('notes.contentPlaceholder')}
                        placeholderTextColor={theme.textSecondary + '80'}
                        multiline
                        value={content}
                        onChangeText={setContent}
                        textAlignVertical="top"
                    />
                </View>

                {/* Stats Bar */}
                <View style={[styles.statsBar, { backgroundColor: theme.card }]}>
                    <View style={styles.statItem}>
                        <Icon name="document-text" size={16} color={theme.textSecondary} />
                        <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>
                            {formatWordCount(content)} {t('notes.words')}
                        </Typography>
                    </View>
                    <View style={styles.statItem}>
                        <Icon name="text" size={16} color={theme.textSecondary} />
                        <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>
                            {formatCharCount(content)} {t('notes.chars')}
                        </Typography>
                    </View>
                    {isPinned && (
                        <View style={styles.statItem}>
                            <Icon name="pin" size={16} color={theme.primary} />
                            <Typography size="xs" color={theme.primary} style={{ marginLeft: 4 }}>
                                {t('notes.pinned')}
                            </Typography>
                        </View>
                    )}
                </View>

                {/* Backlinks Section */}
                {backlinks.length > 0 && (
                    <View style={[styles.backlinksContainer, { backgroundColor: theme.card }]}>
                        <View style={styles.backlinksHeader}>
                            <Icon name="link" size={20} color={theme.primary} />
                            <Typography weight="bold" size="m">
                                {t('notes.linkedMentions')}
                            </Typography>
                            <Typography size="xs" color={theme.textSecondary}>
                                ({backlinks.length})
                            </Typography>
                        </View>
                        <FlatList
                            data={backlinks}
                            keyExtractor={item => item.id.toString()}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.backlinkCard, { backgroundColor: theme.background }]}
                                    onPress={() => navigation.push('AddEditNote', { note: item })}
                                >
                                    <Typography size="s" weight="600" numberOfLines={1}>
                                        {item.title || t('notes.untitled')}
                                    </Typography>
                                    <Typography size="xs" color={theme.textSecondary} numberOfLines={1}>
                                        {item.content?.substring(0, 50)}...
                                    </Typography>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}
            </Animated.ScrollView>

            <MultiSelectPicker
                visible={showTagPicker}
                onClose={() => setShowTagPicker(false)}
                title={t('notes.selectTags') || 'Select Tags'}
                options={allTags.map(t => ({ label: t.name, value: t.id, color: t.color }))}
                selectedValues={selectedTagIds}
                onSelect={setSelectedTagIds}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    // Notes List Styles
    headerContainer: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    blurHeader: {
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    addButton: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    searchSection: {
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 15,
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 20,
        marginRight: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
    },
    filterButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    filterBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    selectedTagsContainer: {
        marginTop: 10,
    },
    selectedTagsScroll: {
        flexDirection: 'row',
    },
    selectedTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginRight: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    removeTagButton: {
        marginLeft: 6,
    },
    listContainer: {
        padding: 20,
        paddingTop: 10,
        paddingBottom: 100,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 10,
    },
    sectionTitle: {
        marginLeft: 10,
    },
    noteCard: {
        marginBottom: 16,
        borderRadius: 25,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    noteContent: {
        padding: 20,
        borderRadius: 25,
        overflow: 'hidden',
        position: 'relative',
    },
    pinnedBadge: {
        position: 'absolute',
        top: 15,
        right: 15,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    noteHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    noteTitle: {
        flex: 1,
        marginRight: 10,
    },
    tagIndicators: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    tagDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 6,
    },
    notePreview: {
        lineHeight: 18,
        marginBottom: 15,
    },
    noteFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyIllustration: {
        width: 150,
        height: 150,
        borderRadius: 75,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    emptyTitle: {
        marginBottom: 12,
    },
    emptyText: {
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 22,
        paddingHorizontal: 40,
    },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },

    // Edit Note Styles
    editHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    },
    headerGradient: {
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    editHeaderContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    editIconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
    },
    actionButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 8,
        position: 'relative',
    },
    tagCountBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    saveButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    editContainer: {
        paddingTop: 120,
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    editTagsContainer: {
        marginBottom: 20,
    },
    editTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginRight: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    editRemoveTagButton: {
        marginLeft: 6,
    },
    editTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 25,
        lineHeight: 40,
    },
    editorContainer: {
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 4,
    },
    editContent: {
        fontSize: 18,
        minHeight: 400,
        lineHeight: 26,
    },
    statsBar: {
        flexDirection: 'row',
        padding: 15,
        borderRadius: 15,
        marginBottom: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 20,
    },
    backlinksContainer: {
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 4,
    },
    backlinksHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    backlinkCard: {
        padding: 15,
        borderRadius: 15,
        marginRight: 12,
        width: 180,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    audioPlayer: {

    }
});