import { components, spacing } from "@/constants/theme";
import {useSemanticColors} from "@/constants/semantic-colors";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Keyboard,
    LayoutChangeEvent,
    Platform,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Constants ───────────────────────────────────────────────────────────────
const tabBar = components.tabBar;
const ACTIVE_SIZE = 65;

// ─── Types ───────────────────────────────────────────────────────────────────
export interface AnimatedTabItem {
    /** Unique key for this tab (matches route name) */
    name: string;
    /** Label displayed under the icon */
    title: string;
    /**
     * Render the icon. Receives `isActive` and the resolved `color`
     * so each consumer can use SVG icons, Ionicons, etc.
     */
    renderIcon: (isActive: boolean, color: string) => React.ReactNode;
    /** Optional badge count shown as an amber pill */
    badge?: number;
}

export interface AnimatedTabBarProps {
    tabs: AnimatedTabItem[];
    /** Index of the currently active tab */
    currentIndex: number;
    /** Called when the user presses a tab */
    onTabPress: (index: number, name: string) => void;
    reverse?: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────
const AnimatedTabBar: React.FC<AnimatedTabBarProps> = ({
    tabs,
    currentIndex,
    onTabPress,
    reverse = false,
}) => {
    const colors = useSemanticColors();
    const insets = useSafeAreaInsets();
    const [keyboardOpen, setKeyboardOpen] = React.useState(false);
    useEffect(() => {
        if (Platform.OS !== "android") return;
        setKeyboardOpen(Keyboard.isVisible());
        const show = Keyboard.addListener("keyboardDidShow", () => setKeyboardOpen(true));
        const hide = Keyboard.addListener("keyboardDidHide", () => setKeyboardOpen(false));
        return () => {
            show.remove();
            hide.remove();
        };
    }, []);

    const [barWidth, setBarWidth] = React.useState(0);
    const animatedX = useRef(new Animated.Value(0)).current;

    const tabWidth = barWidth > 0 ? barWidth / tabs.length : 0;

    // Animate the circle to the active tab
    useEffect(() => {
        if (tabWidth === 0) return;

        const targetX =
            (reverse ? tabs.length - 1 - currentIndex : currentIndex) * tabWidth + tabWidth / 2 - ACTIVE_SIZE / 1.9;

        Animated.spring(animatedX, {
            toValue: targetX,
            useNativeDriver: true,
            damping: 18,
            stiffness: 180,
            mass: 0.7,
        }).start();
    }, [animatedX, currentIndex, reverse, tabWidth, tabs.length]);

    const handleLayout = (e: LayoutChangeEvent) => {
        setBarWidth(e.nativeEvent.layout.width);
    };

    if (keyboardOpen) return null;

    // React Navigation lays out this entire row below the scene. Only the bar
    // owns the bottom inset, including in the doctor and reception navigators.
    const bottom = Math.max(
        tabBar.horizontalInset,
        insets.bottom + (Platform.OS === "android" ? spacing[2] : 0),
    );
    const bar = (
        <View
            onLayout={handleLayout}
            className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl"
            style={{
                marginHorizontal: tabBar.horizontalInset,
                height: tabBar.height,
                borderRadius: tabBar.radius,
            }}>
            {/* Animated circle */}
            {barWidth > 0 && (
                <Animated.View
                    pointerEvents="none"
                    className="absolute rounded-full bg-primary"
                    style={{
                        width: ACTIVE_SIZE,
                        height: ACTIVE_SIZE,
                        top: tabBar.height / 2 - ACTIVE_SIZE / 1.95,
                        transform: [{ translateX: animatedX }],
                    }}
                />
            )}

            {/* Tab items */}
            <View className={`flex-1 ${reverse ? "flex-row-reverse" : "flex-row"}`}>
                {tabs.map((tab, index) => {
                    const isActive = index === currentIndex;

                    const iconColor = isActive
                        ? colors.primaryForeground
                        : colors.mutedForeground;

                    const textStyle = isActive
                        ? "text-primary-foreground font-sans-bold"
                        : "text-muted-foreground font-sans-medium";

                    return (
                        <TouchableOpacity
                            key={tab.name}
                            activeOpacity={0.8}
                            onPress={() => onTabPress(index, tab.name)}
                            className="flex-1 items-center justify-center">
                            <View className="size-[68px] items-center justify-center">
                                {/* Icon + optional badge */}
                                <View className="relative">
                                    {tab.renderIcon(isActive, iconColor)}

                                    {tab.badge !== undefined &&
                                        tab.badge > 0 && (
                                            <View className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-warning items-center justify-center">
                                                <Text className="font-sans-bold text-[9px] text-primary-foreground">
                                                    {tab.badge > 99
                                                        ? "99+"
                                                        : tab.badge}
                                                </Text>
                                            </View>
                                        )}
                                </View>

                                <Text
                                    className={`mt-[3px] text-[10px] ${textStyle}`}
                                    style={{ textAlign: "center" }}>
                                    {tab.title}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );

    return (
        <View className="bg-background" style={{ paddingTop: spacing[2], paddingBottom: bottom }}>
            {bar}
        </View>
    );
};

export default AnimatedTabBar;
