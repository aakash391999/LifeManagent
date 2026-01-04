import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ExpenseListScreen } from '../screens/expenses/ExpenseListScreen';
import { AddExpenseScreen } from '../screens/expenses/AddExpenseScreen';
import { ExpenseDetailScreen } from '../screens/expenses/ExpenseDetailScreen';
import { ExpenseStatsScreen } from '../screens/expenses/ExpenseStatsScreen';
import ExpenseAnalyticsScreen from '../screens/expenses/ExpenseAnalyticsScreen';

const Stack = createNativeStackNavigator();

export const ExpenseNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="ExpenseList" component={ExpenseListScreen} />
            <Stack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} />
            <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="ExpenseReport" component={ExpenseStatsScreen} />
            <Stack.Screen name="ExpenseAnalytics" component={ExpenseAnalyticsScreen} />
        </Stack.Navigator>
    );
};
