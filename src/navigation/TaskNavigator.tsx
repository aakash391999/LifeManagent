import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TaskListScreen } from '../screens/tasks/TaskListScreen';
import { AddTaskScreen } from '../screens/tasks/AddTaskScreen';
import { TaskDetailScreen } from '../screens/tasks/TaskDetailScreen';
import { CalendarScreen } from '../screens/tasks/CalendarScreen';
// Future: Import other task screens

const Stack = createNativeStackNavigator();

export const TaskNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="TaskList" component={TaskListScreen} />
            <Stack.Screen name="AddTask" component={AddTaskScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="EditTask" component={AddTaskScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
            <Stack.Screen name="Calendar" component={CalendarScreen} />
        </Stack.Navigator>
    );
};
