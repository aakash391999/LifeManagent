import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
    StatusBar,
    Keyboard
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { GlassCard } from '../../components/ui/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { getDBConnection } from '../../services/database';
import { useTranslation } from 'react-i18next';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

interface SearchResult {
    id: number;
    title: string;
    subtitle?: string;
    type: 'Task' | 'Note' | 'Expense' | 'Habit' | 'Medicine' | 'Document' | 'Subject';
    route: string;
    params?: any;
}

const ResultItem = ({ item, index, navigation }: { item: SearchResult; index: number; navigation: any }) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const entryAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(entryAnim, {
            toValue: 1,
            delay: index * 50,
            useNativeDriver: true,
            friction: 8,
            tension: 40
        }).start();
    }, []);

    const getIcon = () => {
        switch (item.type) {
            case 'Task': return 'checkbox-outline';
            case 'Note': return 'document-text-outline';
            case 'Expense': return 'card-outline';
            case 'Habit': return 'repeat-outline';
            case 'Medicine': return 'medkit-outline';
            case 'Document': return 'file-tray-full-outline';
            default: return 'book-outline';
        }
    };

    const getTypeColor = () => {
        switch (item.type) {
            case 'Task': return '#4F46E5';
            case 'Expense': return '#EF4444';
            case 'Habit': return '#10B981';
            case 'Note': return '#8B5CF6';
            case 'Medicine': return '#EC4899';
            case 'Document': return '#F59E0B';
            default: return '#3B82F6';
        }
    };

    const typeColor = getTypeColor();

    return (
        <Animated.View
            style={{
                opacity: entryAnim,
                transform: [{ translateY: entryAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }]
            }}
        >
            <TouchableOpacity
                activeOpacity={0.8}
                style={styles.resultTouchable}
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    if (item.params) {
                        navigation.navigate(item.route, item.params);
                    } else {
                        navigation.navigate(item.route);
                    }
                }}
            >
                <GlassCard intensity={isDark ? 10 : 30} style={styles.resultCard}>
                    <View style={[styles.typeIconBox, { backgroundColor: typeColor + '15' }]}>
                        <Ionicons name={getIcon() as any} size={22} color={typeColor} />
                    </View>
                    <View style={styles.resultInfo}>
                        <Typography weight="700" size="m" color={isDark ? '#F1F5F9' : '#0F172A'} numberOfLines={1}>
                            {item.title}
                        </Typography>
                        <View style={styles.resultMeta}>
                            <Typography size="xs" color={isDark ? '#94A3B8' : '#64748B'}>
                                {item.subtitle}
                            </Typography>
                            <View style={styles.dot} />
                            <Typography size="xs" weight="800" style={{ color: typeColor }}>
                                {t(`search.types.${item.type.toLowerCase()}`) || item.type}
                            </Typography>
                        </View>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={isDark ? '#475569' : '#CBD5E1'} />
                </GlassCard>
            </TouchableOpacity>
        </Animated.View>
    );
};

