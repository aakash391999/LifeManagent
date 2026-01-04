import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, StyleSheet, FlatList, TouchableOpacity, TextInputProps, Modal } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../context/ThemeContext';
import { getNotes } from '../services/storageService';
import { searchTasks } from '../services/taskService';
import { LinkableItem, WIKI_LINK_REGEX } from '../types/linking';

interface RichTextEditorProps extends TextInputProps {
    value: string;
    onChangeText: (text: string) => void;
}

export const RichTextEditor = ({ value, onChangeText, style, ...props }: RichTextEditorProps) => {
    const { theme } = useTheme();
    const [suggestions, setSuggestions] = useState<LinkableItem[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [cursorPosition, setCursorPosition] = useState(0);
    const [query, setQuery] = useState('');

    const handleTextChange = async (text: string) => {
        onChangeText(text);

        // Check for trigger '[[ '
        const lastTrigger = text.lastIndexOf('[[');
        if (lastTrigger !== -1 && lastTrigger < cursorPosition) {
            // Check if we detected a closing bracket, which means we stopped linking
            const closing = text.indexOf(']]', lastTrigger);
            if (closing === -1 || closing > cursorPosition) {
                const searchText = text.substring(lastTrigger + 2, cursorPosition + 1); // +1 because onChangeText fires before selection change sometimes? No, text is updated.
                // Actually, simpler logic: verify if we are currently typing a link
                // Get text from trigger to cursor
                const relevantText = text.substring(lastTrigger + 2);
                // If relevantText contains "]]" or newlines, abort
                if (!relevantText.includes(']]') && !relevantText.includes('\n')) {
                    setQuery(relevantText);
                    setShowSuggestions(true);
                    searchLinkables(relevantText);
                    return;
                }
            }
        }
        setShowSuggestions(false);
    };

    const searchLinkables = async (text: string) => {
        const searchText = text.toLowerCase();
        try {
            const notes = await getNotes();
            const matchingNotes = notes.filter(n => n.title.toLowerCase().includes(searchText)).map(n => ({
                id: n.id.toString(),
                type: 'note' as const,
                title: n.title,
            }));

            // Tasks tasks...
            const tasks = await searchTasks(searchText);
            const matchingTasks = tasks.map(t => ({
                id: t.id.toString(),
                type: 'task' as const,
                title: t.title,
            }));

            setSuggestions([...matchingNotes, ...matchingTasks]);
        } catch (e) {
            console.error(e);
        }
    };

    const insertLink = (item: LinkableItem) => {
        const lastTrigger = value.lastIndexOf('[[');
        if (lastTrigger !== -1) {
            const before = value.substring(0, lastTrigger);
            // We replace everything after trigger with the link
            // Actually we should replace until the cursor? Or just append?
            // Simplification: Replace '[[query' with '[[Title]]'
            // A bit robust replacement needed:
            const after = value.substring(lastTrigger + 2 + query.length);

            const newText = `${before}[[${item.title}]]${after}`;
            onChangeText(newText);
            setShowSuggestions(false);
        }
    };

    return (
        <View style={styles.container}>
            <TextInput
                style={[style]}
                value={value}
                onChangeText={(text) => {
                    handleTextChange(text);
                }}
                onSelectionChange={(e) => setCursorPosition(e.nativeEvent.selection.end)}
                {...props}
            />

            {showSuggestions && (
                <View style={[styles.suggestions, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <FlatList
                        data={suggestions}
                        keyExtractor={item => `${item.type}-${item.id}`}
                        keyboardShouldPersistTaps="always"
                        renderItem={({ item }) => (
                            <TouchableOpacity style={styles.suggestionItem} onPress={() => insertLink(item)}>
                                <Typography>{item.title}</Typography>
                                <Typography size="s" color={theme.textSecondary}>{item.type}</Typography>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        zIndex: 1,
        flex: 1
    },
    suggestions: {
        position: 'absolute',
        bottom: '100%', // Show above
        left: 0,
        right: 0,
        maxHeight: 150,
        borderWidth: 1,
        borderRadius: 8,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        marginBottom: 5,
    },
    suggestionItem: {
        padding: 10,
        borderBottomWidth: 0.5,
        borderBottomColor: '#ccc'
    }
});
