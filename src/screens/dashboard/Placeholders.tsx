import React from 'react';
import { View } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';

export const TasksPlaceholder = () => (
    <ScreenWrapper style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Typography>Tasks Screen</Typography>
    </ScreenWrapper>
);

export const HabitsPlaceholder = () => (
    <ScreenWrapper style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Typography>Habits Screen</Typography>
    </ScreenWrapper>
);

export const ExpensesPlaceholder = () => (
    <ScreenWrapper style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Typography>Expenses Screen</Typography>
    </ScreenWrapper>
);

export const SettingsPlaceholder = () => (
    <ScreenWrapper style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Typography>Settings Screen</Typography>
    </ScreenWrapper>
);
