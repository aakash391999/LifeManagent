import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HealthDashboardScreen } from '../screens/health/HealthDashboardScreen';
import { MedicineListScreen, AddMedicineScreen } from '../screens/health/MedicineScreens';
import { HealthNotesScreen, EmergencyInfoScreen } from '../screens/health/OtherHealthScreens';
import { VitalsTrackerScreen } from '../screens/health/VitalsTrackerScreen';
import { AddVitalScreen } from '../screens/health/AddVitalScreen';

const Stack = createNativeStackNavigator();

export const HealthNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="HealthDashboard" component={HealthDashboardScreen} />
            <Stack.Screen name="MedicineList" component={MedicineListScreen} />
            <Stack.Screen name="AddMedicine" component={AddMedicineScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="HealthNotes" component={HealthNotesScreen} />
            <Stack.Screen name="EmergencyInfo" component={EmergencyInfoScreen} />
            <Stack.Screen name="VitalsTracker" component={VitalsTrackerScreen} />
            <Stack.Screen name="AddVital" component={AddVitalScreen} options={{ presentation: 'modal' }} />
        </Stack.Navigator>
    );
};
