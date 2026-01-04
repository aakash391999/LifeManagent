import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GoalsListScreen, CreateGoalScreen } from '../screens/goals/GoalsScreens';
import { GoalDetailScreen } from '../screens/goals/GoalDetailScreen';
import { PlannerScreen } from '../screens/goals/PlannerScreen';

const Stack = createNativeStackNavigator();

export const GoalNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="GoalsList" component={GoalsListScreen} />
            <Stack.Screen name="CreateGoal" component={CreateGoalScreen} />
            <Stack.Screen name="GoalDetail" component={GoalDetailScreen} />
            <Stack.Screen name="Planner" component={PlannerScreen} />
        </Stack.Navigator>
    );
};
