import React, { useState, useEffect } from 'react';
import { View, Modal, StyleSheet, TouchableOpacity, ScrollView, TouchableWithoutFeedback } from 'react-native';
import { Typography } from '../Typography';
import { useTheme } from '../../context/ThemeContext';
import { Icon } from './Icon';

interface DatePickerProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (date: string) => void;
    initialDate?: string; // YYYY-MM-DD
    title?: string;
}

export const DatePickerModal = ({ visible, onClose, onSelect, initialDate, title = "Select Date" }: DatePickerProps) => {
    const { theme } = useTheme();
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        if (initialDate) {
            setCurrentDate(new Date(initialDate));
        } else {
            setCurrentDate(new Date());
        }
    }, [initialDate, visible]);

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month, 1).getDay();
    };

    const changeMonth = (increment: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + increment);
        setCurrentDate(newDate);
    };

    const handleDayPress = (day: number) => {
        const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        // Format YYYY-MM-DD manually to avoid timezone issues
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const d = String(selectedDate.getDate()).padStart(2, '0');
        onSelect(`${year}-${month}-${d}`);
        onClose();
    };

    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth(currentDate);
        const firstDay = getFirstDayOfMonth(currentDate);
        const days = [];

        // Empty slots for days before start of month
        for (let i = 0; i < firstDay; i++) {
            days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
        }

        const today = new Date();
        const isCurrentMonth = today.getMonth() === currentDate.getMonth() && today.getFullYear() === currentDate.getFullYear();

        let selectedDay = -1;
        if (initialDate) {
            const initD = new Date(initialDate);
            if (initD.getMonth() === currentDate.getMonth() && initD.getFullYear() === currentDate.getFullYear()) {
                selectedDay = initD.getDate();
            }
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const isToday = isCurrentMonth && i === today.getDate();
            const isSelected = i === selectedDay;

            days.push(
                <TouchableOpacity
                    key={i}
                    style={[
                        styles.dayCell,
                        isSelected && { backgroundColor: theme.primary, borderRadius: 20 },
                        !isSelected && isToday && { borderWidth: 1, borderColor: theme.primary, borderRadius: 20 }
                    ]}
                    onPress={() => handleDayPress(i)}
                >
                    <Typography
                        color={isSelected ? '#FFF' : theme.text}
                        weight={isSelected || isToday ? "bold" : "normal"}
                    >
                        {i}
                    </Typography>
                </TouchableOpacity>
            );
        }

        return days;
    };

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <View style={styles.header}>
                                <Typography weight="bold" size="l">{title}</Typography>
                                <View style={{ flexDirection: 'row', gap: 16 }}>
                                    <TouchableOpacity onPress={() => changeMonth(-1)}>
                                        <Icon name="chevron-back" size={24} color={theme.text} />
                                    </TouchableOpacity>
                                    <Typography weight="600" size="m">
                                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                    </Typography>
                                    <TouchableOpacity onPress={() => changeMonth(1)}>
                                        <Icon name="chevron-forward" size={24} color={theme.text} />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.weekRow}>
                                {weekDays.map(d => (
                                    <View key={d} style={styles.dayCell}>
                                        <Typography size="s" color={theme.textSecondary} weight="bold">{d}</Typography>
                                    </View>
                                ))}
                            </View>

                            <View style={styles.calendarGrid}>
                                {renderCalendar()}
                            </View>

                            <TouchableOpacity style={[styles.cancelBtn, { borderColor: theme.border }]} onPress={onClose}>
                                <Typography color={theme.text}>Cancel</Typography>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    container: {
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        // elevation: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    weekRow: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dayCell: {
        width: '14.28%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    cancelBtn: {
        marginTop: 16,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 12,
    }
});
