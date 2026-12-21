import {SafeAreaView as NativeSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
import {useSemanticColors} from "@/constants/semantic-colors";
import {useNetworkStore} from "@/store/network.store";
import {Ionicons} from "@expo/vector-icons";
import {Image} from "expo-image";
import {
    Gesture,
    GestureDetector,
    GestureHandlerRootView,
} from "react-native-gesture-handler";
import React, {useEffect} from "react";
import {Modal, Pressable, StyleSheet, Text, View} from "react-native";

import Animated, {
    useAnimatedStyle,
    useSharedValue,
} from "react-native-reanimated";

const AnimatedImage = Animated.createAnimatedComponent(Image);

const MIN_SCALE = 1;
const MAX_SCALE = 4;

// أقصى مقدار لتحريك الصورة
const MAX_TRANSLATE = 150;

const getReceiptSource = (receipt: any) => {
    if (!receipt) return null;
    if (typeof receipt === "object" && receipt.uri) {
        return receipt;
    }
    if (typeof receipt === "string" && receipt.trim().length > 0) {
        if (receipt.startsWith("http://") || receipt.startsWith("https://")) {
            return { uri: receipt };
        }
        const baseUrl =
            process.env.EXPO_PUBLIC_STORAGE_URL ||
            process.env.EXPO_PUBLIC_API_URL ||
            "";
        const cleanBase = baseUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");
        const cleanPath = receipt.startsWith("/") ? receipt : `/${receipt}`;
        return { uri: `${cleanBase}${cleanPath}` };
    }
    return null;
};

const SafeAreaView = styled(NativeSafeAreaView);

const PaymentReceiptModal = ({
    isReceiptOpen,
    setIsReceiptOpen,
    appointment,
    inModal = false,
}: {
    isReceiptOpen: boolean;
    setIsReceiptOpen: (value: boolean) => void;
    appointment: any;
    inModal?: boolean;
}) => {
    const colors = useSemanticColors();
    const isOnline = useNetworkStore((state) => state.isOnline);

    // ==========================================
    // Zoom
    // ==========================================

    const scale = useSharedValue(1);
    const savedScale = useSharedValue(1);

    // ==========================================
    // Position
    // ==========================================

    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    const savedTranslateX = useSharedValue(0);
    const savedTranslateY = useSharedValue(0);

    // ==========================================
    // Reset image
    // ==========================================

    const resetImage = () => {
        scale.value = 1;
        savedScale.value = 1;

        translateX.value = 0;
        translateY.value = 0;

        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
    };

    // ==========================================
    // Reset when modal opens
    // ==========================================

    useEffect(() => {
        if (isReceiptOpen) {
            resetImage();
        }
    }, [isReceiptOpen]);

    // ==========================================
    // Pinch
    // ==========================================

    const pinchGesture = Gesture.Pinch()
        .onUpdate((event) => {
            const newScale = savedScale.value * event.scale;

            scale.value = Math.min(Math.max(newScale, MIN_SCALE), MAX_SCALE);

            // إذا رجعت الصورة للحجم الطبيعي
            if (scale.value === MIN_SCALE) {
                translateX.value = 0;
                translateY.value = 0;
            }
        })
        .onEnd(() => {
            savedScale.value = scale.value;

            if (scale.value <= MIN_SCALE) {
                scale.value = MIN_SCALE;
                savedScale.value = MIN_SCALE;

                translateX.value = 0;
                translateY.value = 0;

                savedTranslateX.value = 0;
                savedTranslateY.value = 0;
            }
        });

    // ==========================================
    // Pan
    // ==========================================

    const panGesture = Gesture.Pan()
        .onUpdate((event) => {
            // لا تسمح بالتحريك إذا لم تكن الصورة مكبرة
            if (scale.value <= MIN_SCALE) {
                return;
            }

            /*
             * كلما زاد التكبير
             * زادت المساحة المسموح بتحريك الصورة فيها.
             */
            const maxTranslate = MAX_TRANSLATE * (scale.value - MIN_SCALE);

            const nextX = savedTranslateX.value + event.translationX;

            const nextY = savedTranslateY.value + event.translationY;

            // الحد الأفقي
            translateX.value = Math.min(
                Math.max(nextX, -maxTranslate),
                maxTranslate,
            );

            // الحد الرأسي
            translateY.value = Math.min(
                Math.max(nextY, -maxTranslate),
                maxTranslate,
            );
        })
        .onEnd(() => {
            savedTranslateX.value = translateX.value;

            savedTranslateY.value = translateY.value;
        });

    // ==========================================
    // Pinch + Pan
    // ==========================================

    const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture);

    // ==========================================
    // Animated style
    // ==========================================

    const animatedImageStyle = useAnimatedStyle(() => {
        return {
            transform: [
                {
                    translateX: translateX.value,
                },
                {
                    translateY: translateY.value,
                },
                {
                    scale: scale.value,
                },
            ],
        };
    });

    // ==========================================
    // Close
    // ==========================================

    const handleClose = () => {
        resetImage();
        setIsReceiptOpen(false);
    };

    if (!isReceiptOpen) return null;

    const receiptSource = isOnline ? getReceiptSource(appointment?.payment_receipt) : null;

    const content = (
        <SafeAreaView
            style={inModal ? StyleSheet.absoluteFill : {flex: 1}}
            className="z-50 items-center justify-center bg-foreground/80 p-5">
            <View className="w-full max-w-lg shrink overflow-hidden rounded-3xl border border-border bg-card p-5">
                {/* Header */}

                <View className="flex-row-reverse items-center justify-between border-b border-border pb-3">
                    <Text className="font-sans-bold text-base text-foreground">
                        سند الدفع الإلكتروني
                    </Text>

                    <Pressable
                        onPress={handleClose}
                        className="size-8 items-center justify-center rounded-full bg-muted">
                        <Ionicons
                            name="close"
                            size={18}
                            color={colors.mutedForeground}
                        />
                    </Pressable>
                </View>

                {/* Receipt */}

                <View className="my-4 h-150 shrink w-full overflow-hidden rounded-2xl bg-muted">
                    {receiptSource ? (
                        <GestureDetector gesture={composedGesture}>
                            <AnimatedImage
                                source={receiptSource}
                                cachePolicy="none"
                                contentFit="contain"
                                transition={0}
                                recyclingKey={receiptSource.uri}
                                style={[
                                    {
                                        width: "100%",
                                        height: "100%",
                                    },
                                    animatedImageStyle,
                                ]}
                            />
                        </GestureDetector>
                    ) : (
                        <View className="size-full items-center justify-center p-4">
                            <Text className="text-center font-sans-medium text-xs text-muted-foreground">
                                تعذر تحميل صورة سند الدفع
                            </Text>
                        </View>
                    )}
                </View>

                {/* Close Button */}

                <Pressable
                    onPress={handleClose}
                    className="h-12 w-full items-center justify-center rounded-2xl bg-primary">
                    <Text className="font-sans-bold text-sm text-primary-foreground">
                        إغلاق
                    </Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );

    if (inModal) {
        return content;
    }

    return (
        <Modal
            visible={isReceiptOpen}
            transparent
            statusBarTranslucent
            navigationBarTranslucent
            animationType="fade"
            onRequestClose={handleClose}>
            <GestureHandlerRootView style={{flex: 1}}>
                {content}
            </GestureHandlerRootView>
        </Modal>
    );
};

export default PaymentReceiptModal;
