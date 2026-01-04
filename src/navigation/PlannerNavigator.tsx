import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const PlaceholderScreen = () => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Planner Coming Soon</Text>
    </View>
);

const Stack = createNativeStackNavigator();

const PlannerNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="PlannerHome" component={PlaceholderScreen} options={{ title: 'Planner' }} />
        </Stack.Navigator>
    );
};

export default PlannerNavigator;
