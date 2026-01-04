import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { Icon } from '../../components/ui/Icon';
import { addMoodEntry, getTodayMood } from '../../services/journalService';
import { addXP } from '../../services/gamificationService';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';

export default function DailyReflectionScreen({ navigation }: any) {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [rating, setRating] = useState(0);
    const [note, setNote] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);

    const tags = ['Happy', 'Productive', 'Tired', 'Stressed', 'Calm', 'Motivated', 'Sick', 'Lazy'];

    const toggleTag = (tag: string) => {
        if (selectedTags.includes(tag)) {
            setSelectedTags(selectedTags.filter(t => t !== tag));
        } else {
            setSelectedTags([...selectedTags, tag]);
        }
    };

    const handleSave = async () => {
        if (rating === 0) {
            Alert.alert('Rate your day', 'Please select a star rating.');
            return;
        }

        try {
            await addMoodEntry({
                date: new Date().toISOString().split('T')[0],
                rating,
                tags: selectedTags,
                note
            });
            await addXP(30); // Award XP for reflection
            Alert.alert('Saved', 'Your reflection has been saved! (+30 XP)');
            navigation.goBack();
        } catch (e) {
            console.error(e);
            Alert.alert('Error', 'Failed to save entry.');
        }
    };

    return (
        <ScreenWrapper>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="close" size={24} color={theme.text} />
                </TouchableOpacity>
                <Typography weight="700" size="xl">Daily Reflection</Typography>
                <TouchableOpacity onPress={handleSave}>
                    <Typography weight="700" color={theme.primary}>Save</Typography>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Typography size="l" weight="600" style={styles.sectionTitle}>How was your day?</Typography>
                <View style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity key={star} onPress={() => setRating(star)}>
                            <Icon
                                name={rating >= star ? 'star' : 'star-outline'}
                                size={40}
                                color="#FBBF24"
                                style={{ marginHorizontal: 8 }}
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                <Typography size="l" weight="600" style={styles.sectionTitle}>How did you feel?</Typography>
                <View style={styles.tagsContainer}>
                    {tags.map((tag) => (
                        <TouchableOpacity
                            key={tag}
                            style={[
                                styles.tag,
                                {
                                    backgroundColor: selectedTags.includes(tag) ? theme.primary : theme.card,
                                    borderColor: selectedTags.includes(tag) ? theme.primary : theme.border
                                }
                            ]}
                            onPress={() => toggleTag(tag)}
                        >
                            <Typography
                                color={selectedTags.includes(tag) ? '#FFF' : theme.text}
                                weight="600"
                            >
                                {tag}
                            </Typography>
                        </TouchableOpacity>
                    ))}
                </View>

                <Typography size="l" weight="600" style={styles.sectionTitle}>Journal Note</Typography>
                <TextInput
                    style={[
                        styles.input,
                        {
                            backgroundColor: theme.card,
                            color: theme.text,
                            borderColor: theme.border
                        }
                    ]}
                    multiline
                    placeholder="Write a few thoughts..."
                    placeholderTextColor={theme.textSecondary}
                    value={note}
                    onChangeText={setNote}
                    textAlignVertical="top"
                />
            </ScrollView>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.l,
    },
    backButton: { padding: 4 },
    content: { padding: SPACING.l },
    sectionTitle: { marginTop: 24, marginBottom: 16 },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingVertical: 16,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    tag: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
    input: {
        height: 150,
        borderRadius: BORDER_RADIUS.m,
        padding: 16,
        borderWidth: 1,
        fontSize: 16,
    },
});