export const SearchScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const headerHeight = useRef(new Animated.Value(160)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true
        }).start();
    }, []);

    useEffect(() => {
        if (query.length > 2) {
            const delayDebounce = setTimeout(() => {
                performSearch();
            }, 300);
            return () => clearTimeout(delayDebounce);
        } else {
            setResults([]);
        }
    }, [query]);

    const performSearch = async () => {
        setLoading(true);
        const db = await getDBConnection();
        const searchResults: SearchResult[] = [];
        const likeQuery = `%${query}%`;

        try {
            // Tasks
            const tasks = await db.getAllAsync<{ id: number, title: string, description: string }>(
                `SELECT id, title, description FROM tasks WHERE title LIKE ? OR description LIKE ? LIMIT 5`,
                [likeQuery, likeQuery]
            );
            tasks.forEach(t => searchResults.push({
                id: t.id, title: t.title, subtitle: 'Task', type: 'Task',
                route: 'Tasks', params: { screen: 'TaskDetail', params: { taskId: t.id } }
            }));

            // Notes
            const notes = await db.getAllAsync<{ id: number, title: string, content: string }>(
                `SELECT id, title, content FROM notes WHERE title LIKE ? OR content LIKE ? LIMIT 5`,
                [likeQuery, likeQuery]
            );
            notes.forEach(n => searchResults.push({
                id: n.id, title: n.title, subtitle: 'Note', type: 'Note',
                route: 'Notes', params: { screen: 'NotesList' }
            }));

            // Expenses
            const expenses = await db.getAllAsync<{ id: number, note: string, amount: number }>(
                `SELECT id, note, amount FROM expenses WHERE note LIKE ? LIMIT 5`,
                [likeQuery]
            );
            expenses.forEach(e => searchResults.push({
                id: e.id, title: e.note || 'Expense', subtitle: `$${e.amount}`, type: 'Expense',
                route: 'Expenses', params: { screen: 'ExpenseList' }
            }));

            // Medicines
            const medicines = await db.getAllAsync<{ id: number, name: string, dosage: string }>(
                `SELECT id, name, dosage FROM medicines WHERE name LIKE ? LIMIT 5`,
                [likeQuery]
            );
            medicines.forEach(m => searchResults.push({
                id: m.id, title: m.name, subtitle: m.dosage, type: 'Medicine',
                route: 'Health', params: { screen: 'MedicineList' }
            }));

            setResults(searchResults);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            <LinearGradient
                colors={['#4F46E5', '#7C3AED']}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.topRow}>
                    <TouchableOpacity
                        onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}
                        style={styles.navBtn}
                    >
                        <Ionicons name="arrow-back" size={24} color="#FFF" />
                    </TouchableOpacity>
                    <Typography weight="800" size="l" color="#FFF">{t('search.title') || 'Search'}</Typography>
                    <View style={{ width: 44 }} />
                </View>

                <View style={styles.searchContainer}>
                    <GlassCard intensity={20} style={styles.searchBar}>
                        <Ionicons name="search-outline" size={20} color="rgba(255,255,255,0.8)" style={styles.searchIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder={t('search.placeholder') || "Search anything..."}
                            placeholderTextColor="rgba(255,255,255,0.6)"
                            value={query}
                            onChangeText={setQuery}
                            autoFocus
                            selectionColor="#FFF"
                        />
                        {query.length > 0 && (
                            <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setQuery(''); }}>
                                <Ionicons name="close-circle" size={20} color="rgba(255,255,255,0.8)" />
                            </TouchableOpacity>
                        )}
                    </GlassCard>
                </View>
            </LinearGradient>

            <Animated.FlatList
                data={results}
                keyExtractor={(item) => `${item.type}-${item.id}`}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    loading ? (
                        <View style={styles.statusBox}>
                            <Typography color={isDark ? '#94A3B8' : '#64748B'}>{t('search.searching')}</Typography>
                        </View>
                    ) : (query.length > 2 && results.length === 0 ? (
                        <View style={styles.statusBox}>
                            <Ionicons name="search-outline" size={48} color={isDark ? '#334155' : '#E2E8F0'} />
                            <Typography weight="700" size="l" color={isDark ? '#F1F5F9' : '#0F172A'} style={{ marginTop: 16 }}>
                                {t('search.noResults')}
                            </Typography>
                            <Typography align="center" color={isDark ? '#94A3B8' : '#64748B'} style={{ marginTop: 8 }}>
                                {t('search.noResultsSubtitle') || "We couldn't find anything matching your search."}
                            </Typography>
                        </View>
                    ) : null)
                }
                renderItem={({ item, index }) => (
                    <ResultItem item={item} index={index} navigation={navigation} />
                )}
                showsVerticalScrollIndicator={false}
                onScroll={Keyboard.dismiss}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: SPACING.l,
        paddingBottom: 24,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    navBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchContainer: {
        width: '100%',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        height: 54,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    searchIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    listContent: {
        padding: SPACING.l,
        paddingBottom: 100,
    },
    statusBox: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    resultTouchable: {
        marginBottom: 12,
    },
    resultCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 20,
    },
    typeIconBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    resultInfo: {
        flex: 1,
    },
    resultMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    dot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: '#CBD5E1',
        marginHorizontal: 8,
    }
});
