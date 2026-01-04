import React from 'react';
import { View, Modal, StyleSheet, TouchableOpacity, FlatList, Dimensions, TouchableWithoutFeedback } from 'react-native';
import { Typography } from '../Typography';
import { useTheme } from '../../context/ThemeContext';
import { Icon } from './Icon';

interface Option {
    label: string;
    value: any;
    icon?: string;
    color?: string;
}

interface SelectPickerProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (value: any) => void;
    title: string;
    options: Option[];
    selectedValue?: any;
}

const { height } = Dimensions.get('window');

export const SelectPicker = ({ visible, onClose, onSelect, title, options, selectedValue }: SelectPickerProps) => {
    const { theme } = useTheme();

    const renderItem = ({ item }: { item: Option }) => {
        const isSelected = selectedValue === item.value;
        return (
            <TouchableOpacity
                style={[
                    styles.optionItem,
                    {
                        backgroundColor: isSelected ? theme.primary + '10' : theme.card,
                        borderColor: isSelected ? theme.primary : theme.border
                    }
                ]}
                onPress={() => {
                    onSelect(item.value);
                    onClose();
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {item.icon && (
                        <View style={[styles.iconContainer, { backgroundColor: (item.color || theme.primary) + '20' }]}>
                            <Icon name={item.icon as any} size={20} color={item.color || theme.primary} />
                        </View>
                    )}
                    <Typography weight={isSelected ? "bold" : "normal"} color={theme.text}>
                        {item.label}
                    </Typography>
                </View>
                {isSelected && <Icon name="checkmark" size={20} color={theme.primary} />}
            </TouchableOpacity>
        );
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <View style={styles.header}>
                                <Typography weight="bold" size="l">{title}</Typography>
                                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                    <Icon name="close" size={20} color={theme.textSecondary} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={options}
                                renderItem={renderItem}
                                keyExtractor={(item) => String(item.value)}
                                contentContainerStyle={{ padding: 16 }}
                                showsVerticalScrollIndicator={false}
                            />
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
        justifyContent: 'flex-end',
    },
    container: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderWidth: 1,
        borderBottomWidth: 0,
        maxHeight: height * 0.7,
        minHeight: height * 0.3,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    closeButton: {
        padding: 4,
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    }
});
