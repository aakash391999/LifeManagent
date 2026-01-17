import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

// Auth Screens
import { SplashScreen } from '../screens/auth/SplashScreen';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { SetPinScreen } from '../screens/auth/SetPinScreen';
import { BiometricSetupScreen } from '../screens/auth/BiometricSetupScreen';
import { ProfileSetupScreen } from '../screens/auth/ProfileSetupScreen';
import { UnlockScreen } from '../screens/auth/UnlockScreen';
import { MainNavigator } from './MainNavigator';
import { HealthNavigator } from './HealthNavigator';
import { NotesNavigator, DocumentNavigator } from './NotesNavigator';
import { GoalNavigator } from './GoalNavigator';
import StudyNavigator from './StudyNavigator';
import { SearchScreen } from '../screens/dashboard/SearchScreen';
import { PlannerScreen } from '../screens/tasks/PlannerScreen';
import { TaskDetailScreen } from '../screens/tasks/TaskDetailScreen';
import { AddTaskScreen } from '../screens/tasks/AddTaskScreen';

const Stack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();



const AuthNavigator = () => {
    const { isOnboarded, hasPin } = useAuth();

    // Determine initial route
    // If user has a PIN, they must unlock, regardless of onboarding state quirks
    let initialRouteName = "Welcome";
    if (hasPin) {
        initialRouteName = "Unlock";
    } else if (isOnboarded) {
        // Fallback if they are onboarded but strangely minimal state
        initialRouteName = "Welcome"; // Or direct to SetPin if that was possible, but Welcome is safe
    }

    return (
        <AuthStack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRouteName}>
            <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
            <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
            <AuthStack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
            <AuthStack.Screen name="SetPin" component={SetPinScreen} />
            <AuthStack.Screen name="BiometricSetup" component={BiometricSetupScreen} />
            <AuthStack.Screen name="Unlock" component={UnlockScreen} />
        </AuthStack.Navigator>
    );
};

export const RootNavigator = () => {
    const { theme } = useTheme();
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return <SplashScreen navigation={null} />;
    }

    return (
        <NavigationContainer theme={{
            dark: false,
            colors: {
                primary: theme.primary,
                background: theme.background,
                card: theme.card,
                text: theme.text,
                border: theme.border,
                notification: theme.notification
            },
            fonts: {
                regular: { fontFamily: 'System', fontWeight: '400' },
                medium: { fontFamily: 'System', fontWeight: '500' },
                bold: { fontFamily: 'System', fontWeight: '700' },
                heavy: { fontFamily: 'System', fontWeight: '900' },
            }
        }}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {isAuthenticated ? (
                    <>
                        <Stack.Screen name="Main" component={MainNavigator} />
                        <Stack.Screen name="Health" component={HealthNavigator} />
                        <Stack.Screen name="Notes" component={NotesNavigator} />
                        <Stack.Screen name="Documents" component={DocumentNavigator} />
                        <Stack.Screen name="Goals" component={GoalNavigator} />
                        <Stack.Screen name="Study" component={StudyNavigator} />
                        <Stack.Screen name="Planner" component={PlannerScreen} />
                        <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
                        <Stack.Screen name="AddTask" component={AddTaskScreen} options={{ presentation: 'modal' }} />
                        <Stack.Screen name="EditTask" component={AddTaskScreen} options={{ presentation: 'modal' }} />
                        <Stack.Screen name="Search" component={SearchScreen} />
                        <Stack.Screen name="SetPin" component={SetPinScreen} />
                    </>
                ) : (
                    <Stack.Screen name="Auth" component={AuthNavigator} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};
