import React, { useRef, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Animated, Dimensions, Platform, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { Icon } from '../components/ui/Icon';
import { useTranslation } from 'react-i18next';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BlurView } from 'expo-blur';
import { SPACING, BORDER_RADIUS } from '../constants/theme';

// Screens
import { HomeDashboardScreen } from '../screens/dashboard/HomeDashboardScreen';
import { TaskNavigator } from './TaskNavigator';
import { HabitNavigator } from './HabitNavigator';
import { ExpenseNavigator } from './ExpenseNavigator';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { TagManagerScreen } from '../screens/settings/TagManagerScreen';
import ShopScreen from '../screens/gamification/ShopScreen';

const { width } = Dimensions.get('window');
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const CustomTabBarButton = (props: any) => {
    const { onPress, children } = props;
    return (
        <TouchableOpacity
            {...props}
            activeOpacity={0.8}
            onPress={(e) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (onPress) onPress(e);
            }}
        >
            {children}
        </TouchableOpacity>
    );
};

const CustomTabBarIcon = ({ route, focused }: { route: any; focused: boolean }) => {
    const { theme } = useTheme();
    const scaleAnim = useRef(new Animated.Value(focused ? 1.2 : 1)).current;

    useEffect(() => {
        Animated.spring(scaleAnim, {
            toValue: focused ? 1.2 : 1,
            useNativeDriver: true,
            friction: 7,
            tension: 50
        }).start();
    }, [focused]);

    let iconName: any = 'home';
    if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
    else if (route.name === 'Tasks') iconName = focused ? 'checkbox' : 'checkbox-outline';
    else if (route.name === 'Habits') iconName = focused ? 'repeat' : 'repeat-outline';
    else if (route.name === 'Expenses') iconName = focused ? 'wallet' : 'wallet-outline';
    else if (route.name === 'Settings') iconName = focused ? 'settings' : 'settings-outline';

    return (
        <View style={styles.iconContainer}>
            {focused && (
                <Animated.View
                    style={[
                        styles.activeIndicator,
                        { backgroundColor: theme.primary }
                    ]}
                />
            )}
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Icon
                    name={iconName}
                    size={24}
                    color={focused ? theme.primary : theme.textSecondary}
                />
            </Animated.View>
        </View>
    );
};

const TabNavigator = () => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();

    const screenOptions = ({ route }: any) => ({
        headerShown: false,
        tabBarStyle: {
            position: 'absolute',
            bottom: Platform.OS === 'ios' ? 24 : 16,
            left: SPACING.m,
            right: SPACING.m,
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.9)',
            borderRadius: BORDER_RADIUS.xl,
            height: Platform.OS === 'ios' ? 88 : 72,
            borderTopWidth: 0,
            paddingBottom: Platform.OS === 'ios' ? 30 : 12,
            paddingTop: 12,
            elevation: 15,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.15,
            shadowRadius: 20,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            marginTop: 4,
        },
        tabBarIcon: ({ focused }: { focused: boolean }) => (
            <CustomTabBarIcon route={route} focused={focused} />
        ),
        tabBarButton: (props: any) => <CustomTabBarButton {...props} />,
        tabBarBackground: () => (
            Platform.OS === 'ios' ? (
                <BlurView
                    tint={isDark ? 'dark' : 'light'}
                    intensity={80}
                    style={[StyleSheet.absoluteFill, { borderRadius: BORDER_RADIUS.xl }]}
                />
            ) : null
        ),
    });

    return (
        <Tab.Navigator screenOptions={screenOptions as any}>
            <Tab.Screen name="Home" component={HomeDashboardScreen} options={{ tabBarLabel: t('navigation.home') }} />
            <Tab.Screen name="Tasks" component={TaskNavigator} options={{ tabBarLabel: t('navigation.tasks') }} />
            <Tab.Screen name="Habits" component={HabitNavigator} options={{ tabBarLabel: t('navigation.habits') }} />
            <Tab.Screen name="Expenses" component={ExpenseNavigator} options={{ tabBarLabel: t('navigation.expenses') }} />
            <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: t('navigation.settings') }} />
        </Tab.Navigator>
    );
};

export const MainNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
            <Stack.Screen name="Tabs" component={TabNavigator} />
            <Stack.Screen name="TagManager" component={TagManagerScreen} />
            <Stack.Screen name="Shop" component={ShopScreen} />
        </Stack.Navigator>
    );
};

const styles = StyleSheet.create({
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeIndicator: {
        position: 'absolute',
        top: -16,
        width: 36,
        height: 4,
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
        opacity: 0.8,
    },
});