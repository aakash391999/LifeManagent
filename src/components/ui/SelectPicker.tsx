import React from 'react';
import { View, Modal, StyleSheet, TouchableOpacity, FlatList, Dimensions, TouchableWithoutFeedback, Platform } from 'react-native';
import { Typography } from '../Typography';
import { useTheme } from '../../context/ThemeContext';
import { Icon } from './Icon';
import { BlurView } from 'expo-blur';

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
    const { theme, isDark, themeMode } = useTheme();

    const getTint = () => {
        if (themeMode === 'light' || themeMode === 'rose') return 'light';
        if (themeMode === 'midnight' || themeMode === 'cyberpunk' || themeMode === 'dark') return 'dark';
        return 'default';
    };

    const renderItem = ({ item }: { item: Option }) => {
        const isSelected = selectedValue === item.value;
        return (
            <TouchableOpacity
                style={[
                    styles.optionItem,
                    {
                        backgroundColor: isSelected ? theme.primary + '15' : 'rgba(255,255,255,0.05)',
                        borderColor: isSelected ? theme.primary : theme.border + '30'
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
                    <Typography weight={isSelected ? "bold" : "600"} color={theme.text}>
                        {item.label}
                    </Typography>
                </View>
                {isSelected && (
                    <View style={[styles.selectedIndicator, { backgroundColor: theme.primary }]}>
                        <Icon name="checkmark" size={14} color="#FFFFFF" />
                    </View>
                )}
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
                        <View style={[styles.container, { borderColor: theme.border + '40' }]}>
                            <BlurView
                                intensity={Platform.OS === 'ios' ? 90 : 60}
                                tint={getTint()}
                                style={styles.blurContainer}
                            >
                                <View style={styles.header}>
                                    <Typography weight="bold" size="l">{title}</Typography>
                                    <TouchableOpacity onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.border + '20' }]}>
                                        <Icon name="close" size={18} color={theme.textSecondary} />
                                    </TouchableOpacity>
                                </View>
                                <FlatList
                                    data={options}
                                    renderItem={renderItem}
                                    keyExtractor={(item) => String(item.value)}
                                    contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                                    showsVerticalScrollIndicator={false}
                                />
                            </BlurView>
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
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
    },
    container: {
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        borderWidth: 1,
        borderBottomWidth: 0,
        maxHeight: height * 0.7,
        minHeight: height * 0.4,
        overflow: 'hidden',
        backgroundColor: 'transparent',
    },
    blurContainer: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    closeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    selectedIndicator: {
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
