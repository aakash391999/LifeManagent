import React from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, FlatList, TouchableWithoutFeedback } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Typography } from '../Typography';
import { Icon } from './Icon';
import { GlassCard } from './GlassCard';

interface MultiSelectOption {
    label: string;
    value: string;
    color?: string;
}

interface MultiSelectPickerProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    options: MultiSelectOption[];
    selectedValues: string[];
    onSelect: (values: string[]) => void;
}

export const MultiSelectPicker = ({
    visible,
    onClose,
    title,
    options,
    selectedValues,
    onSelect
}: MultiSelectPickerProps) => {
    const { theme } = useTheme();

    const toggleSelection = (value: string) => {
        if (selectedValues.includes(value)) {
            onSelect(selectedValues.filter(v => v !== value));
        } else {
            onSelect([...selectedValues, value]);
        }
    };

    return (
        <Modal
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
            animationType="fade"
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.modalOverlay}>
                    <TouchableWithoutFeedback onPress={() => { }}>
                        <View style={styles.modalContent}>
                            <GlassCard intensity={40} style={styles.glassContainer}>
                                <View style={styles.header}>
                                    <Typography weight="bold" size="l">{title}</Typography>
                                    <TouchableOpacity onPress={onClose} style={styles.doneButton}>
                                        <Typography color={theme.primary} weight="bold">Done</Typography>
                                    </TouchableOpacity>
                                </View>

                                <FlatList
                                    data={options}
                                    keyExtractor={(item) => item.value.toString()}
                                    style={{ maxHeight: 350 }}
                                    showsVerticalScrollIndicator={false}
                                    renderItem={({ item, index }) => {
                                        const isSelected = selectedValues.includes(item.value);
                                        return (
                                            <TouchableOpacity
                                                style={[
                                                    styles.optionItem,
                                                    {
                                                        borderBottomColor: index === options.length - 1 ? 'transparent' : theme.border + '20',
                                                        backgroundColor: isSelected ? theme.primary + '10' : 'transparent',
                                                        borderRadius: 12,
                                                        paddingHorizontal: 12,
                                                        marginTop: 4
                                                    }
                                                ]}
                                                onPress={() => toggleSelection(item.value)}
                                            >
                                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                    {item.color && (
                                                        <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                                                    )}
                                                    <Typography
                                                        color={isSelected ? theme.primary : theme.text}
                                                        weight={isSelected ? "bold" : "600"}
                                                    >
                                                        {item.label}
                                                    </Typography>
                                                </View>
                                                <View style={[
                                                    styles.checkbox,
                                                    { borderColor: isSelected ? theme.primary : theme.textSecondary + '40' },
                                                    isSelected && { backgroundColor: theme.primary }
                                                ]}>
                                                    {isSelected && <Icon name="checkmark" size={14} color="#FFFFFF" />}
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    }}
                                />
                            </GlassCard>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
    },
    glassContainer: {
        padding: 0, // Let child handle padding
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    doneButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        marginHorizontal: 8,
    },
    colorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 12
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
