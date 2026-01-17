import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    Dimensions,
    Animated,
    Modal,
    Image,
    ScrollView,
    ActivityIndicator
} from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { getDocuments, importDocument, DocumentFile, deleteDocument } from '../../services/storageService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

export const DocumentListScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { setIgnoreBackground } = useAuth();
    const [docs, setDocs] = useState<DocumentFile[]>([]);
    const [isImporting, setIsImporting] = useState(false);
    const [scrollY] = useState(new Animated.Value(0));
    const [selectedDoc, setSelectedDoc] = useState<string | null>(null);

    // Viewer State
    const [viewDoc, setViewDoc] = useState<DocumentFile | null>(null);
    const [viewContent, setViewContent] = useState<string | null>(null);
    const [isLoadingContent, setIsLoadingContent] = useState(false);

    const loadData = async () => {
        const data = await getDocuments();
        setDocs(data);
    };

    useFocusEffect(React.useCallback(() => { loadData(); }, []));

    const handleImport = async () => {
        try {
            setIsImporting(true);
            setIgnoreBackground(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

            const res = await importDocument();
            if (res) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                loadData();
                Alert.alert(
                    t('documents.importSuccess.title'),
                    t('documents.importSuccess.message'),
                    [{ text: t('common.ok'), onPress: () => Haptics.selectionAsync() }]
                );
            }
        } catch (e) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(
                t('documents.importError.title'),
                t('documents.importError.message')
            );
        } finally {
            setIsImporting(false);
            // Delay enabling lock check to avoid race conditions
            setTimeout(() => setIgnoreBackground(false), 1000);
        }
    };

    const handleOpen = async (doc: DocumentFile) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        // Check if viewable in-app
        if (doc.type.includes('image') || doc.type.includes('text')) {
            setViewDoc(doc);
            if (doc.type.includes('text')) {
                setIsLoadingContent(true);
                try {
                    const content = await FileSystem.readAsStringAsync(doc.uri);
                    setViewContent(content);
                } catch (e) {
                    setViewContent('Error reading text file.');
                } finally {
                    setIsLoadingContent(false);
                }
            }
            return;
        }

        // Default to sharing/external open
        try {
            setSelectedDoc(doc.id.toString());
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(doc.uri);
            } else {
                Alert.alert(
                    t('documents.shareError.title'),
                    t('documents.shareError.message')
                );
            }
        } catch (error) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(
                t('documents.openError.title'),
                t('documents.openError.message')
            );
        } finally {
            setSelectedDoc(null);
        }
    };

    const handleDelete = async (doc: DocumentFile) => {
        Alert.alert(
            t('documents.deleteTitle') || 'Delete Document',
            t('documents.deleteConfirm') || 'Are you sure you want to delete this document?',
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteDocument(doc.id, doc.uri);
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            loadData();
                        } catch (error) {
                            console.error('Failed to delete document:', error);
                            Alert.alert(t('common.error'), t('documents.deleteError') || 'Failed to delete document');
                        }
                    }
                }
            ]
        );
    };

    const getFileIcon = (type: string) => {
        if (type.includes('pdf')) return 'file-pdf-box';
        if (type.includes('image')) return 'file-image-outline';
        if (type.includes('word') || type.includes('document')) return 'file-word-outline';
        if (type.includes('excel') || type.includes('spreadsheet')) return 'file-excel-outline';
        if (type.includes('powerpoint') || type.includes('presentation')) return 'file-powerpoint-outline';
        if (type.includes('text')) return 'file-document-outline';
        return 'file-outline';
    };

    const getFileColor = (type: string) => {
        if (type.includes('pdf')) return '#FF4444';
        if (type.includes('image')) return '#10B981';
        if (type.includes('word') || type.includes('document')) return '#3B82F6';
        if (type.includes('excel') || type.includes('spreadsheet')) return '#059669';
        if (type.includes('powerpoint') || type.includes('presentation')) return '#F59E0B';
        if (type.includes('text')) return '#7B1FA2';
        return theme.primary;
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const formatDate = (dateValue: string | Date) => {
        const date = new Date(dateValue);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return t('documents.today');
        if (diffDays === 1) return t('documents.yesterday');
        if (diffDays < 7) return `${diffDays} ${t('documents.daysAgo')}`;
        return date.toLocaleDateString();
    };

    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.95],
        extrapolate: 'clamp'
    });

    const totalSize = docs.reduce((sum, doc) => sum + doc.size, 0);
    const fileCount = docs.length;

    const ViewerModal = () => (
        <Modal
            visible={!!viewDoc}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setViewDoc(null)}
        >
            <View style={[styles.viewerContainer, { backgroundColor: theme.background }]}>
                <View style={[styles.viewerHeader, { borderBottomColor: theme.border }]}>
                    <Typography weight="bold" size="l" numberOfLines={1} style={{ flex: 1, marginRight: 16 }}>
                        {viewDoc?.name}
                    </Typography>
                    <TouchableOpacity
                        onPress={() => setViewDoc(null)}
                        style={[styles.closeButton, { backgroundColor: theme.card }]}
                    >
                        <Icon name="close" size={24} color={theme.text} />
                    </TouchableOpacity>
                </View>

                <View style={styles.viewerContent}>
                    {viewDoc?.type.includes('image') && (
                        <Image
                            source={{ uri: viewDoc.uri }}
                            style={{ width: '100%', height: '100%', resizeMode: 'contain' }}
                        />
                    )}
                    {viewDoc?.type.includes('text') && (
                        <ScrollView contentContainerStyle={{ padding: 20 }}>
                            {isLoadingContent ? (
                                <ActivityIndicator color={theme.primary} />
                            ) : (
                                <Typography>{viewContent}</Typography>
                            )}
                        </ScrollView>
                    )}
                </View>

                <View style={[styles.viewerFooter, { borderTopColor: theme.border }]}>
                    <TouchableOpacity
                        style={[styles.viewerAction, { backgroundColor: theme.primary }]}
                        onPress={async () => {
                            if (viewDoc) {
                                await Sharing.shareAsync(viewDoc.uri);
                            }
                        }}
                    >
                        <Icon name="share-variant" size={20} color="#FFF" />
                        <Typography color="#FFF" weight="bold" style={{ marginLeft: 8 }}>{t('common.share')}</Typography>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );

    return (
        <ScreenWrapper>
            {/* Animated Header */}
            <Animated.View style={[styles.headerContainer, { backgroundColor: theme.background, opacity: headerOpacity }]}>
                <BlurView intensity={80} tint="light" style={styles.blurHeader}>
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.selectionAsync();
                                navigation.goBack();
                            }}
                            style={[styles.iconButton, { backgroundColor: theme.card }]}
                        >
                            <Icon name="arrow-left" size={24} color={theme.primary} />
                        </TouchableOpacity>
                        <Typography weight="bold" size="xl" style={styles.headerTitle}>
                            {t('documents.title')}
                        </Typography>
                        <TouchableOpacity
                            onPress={handleImport}
                            disabled={isImporting}
                            style={[
                                styles.iconButton,
                                styles.addButton,
                                {
                                    backgroundColor: theme.primary,
                                    opacity: isImporting ? 0.7 : 1
                                }
                            ]}
                        >
                            {isImporting ? (
                                <Icon name="loading" size={24} color="#FFFFFF" />
                            ) : (
                                <Icon name="plus" size={24} color="#FFFFFF" />
                            )}
                        </TouchableOpacity>
                    </View>
                </BlurView>
            </Animated.View>

            {/* Storage Overview */}
            <LinearGradient
                colors={[theme.primary + '20', 'transparent']}
                style={styles.storageSection}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={styles.storageContent}>
                    <View style={styles.storageHeader}>
                        <Icon name="harddisk" size={28} color={theme.primary} />
                        <Typography weight="bold" size="l" style={styles.storageTitle}>
                            {t('documents.storage')}
                        </Typography>
                    </View>

                    <View style={styles.storageStats}>
                        <View style={styles.statCard}>
                            <LinearGradient
                                colors={[theme.primary, theme.primary + 'AA']}
                                style={styles.statIcon}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Icon name="file-multiple" size={20} color="#FFFFFF" />
                            </LinearGradient>
                            <View>
                                <Typography weight="bold" size="xl">
                                    {fileCount}
                                </Typography>
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('documents.files')}
                                </Typography>
                            </View>
                        </View>

                        <View style={styles.statCard}>
                            <LinearGradient
                                colors={[theme.success, theme.success + 'AA']}
                                style={styles.statIcon}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Icon name="database" size={20} color="#FFFFFF" />
                            </LinearGradient>
                            <View>
                                <Typography weight="bold" size="xl">
                                    {formatFileSize(totalSize)}
                                </Typography>
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('documents.totalSize')}
                                </Typography>
                            </View>
                        </View>
                    </View>
                </View>
            </LinearGradient>

            {/* Documents List */}
            <Animated.FlatList
                data={docs}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <LinearGradient
                            colors={[theme.primary + '10', theme.primary + '05']}
                            style={styles.emptyIllustration}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="folder-open-outline" size={80} color={theme.primary + '60'} />
                        </LinearGradient>
                        <Typography size="l" weight="bold" style={styles.emptyTitle}>
                            {t('documents.emptyTitle')}
                        </Typography>
                        <Typography style={styles.emptyText} color={theme.textSecondary}>
                            {t('documents.empty')}
                        </Typography>
                        <TouchableOpacity
                            style={[styles.emptyButton, { backgroundColor: theme.primary }]}
                            onPress={handleImport}
                            disabled={isImporting}
                        >
                            <Icon name="upload" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Typography weight="bold" color="#FFFFFF">
                                {t('documents.importFirst')}
                            </Typography>
                        </TouchableOpacity>
                    </View>
                }
                renderItem={({ item, index }) => {
                    const fileColor = getFileColor(item.type || '');
                    const isSelected = selectedDoc === item.id.toString();

                    return (
                        <TouchableOpacity
                            style={[
                                styles.documentCard,
                                {
                                    transform: [{ translateX: index % 2 === 0 ? 0 : 8 }],
                                    shadowColor: fileColor,
                                },
                                isSelected && styles.selectedCard
                            ]}
                            activeOpacity={0.8}
                            onPress={() => handleOpen(item)}
                            onLongPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                            }}
                        >
                            <LinearGradient
                                colors={[theme.card, theme.card + 'DD']}
                                style={styles.documentContent}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <View style={styles.documentHeader}>
                                    <LinearGradient
                                        colors={[fileColor, fileColor + 'AA']}
                                        style={styles.fileIcon}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <Icon name={getFileIcon(item.type || '')} size={28} color="#FFFFFF" />
                                    </LinearGradient>

                                    <View style={styles.documentInfo}>
                                        <Typography
                                            weight="bold"
                                            size="l"
                                            numberOfLines={1}
                                            style={styles.fileName}
                                        >
                                            {item.name}
                                        </Typography>
                                        <View style={styles.fileMeta}>
                                            <View style={styles.metaItem}>
                                                <Icon name="file-outline" size={14} color={theme.textSecondary} />
                                                <Typography size="xs" color={theme.textSecondary} style={styles.metaText}>
                                                    {item.type?.split('/')[1]?.toUpperCase() || 'FILE'}
                                                </Typography>
                                            </View>
                                            <View style={styles.metaItem}>
                                                <Icon name="weight" size={14} color={theme.textSecondary} />
                                                <Typography size="xs" color={theme.textSecondary} style={styles.metaText}>
                                                    {formatFileSize(item.size)}
                                                </Typography>
                                            </View>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.documentFooter}>
                                    <View style={styles.dateContainer}>
                                        <Icon name="calendar" size={16} color={theme.textSecondary} />
                                        <Typography size="s" color={theme.textSecondary} style={styles.dateText}>
                                            {formatDate(item.created_at)}
                                        </Typography>
                                    </View>

                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: theme.error + '10' }]}
                                        onPress={() => handleDelete(item)}
                                    >
                                        <Icon name="trash-can-outline" size={20} color={theme.error} />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: theme.primary + '20' }]}
                                        onPress={() => handleOpen(item)}
                                    >
                                        <Icon name={item.type.includes('image') || item.type.includes('text') ? "eye" : "share-variant"} size={20} color={theme.primary} />
                                    </TouchableOpacity>
                                </View>

                                {isSelected && (
                                    <View style={[styles.selectedOverlay, { backgroundColor: theme.primary + '10' }]} />
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    );
                }}
            />

            {/* Floating Import Button */}
            {docs.length > 0 && (
                <TouchableOpacity
                    style={[styles.floatingButton, { backgroundColor: theme.primary }]}
                    onPress={handleImport}
                    disabled={isImporting}
                >
                    <LinearGradient
                        colors={[theme.primary, theme.primary + 'AA']}
                        style={styles.floatingButtonInner}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Icon name="upload" size={24} color="#FFFFFF" />
                        <Typography weight="bold" color="#FFFFFF" style={styles.floatingButtonText}>
                            {t('documents.import')}
                        </Typography>
                    </LinearGradient>
                </TouchableOpacity>
            )}

            <ViewerModal />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    // Header Styles
    headerContainer: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        paddingTop: 50,
    },
    blurHeader: {
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    addButton: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },

    // Storage Section
    storageSection: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 25,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    storageContent: {
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: 25,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    storageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    storageTitle: {
        marginLeft: 12,
    },
    storageStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statCard: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        padding: 15,
        borderRadius: 15,
        backgroundColor: 'rgba(255,255,255,0.8)',
        marginHorizontal: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    statIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },

    // List Container
    listContainer: {
        padding: 20,
        paddingTop: 15,
        paddingBottom: 100,
    },

    // Document Card
    documentCard: {
        marginBottom: 16,
        borderRadius: 25,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
        overflow: 'hidden',
    },
    selectedCard: {
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 12,
    },
    documentContent: {
        padding: 20,
        borderRadius: 25,
        overflow: 'hidden',
    },
    documentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    fileIcon: {
        width: 60,
        height: 60,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    documentInfo: {
        flex: 1,
    },
    fileName: {
        marginBottom: 8,
    },
    fileMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 15,
    },
    metaText: {
        marginLeft: 6,
    },
    documentFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateText: {
        marginLeft: 8,
    },
    actionButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectedOverlay: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 25,
    },

    // Empty State
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyIllustration: {
        width: 150,
        height: 150,
        borderRadius: 75,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    emptyTitle: {
        marginBottom: 12,
    },
    emptyText: {
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 22,
        paddingHorizontal: 40,
    },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },

    // Floating Button
    floatingButton: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        borderRadius: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
        overflow: 'hidden',
    },
    floatingButtonInner: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 25,
        paddingVertical: 15,
    },
    floatingButtonText: {
        marginLeft: 8,
    },

    // Viewer
    viewerContainer: { flex: 1 },
    viewerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
    },
    closeButton: {
        width: 36, height: 36,
        borderRadius: 18,
        justifyContent: 'center', alignItems: 'center',
    },
    viewerContent: { flex: 1, justifyContent: 'center' },
    viewerFooter: {
        padding: 20,
        borderTopWidth: 1,
        alignItems: 'center',
    },
    viewerAction: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    }
});