import {useSemanticColors} from "@/constants/semantic-colors";
import {AppNotification, NotificationType} from "@/types/notifications.type";
import {Ionicons} from "@expo/vector-icons";
import {useRouter} from "expo-router";
import React, {memo} from "react";
import {Pressable, Text, View} from "react-native";

interface NotificationCardProps {
    notification: AppNotification;
    onMarkAsRead: (id: string) => void;
    onDelete: (id: string) => void;
}

interface TypeStyleConfig {
    iconName: keyof typeof Ionicons.glyphMap;
    iconBackgroundClass: string;
    iconColor: "secondary" | "primary" | "warning" | "info";
    badgeLabel: string;
    badgeBackgroundClass: string;
    badgeTextClass: string;
}

const TYPE_CONFIGS: Record<NotificationType, TypeStyleConfig> = {
    appointment: {
        iconName: "calendar",
        iconBackgroundClass: "bg-secondary-muted",
        iconColor: "secondary",
        badgeLabel: "موعد",
        badgeBackgroundClass: "bg-secondary-muted",
        badgeTextClass: "text-secondary",
    },
    reminder: {
        iconName: "alarm",
        iconBackgroundClass: "bg-primary-muted",
        iconColor: "primary",
        badgeLabel: "تذكير",
        badgeBackgroundClass: "bg-primary-muted",
        badgeTextClass: "text-primary",
    },
    system: {
        iconName: "notifications",
        iconBackgroundClass: "bg-warning-muted",
        iconColor: "warning",
        badgeLabel: "تنبيه",
        badgeBackgroundClass: "bg-warning-muted",
        badgeTextClass: "text-warning",
    },
    ad: {
        iconName: "megaphone",
        iconBackgroundClass: "bg-info-muted",
        iconColor: "info",
        badgeLabel: "إعلان",
        badgeBackgroundClass: "bg-info-muted",
        badgeTextClass: "text-info",
    },
    discovery: {
        iconName: "compass",
        iconBackgroundClass: "bg-info-muted",
        iconColor: "info",
        badgeLabel: "استكشاف",
        badgeBackgroundClass: "bg-info-muted",
        badgeTextClass: "text-info",
    },
};

function formatArabicTime(isoString: string): string {
    try {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMinutes < 1) return "الآن";
        if (diffMinutes < 60) return `منذ ${diffMinutes} دقيقة`;
        if (diffHours < 24) return `منذ ${diffHours} ساعة`;
        if (diffDays === 1) return "أمس";
        if (diffDays < 7) return `منذ ${diffDays} أيام`;

        return date.toLocaleDateString("ar-EG", {
            day: "numeric",
            month: "short",
        });
    } catch {
        return "";
    }
}

const NotificationCard: React.FC<NotificationCardProps> = ({
    notification,
    onMarkAsRead,
    onDelete,
}) => {
    const colors = useSemanticColors();
    const router = useRouter();
    const config = TYPE_CONFIGS[notification.type] || TYPE_CONFIGS.system;
    const timeFormatted = formatArabicTime(notification.created_at);

    const handlePress = () => {
        if (!notification.is_read) {
            onMarkAsRead(notification.id);
        }

        // Navigate to related resource if available
        if (notification.data?.doctor_id) {
            router.push(`/doctor/${notification.data.doctor_id}` as any);
        } else if (notification.data?.appointment_id) {
            router.push("/(tabs)/appointments" as any);
        }
    };

    return (
        <Pressable
            onPress={handlePress}
            className={`mb-3.5 rounded-3xl border p-4 transition-all active:scale-[0.99] ${
                !notification.is_read
                    ? "border-primary bg-primary-muted shadow-sm"
                    : "border-border bg-card shadow-xs"
            }`}>
            <View className="flex-row-reverse items-start gap-3.5">
                {/* Type Icon Badge */}
                <View
                    className={`size-12 rounded-2xl flex-col items-center justify-center shrink-0 ${config.iconBackgroundClass}`}>
                    <Ionicons
                        name={config.iconName}
                        size={22}
                        color={colors[config.iconColor]}
                    />
                </View>

                {/* Content Area */}
                <View className="flex-1">
                    {/* Header Row: Type Badge + Time + Unread indicator */}
                    <View className="flex-row-reverse items-center justify-between mb-1.5">
                        <View className="flex-row-reverse items-center gap-2">
                            <View
                                className={`rounded-full px-2.5 py-0.5 ${config.badgeBackgroundClass}`}>
                                <Text className={`font-sans-bold text-[10px] ${config.badgeTextClass}`}>
                                    {config.badgeLabel}
                                </Text>
                            </View>

                            {!notification.is_read && (
                                <View className="flex-row items-center gap-1">
                                    <View className="size-1.5 rounded-full bg-primary" />
                                    <Text className="font-sans-bold text-[9px] text-primary">
                                        جديد
                                    </Text>
                                </View>
                            )}
                        </View>

                        <Text className="font-sans-medium text-[11px] text-muted-foreground">
                            {timeFormatted}
                        </Text>
                    </View>

                    {/* Notification Title */}
                    <Text
                        className={`text-right font-sans-bold text-sm leading-6 mb-2 ${
                            !notification.is_read ? "text-foreground" : "text-muted-foreground"
                        }`}>
                        {notification.title}
                    </Text>

                    {/* Notification Message */}
                    <Text
                        className="mt-1 text-right font-sans-medium text-xs leading-8 text-muted-foreground">
                        {notification.message}
                    </Text>

                    {/* Card Actions Footer */}
                    <View className="mt-3 pt-2.5 border-t border-border flex-row-reverse items-center justify-between">
                        {/* Action Link (if relevant) */}
                        {notification.data?.appointment_id ||
                        notification.data?.doctor_id ? (
                            <View className="flex-row-reverse items-center gap-1">
                                <Text className="font-sans-bold text-xs text-primary">
                                    عرض التفاصيل
                                </Text>
                                <Ionicons
                                    name="arrow-back"
                                    size={12}
                                    color={colors.primary}
                                />
                            </View>
                        ) : (
                            <View />
                        )}

                        {/* Control Buttons */}
                        <View className="flex-row items-center gap-2">
                            {!notification.is_read && (
                                <Pressable
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        onMarkAsRead(notification.id);
                                    }}
                                    hitSlop={{
                                        top: 8,
                                        bottom: 8,
                                        left: 8,
                                        right: 8,
                                    }}
                                    className="flex-row items-center gap-1 rounded-xl bg-muted px-2.5 py-1 active:opacity-80">
                                    <Ionicons
                                        name="checkmark-done"
                                        size={13}
                                        color={colors.mutedForeground}
                                    />
                                    <Text className="font-sans-medium text-[11px] text-muted-foreground">
                                        مقروء
                                    </Text>
                                </Pressable>
                            )}

                            <Pressable
                                onPress={(e) => {
                                    e.stopPropagation();
                                    onDelete(notification.id);
                                }}
                                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
                                className="rounded-xl p-1.5 active:bg-error-muted">
                                <Ionicons
                                    name="trash-outline"
                                    size={14}
                                    color={colors.error}
                                />
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </Pressable>
    );
};

export default memo(NotificationCard);
