import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HabitListScreen } from '../screens/habits/HabitListScreen';
import { CreateHabitScreen } from '../screens/habits/CreateHabitScreen';
import { HabitDetailScreen } from '../screens/habits/HabitDetailScreen';

const Stack = createNativeStackNavigator();

export const HabitNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="HabitList" component={HabitListScreen} />
            <Stack.Screen name="CreateHabit" component={CreateHabitScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="HabitDetail" component={HabitDetailScreen} />
        </Stack.Navigator>
    );
};
