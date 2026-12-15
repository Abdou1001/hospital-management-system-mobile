import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSemanticColors } from "@/constants/semantic-colors";

interface NotificationHeaderProps {
    unreadCount: number;
    totalCount: number;
    onMarkAllAsRead: () => void;
    onClearAll: () => void;
    isMarkingAll?: boolean;
}

const NotificationHeader: React.FC<NotificationHeaderProps> = ({
    unreadCount,
    totalCount,
    onMarkAllAsRead,
    onClearAll,
    isMarkingAll = false,
}) => {
    const router = useRouter();
    const colors = useSemanticColors();

    const handleConfirmClearAll = () => {
        Alert.alert(
            "مسح جميع الإشعارات",
            "هل أنت متأكد من رغبتك في حذف كافة الإشعارات من القائمة؟",
            [
                { text: "إلغاء", style: "cancel" },
                {
                    text: "نعم، مسح الكل",
                    style: "destructive",
                    onPress: onClearAll,
                },
            ]
        );
    };

    return (
        <View className="mb-4">
            {/* Top Navigation Row: Left = Back Button, Right = Page Title & Badge */}
            <View className="flex-row items-center justify-between">
                {/* Left Side: Back Arrow Button */}
                <Pressable
                    onPress={() => router.back()}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    className="size-11 items-center justify-center rounded-2xl border border-border bg-card shadow-xs active:bg-muted">
                    <Ionicons
                        name="chevron-back"
                        size={22}
                        color={colors.foreground}
                    />
                </Pressable>

                {/* Right Side: Title and unread pill */}
                <View className="items-end">
                    <View className="flex-row-reverse items-center gap-2">
                        <Text className="font-sans-bold text-2xl text-primary">
                            الإشعارات
                        </Text>

                        {unreadCount > 0 && (
                            <View className="rounded-full bg-primary px-2 py-1 shadow-xs mb-1">
                                <Text className="font-sans-bold text-xs text-primary-foreground mt-0.5">
                                    {unreadCount} جديدة
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text className="mt-0.5 font-sans-medium text-xs text-muted-foreground">
                        سجل التنبيهات والتحديثات الطبية
                    </Text>
                </View>
            </View>

            {/* Quick Action Buttons Row (Mark all as read & Clear all) */}
            {totalCount > 0 && (
                <View className="mt-3.5 flex-row-reverse items-center justify-between border-t border-border pt-5 mb-1">
                    <Text className="font-sans-medium text-xs text-muted-foreground">
                        إجمالي {totalCount} إشعار
                    </Text>

                    <View className="flex-row items-center gap-2">
                        {unreadCount > 0 && (
                            <Pressable
                                onPress={onMarkAllAsRead}
                                disabled={isMarkingAll}
                                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                className="flex-row items-center gap-1.5 rounded-xl px-3 py-1.5 border border-success bg-success-muted text-xs active:opacity-80">
                                <Ionicons
                                    name="checkmark-done"
                                    size={14}
                                    color={colors.success}
                                />
                                <Text className="font-sans-bold text-xs text-success mt-0.5">
                                    قراءة الكل
                                </Text>
                            </Pressable>
                        )}

                        <Pressable
                            onPress={handleConfirmClearAll}
                            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                            className="flex-row items-center gap-1 rounded-xl px-2.5 py-1.5 border border-border bg-card active:bg-muted">
                            <Ionicons
                                name="trash-outline"
                                size={14}
                                color={colors.mutedForeground}
                            />
                            <Text className="font-sans-medium text-xs text-muted-foreground mt-0.5">
                                مسح الكل
                            </Text>
                        </Pressable>
                    </View>
                </View>
            )}
        </View>
    );
};

export default NotificationHeader;
