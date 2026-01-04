import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Alert, Animated, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { createExpense, getExpenseCategories, ExpenseCategory } from '../../services/expenseService';
import { SelectPicker } from '../../components/ui/SelectPicker';
import { DatePickerModal } from '../../components/ui/DatePickerModal';
import { useTranslation } from 'react-i18next';

export const AddExpenseScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [categories, setCategories] = useState<ExpenseCategory[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [paymentMode, setPaymentMode] = useState('Cash');

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showCategoryPicker, setShowCategoryPicker] = useState(false);
    const [showPaymentPicker, setShowPaymentPicker] = useState(false);

    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(50));

    useEffect(() => {
        getExpenseCategories().then(setCategories);

        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleSave = async () => {
        if (!amount || amount.trim() === '') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(t('addExpense.validation.errorTitle'), t('addExpense.validation.required'));
            return;
        }
        if (selectedCategory === null) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(t('addExpense.validation.errorTitle'), t('addExpense.validation.selectCategory'));
            return;
        }

        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(t('addExpense.validation.invalidAmount'), t('addExpense.validation.invalidAmount'));
            return;
        }

        await createExpense({
            amount: numAmount,
            category_id: selectedCategory,
            date: date,
            note: note,
            payment_mode: paymentMode
        });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.goBack();
    };

    const getPaymentIcon = (mode: string) => {
        switch (mode) {
            case 'Cash': return 'cash-outline';
            case 'Card': return 'card-outline';
            case 'Online': return 'globe-outline';
            default: return 'cash-outline';
        }
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor="transparent" translucent />

            {/* Background Gradient */}
            <LinearGradient
                colors={[theme.primary + '05', theme.background]}
                style={styles.backgroundGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                {/* Header */}
                <Animated.View
                    style={[
                        styles.header,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.headerButton, { backgroundColor: theme.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="close-outline" size={24} color={theme.text} />
                    </TouchableOpacity>

                    <Typography weight="bold" size="xl" style={{ color: theme.text }}>
                        {t('addExpense.title')}
                    </Typography>

                    <TouchableOpacity
                        onPress={handleSave}
                        style={[
                            styles.headerButton,
                            {
                                backgroundColor: theme.primary,
                                opacity: (amount && selectedCategory !== null) ? 1 : 0.7
                            }
                        ]}
                        activeOpacity={0.7}
                    >
                        <Typography weight="bold" color={theme.text} size="m">
                            {t('addExpense.save')}
                        </Typography>
                    </TouchableOpacity>
                </Animated.View>

                {/* Form */}
                <Animated.View
                    style={[
                        styles.form,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    {/* Amount Input */}
                    <View style={styles.amountSection}>
                        <Typography size="s" color={theme.textSecondary} weight="500" centered>
                            {t('addExpense.amount')}
                        </Typography>
                        <View style={styles.amountContainer}>
                            <Typography size="l" color={theme.textSecondary} style={styles.currencySymbol}>
                                $
                            </Typography>
                            <TextInput
                                style={[styles.amountInput, { color: theme.text }]}
                                value={amount}
                                onChangeText={setAmount}
                                placeholder="0.00"
                                keyboardType="decimal-pad"
                                returnKeyType="done"
                                placeholderTextColor={theme.textSecondary + '60'}
                                autoFocus
                            />
                        </View>
                        <View style={[styles.amountUnderline, { backgroundColor: theme.primary + '30' }]} />
                    </View>

                    {/* Category Selection */}
                    <View style={styles.formGroup}>
                        <Typography style={[styles.label, { color: theme.textSecondary }]}>{t('addExpense.category')}</Typography>
                        <TouchableOpacity
                            style={[
                                styles.selectButton,
                                {
                                    backgroundColor: theme.card,
                                    borderColor: selectedCategory ? theme.primary + '40' : theme.border,
                                    borderWidth: selectedCategory ? 2 : 1,
                                }
                            ]}
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowCategoryPicker(true); }}
                            activeOpacity={0.7}
                        >
                            <View style={styles.selectButtonContent}>
                                {selectedCategory ? (
                                    <View style={styles.selectedCategory}>
                                        <View style={[
                                            styles.categoryIcon,
                                            { backgroundColor: categories.find(c => c.id === selectedCategory)?.color + '20' }
                                        ]}>
                                            <Typography
                                                weight="bold"
                                                size="s"
                                                style={{ color: categories.find(c => c.id === selectedCategory)?.color }}
                                            >
                                                {categories.find(c => c.id === selectedCategory)?.name?.[0] || 'C'}
                                            </Typography>
                                        </View>
                                        <Typography weight="600" style={{ marginLeft: 12, flex: 1 }}>
                                            {categories.find(c => c.id === selectedCategory)?.name}
                                        </Typography>
                                    </View>
                                ) : (
                                    <Typography color={theme.text} weight="500">
                                        {categories.find(c => c.id === selectedCategory)?.name || t('addExpense.selectCategory')}
                                    </Typography>
                                )}
                                <Ionicons name="chevron-down-outline" size={20} color={theme.textSecondary} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Payment Mode */}
                    <View style={styles.formGroup}>
                        <Typography style={[styles.label, { color: theme.textSecondary }]}>{t('addExpense.paymentMode')}</Typography>
                        <TouchableOpacity
                            style={[
                                styles.selectButton,
                                {
                                    backgroundColor: theme.card,
                                    borderColor: theme.border,
                                }
                            ]}
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowPaymentPicker(true); }}
                            activeOpacity={0.7}
                        >
                            <View style={styles.selectButtonContent}>
                                <View style={styles.paymentMode}>
                                    <Ionicons name={getPaymentIcon(paymentMode) as any} size={20} color={theme.primary} />
                                    <Typography weight="600" style={{ marginLeft: 12 }}>
                                        {paymentMode}
                                    </Typography>
                                </View>
                                <Ionicons name="chevron-down-outline" size={20} color={theme.textSecondary} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Note Input */}
                    <View style={styles.formGroup}>
                        <Typography style={[styles.label, { color: theme.textSecondary }]}>
                            {t('addExpense.note')} <Typography size="xs" color={theme.textSecondary + '60'}>{t('addExpense.optional')}</Typography>
                        </Typography>
                        <TextInput
                            style={[
                                styles.textInput,
                                {
                                    color: theme.text,
                                    backgroundColor: theme.card,
                                    borderColor: theme.border,
                                    height: 80,
                                    textAlignVertical: 'top'
                                }
                            ]}
                            value={note}
                            onChangeText={setNote}
                            placeholder={t('addExpense.notePlaceholder')}
                            placeholderTextColor={theme.textSecondary + '60'}
                            returnKeyType="done"
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    {/* Date Selection */}
                    <View style={styles.formGroup}>
                        <Typography style={[styles.label, { color: theme.textSecondary }]}>{t('addExpense.date')}</Typography>
                        <TouchableOpacity
                            style={[
                                styles.selectButton,
                                {
                                    backgroundColor: theme.card,
                                    borderColor: theme.border,
                                }
                            ]}
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowDatePicker(true); }}
                            activeOpacity={0.7}
                        >
                            <View style={styles.selectButtonContent}>
                                <View style={styles.dateDisplay}>
                                    <Ionicons name="calendar-outline" size={20} color={theme.primary} />
                                    <Typography weight="600" style={{ marginLeft: 12 }}>
                                        {date}
                                    </Typography>
                                </View>
                                <Ionicons name="chevron-down-outline" size={20} color={theme.textSecondary} />
                            </View>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>

            {/* Keep existing picker modals exactly the same */}
            <SelectPicker
                visible={showCategoryPicker}
                onClose={() => setShowCategoryPicker(false)}
                title={t('addExpense.selectCategory')}
                options={categories.map(c => ({ label: c.name, value: c.id, color: c.color }))}
                onSelect={setSelectedCategory}
                selectedValue={selectedCategory}
            />

            <SelectPicker
                visible={showPaymentPicker}
                onClose={() => setShowPaymentPicker(false)}
                title={t('addExpense.paymentMode')}
                options={[
                    { label: t('addExpense.paymentModes.cash'), value: 'Cash', icon: 'cash' },
                    { label: t('addExpense.paymentModes.card'), value: 'Card', icon: 'card' },
                    { label: t('addExpense.paymentModes.online'), value: 'Online', icon: 'globe' },
                ]}
                onSelect={setPaymentMode}
                selectedValue={paymentMode}
            />

            <DatePickerModal
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                onSelect={setDate}
                initialDate={date}
                title={t('addExpense.transactionDate')}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    backgroundGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingBottom: 24,
    },
    headerButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        minWidth: 60,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    form: {
        flex: 1,
        paddingHorizontal: 24,
    },
    amountSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 16,
    },
    currencySymbol: {
        fontSize: 32,
        marginRight: 8,
        opacity: 0.8,
    },
    amountInput: {
        fontSize: 48,
        fontWeight: 'bold',
        minWidth: 150,
        textAlign: 'center',
        padding: 0,
    },
    amountUnderline: {
        width: 100,
        height: 4,
        borderRadius: 2,
        marginTop: 8,
    },
    formGroup: {
        marginBottom: 24,
    },
    label: {
        marginBottom: 12,
        fontWeight: '600',
        fontSize: 14,
    },
    selectButton: {
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    selectButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    selectedCategory: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    categoryIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    paymentMode: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    dateDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    textInput: {
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
});