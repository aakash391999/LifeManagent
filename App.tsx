import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/context/ThemeContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { TagProvider } from './src/context/TagContext';
import { initDatabase } from './src/services/database';
import { seedExpenseCategories } from './src/services/expenseService';
import './src/i18n'; // Initialize i18n

export default function App() {
  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    const setup = async () => {
      try {
        await initDatabase();
        await seedExpenseCategories();
        console.log('Database initialized');
      } catch (e) {
        console.warn('DB Init Error:', e);
      } finally {
        setIsReady(true);
      }
    };
    setup();
  }, []);

  if (!isReady) {
    return null; // Or a custom Loading Component
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <TagProvider>
            <RootNavigator />
          </TagProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
