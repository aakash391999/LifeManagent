import React from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, FlatList, TouchableWithoutFeedback } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Typography } from '../Typography';
import { Icon } from './Icon';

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
                        <View style={[styles.modalContent, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <View style={styles.header}>
                                <Typography weight="bold" size="l">{title}</Typography>
                                <TouchableOpacity onPress={onClose}>
                                    <Typography color={theme.primary} weight="bold">Done</Typography>
                                </TouchableOpacity>
                            </View>

                            <FlatList
                                data={options}
                                keyExtractor={(item) => item.value.toString()}
                                style={{ maxHeight: 300 }}
                                renderItem={({ item }) => {
                                    const isSelected = selectedValues.includes(item.value);
                                    return (
                                        <TouchableOpacity
                                            style={[styles.optionItem, { borderBottomColor: theme.border }]}
                                            onPress={() => toggleSelection(item.value)}
                                        >
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                {item.color && (
                                                    <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                                                )}
                                                <Typography
                                                    color={isSelected ? theme.primary : theme.text}
                                                    weight={isSelected ? "bold" : "normal"}
                                                >
                                                    {item.label}
                                                </Typography>
                                            </View>
                                            {isSelected && (
                                                <Icon name="checkmark" size={20} color={theme.primary} />
                                            )}
                                        </TouchableOpacity>
                                    );
                                }}
                            />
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
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24
    },
    modalContent: {
        width: '100%',
        borderRadius: 24,
        borderWidth: 1,
        padding: 24,
        paddingBottom: 16
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)'
    },
    colorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 12
    }
});
