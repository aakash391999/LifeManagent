import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { useTags, Tag } from '../../context/TagContext';
import { Icon } from '../../components/ui/Icon';

export const TagManagerScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { tags, addTag, updateTag, deleteTag } = useTags();

    const [isModalVisible, setModalVisible] = useState(false);
    const [editingTag, setEditingTag] = useState<Tag | null>(null);
    const [tagName, setTagName] = useState('');
    const [tagColor, setTagColor] = useState('#2196F3');

    const COLORS = ['#2196F3', '#FF9800', '#4CAF50', '#F44336', '#9C27B0', '#E91E63', '#607D8B'];

    const handleSave = async () => {
        if (!tagName.trim()) return;

        if (editingTag) {
            await updateTag(editingTag.id, { name: tagName, color: tagColor });
        } else {
            await addTag(tagName, tagColor);
        }
        closeModal();
    };

    const handleDelete = (tag: Tag) => {
        Alert.alert(t('common.delete'), t('common.areYouSure'), [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('common.delete'), style: 'destructive', onPress: () => deleteTag(tag.id) }
        ]);
    };

    const openModal = (tag?: Tag) => {
        if (tag) {
            setEditingTag(tag);
            setTagName(tag.name);
            setTagColor(tag.color);
        } else {
            setEditingTag(null);
            setTagName('');
            setTagColor(COLORS[0]);
        }
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        setEditingTag(null);
        setTagName('');
    };

    return (
        <ScreenWrapper>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Typography weight="bold" size="xl" style={{ marginLeft: 16 }}>Tags</Typography>
                <View style={{ flex: 1 }} />
                <TouchableOpacity onPress={() => openModal()}>
                    <Icon name="add-circle" size={32} color={theme.primary} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={tags}
                keyExtractor={item => item.id}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item }) => (
                    <View style={[styles.tagItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                            <Typography weight="600" style={{ marginLeft: 12 }}>{item.name}</Typography>
                            <Typography size="s" color={theme.textSecondary} style={{ marginLeft: 8 }}>({item.count})</Typography>
                        </View>
                        <View style={{ flexDirection: 'row' }}>
                            <TouchableOpacity onPress={() => openModal(item)} style={{ marginRight: 12 }}>
                                <Icon name="create-outline" size={20} color={theme.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleDelete(item)}>
                                <Icon name="trash-outline" size={20} color={theme.error} />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            />

            <Modal visible={isModalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                        <Typography weight="bold" size="l" style={{ marginBottom: 16 }}>
                            {editingTag ? 'Edit Tag' : 'New Tag'}
                        </Typography>

                        <TextInput
                            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                            placeholder="Tag Name"
                            placeholderTextColor={theme.textSecondary}
                            value={tagName}
                            onChangeText={setTagName}
                            autoFocus
                        />

                        <View style={styles.colorsContainer}>
                            {COLORS.map(c => (
                                <TouchableOpacity
                                    key={c}
                                    style={[
                                        styles.colorOption,
                                        { backgroundColor: c },
                                        tagColor === c && { borderWidth: 2, borderColor: theme.text }
                                    ]}
                                    onPress={() => setTagColor(c)}
                                />
                            ))}
                        </View>

                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={closeModal} style={{ marginRight: 16 }}>
                                <Typography color={theme.textSecondary}>Cancel</Typography>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleSave}>
                                <Typography weight="bold" color={theme.primary}>Save</Typography>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    tagItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 12,
    },
    colorDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 24,
    },
    modalContent: {
        padding: 24,
        borderRadius: 16,
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
        fontSize: 16,
    },
    colorsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 24,
    },
    colorOption: {
        width: 32,
        height: 32,
        borderRadius: 16,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
});
