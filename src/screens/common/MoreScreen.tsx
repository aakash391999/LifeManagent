import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

const MoreScreen = () => {
    const navigation = useNavigation<any>();

    const MENU_ITEMS = [
        { label: 'Expenses', icon: 'wallet', screen: 'Expenses' },
        { label: 'Habits', icon: 'repeat', screen: 'Habits' },
        { label: 'Notes', icon: 'document-text', screen: 'Notes' }, // Assuming Notes screen exists or will be added
        { label: 'Health', icon: 'heart', screen: 'Health' },
        { label: 'Documents', icon: 'folder-open', screen: 'Documents' },
        { label: 'Settings', icon: 'settings', screen: 'Settings' },
    ];

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>More</Text>
            <View style={styles.grid}>
                {MENU_ITEMS.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.card}
                        onPress={() => {
                            // Temporary check until we wire up all standard navigators again
                            if (item.screen === 'Expenses' || item.screen === 'Habits' || item.screen === 'Settings') {
                                // These are navigators registered in MainNavigator or can be navigated to if they are screens
                                // BUT since we removed them from Tabs, we need to make sure they are in the Stack or accessible.
                                // Typically we might need to put them in a "MoreNavigator" or just navigate if they are registered in Root.
                                // For now, let's assume they are registered in the main stack or we will re-add them.
                                // Wait! In my plan, I replaced the tabs. The old navigators (ExpenseNavigator, etc.) are no longer in the Tab.Navigator.
                                // I should probably register them in a Stack inside MoreScreen or just navigate to them if they are in the root stack.
                                // Correction: I will register them as part of the MainNavigator stack so we can navigate to them.
                                navigation.navigate(item.screen);
                            } else {
                                alert(`Navigate to ${item.label}`);
                            }
                        }}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: '#f0f0f0' }]}>
                            <Ionicons name={item.icon as any} size={24} color="#333" />
                        </View>
                        <Text style={styles.label}>{item.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20 },
    header: { fontSize: 32, fontWeight: 'bold', marginBottom: 20, marginTop: 40 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    card: { width: '48%', backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
    iconContainer: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    label: { fontSize: 16, fontWeight: '600', color: '#333' },
});

export default MoreScreen;
