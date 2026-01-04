import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SubjectsListScreen from '../screens/study/SubjectsListScreen';
import SubjectDetailScreen from '../screens/study/SubjectDetailScreen';
import AddAssignmentScreen from '../screens/study/AddAssignmentScreen';
import AddExamScreen from '../screens/study/AddExamScreen';
import TimetableScreen from '../screens/study/TimetableScreen';
import AddTimetableEntryScreen from '../screens/study/AddTimetableEntryScreen';
import FocusTimerScreen from '../screens/study/FocusTimerScreen';

const Stack = createNativeStackNavigator();

const StudyNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="SubjectsList"
                component={SubjectsListScreen}
                options={{ title: 'Subjects', headerLargeTitle: false, headerShown: false }}
            />
            <Stack.Screen
                name="SubjectDetail"
                component={SubjectDetailScreen}
                options={{ title: 'Subject Details', headerShown: false }}
            />
            <Stack.Screen
                name="AddAssignment"
                component={AddAssignmentScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="AddExam"
                component={AddExamScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="Timetable"
                component={TimetableScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="AddTimetableEntry"
                component={AddTimetableEntryScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="FocusTimer"
                component={FocusTimerScreen}
                options={{ headerShown: false }}
            />
        </Stack.Navigator>
    );
};

export default StudyNavigator;
