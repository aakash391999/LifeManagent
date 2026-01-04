import React, { useRef, useState } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    Dimensions,
    Animated,
    StatusBar,
    TouchableOpacity
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { Icon } from '../../components/ui/Icon';
import { useTranslation } from 'react-i18next';

const { width, height } = Dimensions.get('window');

interface Slide {
    id: string;
    title: string;
    description: string;
    icon: string;
    color: string;
    gradient: readonly [string, string, ...string[]];
}

export const OnboardingScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollX = useRef(new Animated.Value(0)).current;
    const flatListRef = useRef<FlatList>(null);

    const SLIDES: Slide[] = [
        {
            id: '1',
            title: t('auth.onboarding.slide1Title'),
            description: t('auth.onboarding.slide1Desc'),
            icon: 'cloud-offline',
            color: '#4CAF50',
            gradient: ['#4CAF50', '#43A047']
        },
        {
            id: '2',
            title: t('auth.onboarding.slide2Title'),
            description: t('auth.onboarding.slide2Desc'),
            icon: 'apps',
            color: '#2196F3',
            gradient: ['#2196F3', '#1976D2']
        },
        {
            id: '3',
            title: t('auth.onboarding.slide3Title'),
            description: t('auth.onboarding.slide3Desc'),
            icon: 'shield-checkmark',
            color: '#FF9800',
            gradient: ['#FF9800', '#F57C00']
        },
    ];

    const viewableItemsChanged = useRef(({ viewableItems }: any) => {
        if (viewableItems[0]) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            flatListRef.current?.scrollToIndex({
                index: currentIndex + 1,
                animated: true
            });
        } else {
            navigation.navigate('ProfileSetup');
        }
    };

    const handleSkip = () => {
        navigation.navigate('ProfileSetup');
    };

    const renderItem = ({ item, index }: { item: any; index: number }) => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

        const translateY = scrollX.interpolate({
            inputRange,
            outputRange: [100, 0, 100],
            extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0, 1, 0],
            extrapolate: 'clamp',
        });

        const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.8, 1, 0.8],
            extrapolate: 'clamp',
        });

        return (
            <View style={[styles.slide, { width }]}>
                <Animated.View
                    style={[
                        styles.iconContainer,
                        {
                            opacity,
                            transform: [{ translateY }, { scale }]
                        }
                    ]}
                >
                    <LinearGradient
                        colors={item.gradient}
                        style={styles.iconGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Icon
                            name={item.icon as any}
                            size={64}
                            color="#FFFFFF"
                        />
                    </LinearGradient>

                    {/* Floating decoration circles */}
                    <Animated.View
                        style={[
                            styles.floatingCircle,
                            styles.circle1,
                            {
                                backgroundColor: item.gradient[0],
                                opacity: scrollX.interpolate({
                                    inputRange,
                                    outputRange: [0, 0.2, 0],
                                    extrapolate: 'clamp',
                                })
                            }
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.floatingCircle,
                            styles.circle2,
                            {
                                backgroundColor: item.gradient[1],
                                opacity: scrollX.interpolate({
                                    inputRange,
                                    outputRange: [0, 0.15, 0],
                                    extrapolate: 'clamp',
                                })
                            }
                        ]}
                    />
                </Animated.View>

                <Animated.View
                    style={[
                        styles.textContainer,
                        {
                            opacity,
                            transform: [{ translateY: Animated.multiply(translateY, 0.3) }]
                        }
                    ]}
                >
                    <Typography
                        size="xxxl"
                        weight="bold"
                        centered
                        style={[styles.title, { color: theme.text }]}
                    >
                        {item.title}
                    </Typography>

                    <View style={[styles.divider, { backgroundColor: item.gradient[0] }]} />

                    <Typography
                        size="l"
                        centered
                        style={[styles.description, { color: theme.textSecondary }]}
                    >
                        {item.description}
                    </Typography>
                </Animated.View>
            </View>
        );
    };

    return (
        <ScreenWrapper>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

            <View style={styles.container}>
                {/* Background gradient overlay */}
                <LinearGradient
                    colors={['rgba(249, 250, 251, 0)', 'rgba(249, 250, 251, 1)']}
                    style={styles.backgroundOverlay}
                    locations={[0, 0.7]}
                />

                {/* Skip button */}
                <TouchableOpacity
                    style={[styles.skipButton, { backgroundColor: theme.card }]}
                    onPress={handleSkip}
                    activeOpacity={0.7}
                >
                    <Typography
                        size="m"
                        weight="600"
                        color={theme.textSecondary}
                    >
                        {t('auth.onboarding.skip')}
                    </Typography>
                </TouchableOpacity>

                {/* Slides */}
                <View style={styles.slidesContainer}>
                    <Animated.FlatList
                        ref={flatListRef}
                        data={SLIDES}
                        renderItem={renderItem}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        bounces={false}
                        keyExtractor={(item) => item.id}
                        onScroll={Animated.event(
                            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                            { useNativeDriver: false }
                        )}
                        onViewableItemsChanged={viewableItemsChanged}
                        viewabilityConfig={viewConfig}
                        scrollEventThrottle={16}
                    />
                </View>

                {/* Enhanced Paginator */}
                <View style={styles.paginatorContainer}>
                    {SLIDES.map((_, i) => {
                        const inputRange = [(i - 1) * width, i * width, (i + 1) * width];

                        const dotWidth = scrollX.interpolate({
                            inputRange,
                            outputRange: [8, 24, 8],
                            extrapolate: 'clamp',
                        });

                        const dotOpacity = scrollX.interpolate({
                            inputRange,
                            outputRange: [0.3, 1, 0.3],
                            extrapolate: 'clamp',
                        });

                        return (
                            <Animated.View
                                key={i.toString()}
                                style={[
                                    styles.paginatorDot,
                                    {
                                        width: dotWidth,
                                        opacity: dotOpacity,
                                        backgroundColor: SLIDES[i].gradient[0]
                                    }
                                ]}
                            />
                        );
                    })}
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    {/* Progress indicator */}
                    <View style={styles.progressContainer}>
                        <Typography
                            size="s"
                            color={theme.textSecondary}
                            weight="600"
                            style={styles.progressText}
                        >
                            {currentIndex + 1} of {SLIDES.length}
                        </Typography>
                        <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
                            <Animated.View
                                style={[
                                    styles.progressFill,
                                    {
                                        width: Animated.divide(
                                            scrollX,
                                            width * (SLIDES.length - 1)
                                        ).interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ['0%', '100%'],
                                            extrapolate: 'clamp',
                                        }),
                                        backgroundColor: SLIDES[currentIndex].gradient[0]
                                    }
                                ]}
                            />
                        </View>
                    </View>

                    {/* Action buttons */}
                    <View style={styles.buttonsContainer}>
                        {currentIndex < SLIDES.length - 1 && (
                            <TouchableOpacity
                                onPress={handleSkip}
                                activeOpacity={0.6}
                            >
                                <Typography
                                    size="m"
                                    weight="600"
                                    color={theme.textSecondary}
                                >
                                    {t('auth.onboarding.skip')}
                                </Typography>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            style={styles.nextButton}
                            onPress={handleNext}
                            activeOpacity={0.9}
                        >
                            <LinearGradient
                                colors={SLIDES[currentIndex].gradient}
                                style={styles.nextButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Typography
                                    size="l"
                                    weight="600"
                                    color="#FFFFFF"
                                    style={styles.nextButtonText}
                                >
                                    {currentIndex === SLIDES.length - 1 ? t('auth.getStarted') : t('auth.onboarding.next')}
                                </Typography>
                                <Icon
                                    name={currentIndex === SLIDES.length - 1 ? "lock-closed" : "arrow-forward"}
                                    color="#FFFFFF"
                                    size={22}
                                />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    backgroundOverlay: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '40%',
    },
    skipButton: {
        position: 'absolute',
        top: 60,
        right: 24,
        zIndex: 10,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    slidesContainer: {
        flex: 1,
        justifyContent: 'center',
        paddingTop: 100,
    },
    slide: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    iconContainer: {
        marginBottom: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconGradient: {
        width: 140,
        height: 140,
        borderRadius: 70,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 10,
        zIndex: 2,
    },
    floatingCircle: {
        position: 'absolute',
        borderRadius: 100,
    },
    circle1: {
        width: 160,
        height: 160,
        top: -10,
        left: -10,
        zIndex: 1,
    },
    circle2: {
        width: 120,
        height: 120,
        bottom: -5,
        right: -5,
        zIndex: 1,
    },
    textContainer: {
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    title: {
        marginBottom: 16,
        lineHeight: 42,
    },
    divider: {
        width: 60,
        height: 4,
        borderRadius: 2,
        marginBottom: 28,
        opacity: 0.8,
    },
    description: {
        lineHeight: 28,
        paddingHorizontal: 16,
    },
    paginatorContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        height: 40,
        marginBottom: 20,
    },
    paginatorDot: {
        height: 8,
        borderRadius: 4,
        marginHorizontal: 4,
    },
    footer: {
        paddingHorizontal: 24,
        paddingBottom: 40,
        paddingTop: 20,
        backgroundColor: 'transparent',
    },
    progressContainer: {
        marginBottom: 32,
    },
    progressText: {
        marginBottom: 8,
        textAlign: 'center',
        opacity: 0.8,
    },
    progressBar: {
        width: '100%',
        height: 4,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 2,
    },
    buttonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    nextButton: {
        flex: 1,
        height: 56,
        borderRadius: 28,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 8,
        marginLeft: 16,
    },
    nextButtonGradient: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    nextButtonText: {
        marginRight: 12,
    },
});