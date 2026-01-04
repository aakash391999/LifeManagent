import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NotesListScreen, AddEditNoteScreen } from '../screens/notes/NotesScreens';
import DailyReflectionScreen from '../screens/journal/DailyReflectionScreen';
import { DocumentListScreen } from '../screens/notes/DocumentScreens';

const Stack = createNativeStackNavigator();

export const NotesNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="NotesList" component={NotesListScreen} />
            <Stack.Screen name="AddEditNote" component={AddEditNoteScreen} />
            <Stack.Screen name="DailyReflection" component={DailyReflectionScreen} options={{ presentation: 'modal' }} />
        </Stack.Navigator>
    );
};

export const DocumentNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="DocumentList" component={DocumentListScreen} />
        </Stack.Navigator>
    );
};
