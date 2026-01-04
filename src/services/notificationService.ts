import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Notification configuration
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export interface NotificationSettings {
    enabled: boolean;
    taskReminders: boolean;
    habitReminders: boolean;
    medicineReminders: boolean;
    examReminders: boolean;
    assignmentReminders: boolean;
    reminderTime: string; // Default time for daily reminders (HH:MM)
}

const DEFAULT_SETTINGS: NotificationSettings = {
    enabled: true,
    taskReminders: true,
    habitReminders: true,
    medicineReminders: true,
    examReminders: true,
    assignmentReminders: true,
    reminderTime: '09:00', // 9 AM default
};

const SETTINGS_KEY = '@notification_settings';

// Request permissions
export const requestNotificationPermissions = async (): Promise<boolean> => {
    try {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.warn('Notification permissions not granted');
            return false;
        }

        // Set notification channel for Android
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'Default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        return true;
    } catch (error) {
        console.error('Error requesting notification permissions:', error);
        return false;
    }
};

// Get/Set notification settings
export const getNotificationSettings = async (): Promise<NotificationSettings> => {
    try {
        const settingsJson = await AsyncStorage.getItem(SETTINGS_KEY);
        if (settingsJson) {
            return JSON.parse(settingsJson);
        }
        return DEFAULT_SETTINGS;
    } catch (error) {
        console.error('Error getting notification settings:', error);
        return DEFAULT_SETTINGS;
    }
};

export const saveNotificationSettings = async (settings: NotificationSettings): Promise<void> => {
    try {
        await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
        console.error('Error saving notification settings:', error);
    }
};

// Schedule a notification
export const scheduleNotification = async (
    title: string,
    body: string,
    trigger: Notifications.NotificationTriggerInput,
    identifier?: string
): Promise<string> => {
    try {
        const id = await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
            },
            trigger,
            identifier,
        });
        return id;
    } catch (error) {
        console.error('Error scheduling notification:', error);
        throw error;
    }
};

// Cancel a notification
export const cancelNotification = async (identifier: string): Promise<void> => {
    try {
        await Notifications.cancelScheduledNotificationAsync(identifier);
    } catch (error) {
        console.error('Error canceling notification:', error);
    }
};

// Cancel all notifications
export const cancelAllNotifications = async (): Promise<void> => {
    try {
        await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
        console.error('Error canceling all notifications:', error);
    }
};

// Task reminder - schedule for due date
export const scheduleTaskReminder = async (
    taskId: number,
    title: string,
    dueDate: Date
): Promise<string> => {
    const settings = await getNotificationSettings();
    if (!settings.enabled || !settings.taskReminders) {
        return '';
    }

    // Schedule 1 day before due date at 9 AM
    const reminderDate = new Date(dueDate);
    reminderDate.setDate(reminderDate.getDate() - 1);
    reminderDate.setHours(9, 0, 0, 0);

    if (reminderDate > new Date()) {
        return await scheduleNotification(
            '📝 Task Reminder',
            `"${title}" is due tomorrow!`,
            {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: reminderDate
            },
            `task_${taskId}`
        );
    }
    return '';
};

// Habit daily reminder
export const scheduleHabitReminder = async (
    habitId: number,
    habitName: string,
    time?: string
): Promise<string> => {
    const settings = await getNotificationSettings();
    if (!settings.enabled || !settings.habitReminders) {
        return '';
    }

    const [hours, minutes] = (time || settings.reminderTime).split(':').map(Number);

    return await scheduleNotification(
        '🔄 Habit Reminder',
        `Time to complete: ${habitName}`,
        {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: hours,
            minute: minutes,
        },
        `habit_${habitId}`
    );
};

// Medicine reminder
export const scheduleMedicineReminder = async (
    medicineId: number,
    medicineName: string,
    dosageTime: string // HH:MM format
): Promise<string> => {
    const settings = await getNotificationSettings();
    if (!settings.enabled || !settings.medicineReminders) {
        return '';
    }

    const [hours, minutes] = dosageTime.split(':').map(Number);

    return await scheduleNotification(
        '💊 Medicine Reminder',
        `Time to take: ${medicineName}`,
        {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: hours,
            minute: minutes,
        },
        `medicine_${medicineId}`
    );
};

// Exam countdown notification
export const scheduleExamReminder = async (
    examId: number,
    examTitle: string,
    examDate: Date
): Promise<string[]> => {
    const settings = await getNotificationSettings();
    if (!settings.enabled || !settings.examReminders) {
        return [];
    }

    const identifiers: string[] = [];

    // 7 days before
    const sevenDaysBefore = new Date(examDate);
    sevenDaysBefore.setDate(sevenDaysBefore.getDate() - 7);
    sevenDaysBefore.setHours(9, 0, 0, 0);
    if (sevenDaysBefore > new Date()) {
        const id = await scheduleNotification(
            '📚 Exam in 7 Days',
            `Start preparing for: ${examTitle}`,
            {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: sevenDaysBefore
            },
            `exam_${examId}_7days`
        );
        identifiers.push(id);
    }

    // 3 days before
    const threeDaysBefore = new Date(examDate);
    threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);
    threeDaysBefore.setHours(9, 0, 0, 0);
    if (threeDaysBefore > new Date()) {
        const id = await scheduleNotification(
            '📚 Exam in 3 Days',
            `Keep studying for: ${examTitle}`,
            {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: threeDaysBefore
            },
            `exam_${examId}_3days`
        );
        identifiers.push(id);
    }

    // 1 day before
    const oneDayBefore = new Date(examDate);
    oneDayBefore.setDate(oneDayBefore.getDate() - 1);
    oneDayBefore.setHours(20, 0, 0, 0); // 8 PM
    if (oneDayBefore > new Date()) {
        const id = await scheduleNotification(
            '📚 Exam Tomorrow!',
            `Final review for: ${examTitle}`,
            {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: oneDayBefore
            },
            `exam_${examId}_1day`
        );
        identifiers.push(id);
    }

    return identifiers;
};

// Assignment reminder
export const scheduleAssignmentReminder = async (
    assignmentId: number,
    assignmentTitle: string,
    dueDate: Date
): Promise<string> => {
    const settings = await getNotificationSettings();
    if (!settings.enabled || !settings.assignmentReminders) {
        return '';
    }

    // Schedule 1 day before at 6 PM
    const reminderDate = new Date(dueDate);
    reminderDate.setDate(reminderDate.getDate() - 1);
    reminderDate.setHours(18, 0, 0, 0);

    if (reminderDate > new Date()) {
        return await scheduleNotification(
            '📝 Assignment Due Tomorrow',
            `Don't forget: ${assignmentTitle}`,
            {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: reminderDate
            },
            `assignment_${assignmentId}`
        );
    }
    return '';
};

// Get all scheduled notifications
export const getAllScheduledNotifications = async (): Promise<Notifications.NotificationRequest[]> => {
    try {
        return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
        console.error('Error getting scheduled notifications:', error);
        return [];
    }
};

// Listen for notification responses
export const addNotificationResponseListener = (
    callback: (response: Notifications.NotificationResponse) => void
) => {
    return Notifications.addNotificationResponseReceivedListener(callback);
};

// Initialize notifications
export const initializeNotifications = async (): Promise<void> => {
    try {
        await requestNotificationPermissions();
        const settings = await getNotificationSettings();
        if (!settings.enabled) {
            console.log('Notifications disabled in settings');
        }
    } catch (error) {
        console.error('Error initializing notifications:', error);
    }
};
