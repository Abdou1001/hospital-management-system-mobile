import { icons } from "@/constants/icons";
import { useAuth } from "@/hooks/auth/useAuth";
import { useThemeStore } from "@/store/theme.store";
import { useNotifications } from "@/hooks/notifications/useNotifications";
import { useSemanticColors } from "@/constants/semantic-colors";
import { useRouter } from "expo-router";
import {useSplashTransition} from "@/components/splash/AnimatedSplash";
import React, {useCallback, useRef} from "react";
import { Pressable, Text, View } from "react-native";
import { HospitalLogo } from "@/components/shared/AppImage";
import Icon from "../ui/icons/Icon";

import { Ionicons } from "@expo/vector-icons";

const HomeHeader = () => {
    const { isDark, toggleTheme } = useThemeStore();
    const { isAuthenticated, isLoading, role } = useAuth();
    const router = useRouter();
    const { unreadCount } = useNotifications();
    const colors = useSemanticColors();
    const {isHeaderLogoHidden, registerLogoTarget} = useSplashTransition();
    const logoRef = useRef<View>(null);
    const isReception = role === "reception" || role === "admin";
    const isDoctor = role === "doctor";

    const measureLogo = useCallback(() => {
        requestAnimationFrame(() => {
            logoRef.current?.measureInWindow((x, y, width, height) => {
                registerLogoTarget({x, y, width, height});
            });
        });
    }, [registerLogoTarget]);

    return (
        <View className="home-header">
            <View className="flex-row gap-1 items-center">
                <Pressable
                    onPress={toggleTheme}
                    className="header-buttons p-2 rounded-full active:opacity-60">
                    <Icon
                        icon={isDark ? icons.sun : icons.moon}
                        size={22}
                        className={isDark ? "text-warning" : "text-primary"}
                        color={isDark ? colors.warning : colors.primary}
                    />
                </Pressable>
                <Pressable
                    onPress={() => router.push("/notifications" as any)}
                    className="header-buttons p-2 rounded-full active:opacity-60 relative">
                    <Icon
                        icon={icons.bell}
                        size={22}
                        className="home-icons"
                        color={colors.foreground}
                    />
                    {unreadCount > 0 && (
                        <View className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-secondary border border-background" />
                    )}
                </Pressable>
                {isReception && (
                    <Pressable
                        onPress={() => router.push("/(reception)/pending" as any)}
                        className="header-buttons p-2 rounded-full active:opacity-60 relative"
                        accessibilityLabel="لوحة الاستقبال">
                        <Ionicons
                            name="desktop-outline"
                            size={20}
                            color={colors.primary}
                        />
                    </Pressable>
                )}
                {isDoctor && (
                    <Pressable onPress={() => router.push("/(doctor)" as any)} className="header-buttons p-2 rounded-full active:opacity-60" accessibilityLabel="لوحة الطبيب">
                        <Ionicons name="medkit-outline" size={20} color={colors.primary} />
                    </Pressable>
                )}
                {!isAuthenticated && !isLoading && (
                    <Pressable
                        onPress={() => router.push("/(auth)/login")}
                        className="header-buttons p-2 rounded-full active:opacity-60">
                        <Icon
                            icon={icons.doctors}
                            size={22}
                            className="home-icons"
                            color={colors.foreground}
                        />
                    </Pressable>
                )}
            </View>

            {/* الصوره و الاسم */}
            <View className="home-user" style={{ flex: 1, minWidth: 0, marginLeft: 8 }}>
                {/* الاسم */}
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                        className="mr-2 text-xs text-right font-sans-bold text-muted-foreground"
                        style={{ flexShrink: 1 }}>
                        مرحبا بكم في تطبيق
                    </Text>
                    <Text
                        className="mr-2 text-ms text-right font-sans-bold text-primary"
                        style={{ flexShrink: 1, lineHeight: 20 }}>
                        مستشفى حضرموت الحديث
                    </Text>
                </View>
                {/* الشعار */}
                <View
                    ref={logoRef}
                    collapsable={false}
                    onLayout={measureLogo}
                    style={{opacity: isHeaderLogoHidden ? 0 : 1}}>
                    <HospitalLogo className="home-avatar" />
                </View>
            </View>
        </View>
    );
};

export default HomeHeader;
