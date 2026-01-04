import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, FlatList, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, SafeAreaView, StatusBar } from 'react-native';
import { Typography } from './Typography';
import { useTheme } from '../context/ThemeContext';
import { Icon } from './ui/Icon';
import { getNotes } from '../services/storageService';
import { searchTasks } from '../services/taskService';
import { searchExpenses } from '../services/expenseService';
import { useNavigation, useRoute } from '@react-navigation/native';

interface SearchResult {
    id: string;
    title: string;
    subtitle: string;
    type: 'note' | 'task' | 'expense';
    data: any;
}

export const UniversalSearchScreen = () => {
    const { theme, isDark } = useTheme();
    const navigation = useNavigation<any>();
    const route = useRoute();
    const initialQuery = (route.params as any)?.initialQuery || '';

    const [query, setQuery] = useState(initialQuery);
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query.length > 1) {
                performSearch(query);
            } else {
                setResults([]);
            }
        }, 300); // Debounce

        return () => clearTimeout(timeoutId);
    }, [query]);

    const performSearch = async (text: string) => {
        setLoading(true);
        const searchText = text.toLowerCase();
        const allResults: SearchResult[] = [];

        try {
            // Search Notes
            const notes = await getNotes();
            const matchingNotes = notes.filter(n =>
                n.title.toLowerCase().includes(searchText) ||
                n.content.toLowerCase().includes(searchText)
            ).map(n => ({
                id: n.id.toString(),
                title: n.title,
                subtitle: n.content ? n.content.substring(0, 50).replace(/\n/g, ' ') : 'No content',
                type: 'note' as const,
                data: n
            }));
            allResults.push(...matchingNotes);

            // Search Tasks
            const tasks = await searchTasks(text);
            const matchingTasks = tasks.map(t => ({
                id: t.id.toString(),
                title: t.title,
                subtitle: `Due: ${t.due_date || 'No Answer'} • ${t.category_name || 'Uncategorized'}`,
                type: 'task' as const,
                data: t
            }));
            allResults.push(...matchingTasks);

            // Search Expenses
            const expenses = await searchExpenses(text);
            const matchingExpenses = expenses.map(e => ({
                id: e.id.toString(),
                title: `${e.category_name || 'Expense'}: ${e.amount}`,
                subtitle: `${e.date} • ${e.note || 'No note'}`,
                type: 'expense' as const,
                data: e
            }));
            allResults.push(...matchingExpenses);

            setResults(allResults);
        } catch (error) {
            console.error('Search error', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (item: SearchResult) => {
        // Go back first to close modal, then navigate
        navigation.goBack();

        setTimeout(() => {
            switch (item.type) {
                case 'note':
                    navigation.navigate('Notes', {
                        screen: 'AddEditNote',
                        params: { note: item.data }
                    });
                    break;
                case 'task':
                    navigation.navigate('Planner'); // Placeholder
                    break;
                case 'expense':
                    navigation.navigate('Main', { screen: 'Expenses' });
                    break;
            }
        }, 100);
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'note': return 'document-text';
            case 'task': return 'checkbox';
            case 'expense': return 'card';
            default: return 'search';
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.container, { backgroundColor: theme.background + 'F0' }]}
        >
            <SafeAreaView style={{ flex: 1 }}>
                <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
                <View style={styles.header}>
                    <View style={[styles.searchBox, { borderColor: theme.border, backgroundColor: theme.card }]}>
                        <Icon name="search" size={20} color={theme.textSecondary} />
                        <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="Search notes, tasks, expenses..."
                            placeholderTextColor={theme.textSecondary}
                            value={query}
                            onChangeText={setQuery}
                            autoFocus
                        />
                        {query.length > 0 && (
                            <TouchableOpacity onPress={() => setQuery('')}>
                                <Icon name="close-circle" size={20} color={theme.textSecondary} />
                            </TouchableOpacity>
                        )}
                    </View>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButton}>
                        <Typography color={theme.primary}>Cancel</Typography>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator style={{ padding: 20 }} color={theme.primary} />
                ) : (
                    <FlatList
                        data={results}
                        keyExtractor={(item) => `${item.type}-${item.id}`}
                        contentContainerStyle={{ padding: 16 }}
                        keyboardShouldPersistTaps="handled"
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[styles.resultItem, { borderBottomColor: theme.border }]}
                                onPress={() => handleSelect(item)}
                            >
                                <View style={[styles.iconContainer, { backgroundColor: theme.primary + '10' }]}>
                                    <Icon name={getTypeIcon(item.type)} size={18} color={theme.primary} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Typography weight="bold">{item.title}</Typography>
                                    <Typography size="s" color={theme.textSecondary} numberOfLines={1}>
                                        {item.type.toUpperCase()} • {item.subtitle}
                                    </Typography>
                                </View>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                            query.length > 1 ? (
                                <Typography style={{ textAlign: 'center', marginTop: 20 }} color={theme.textSecondary}>
                                    No results found
                                </Typography>
                            ) : null
                        }
                    />
                )}
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 10,
    },
    searchBox: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        height: 44,
        borderRadius: 10,
        borderWidth: 1,
    },
    input: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
    },
    cancelButton: {
        marginLeft: 12,
    },
    resultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
});
