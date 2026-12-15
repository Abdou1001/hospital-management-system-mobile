import { useThemeStore } from "@/store/theme.store";
import { useSemanticColors } from "@/constants/semantic-colors";
import { Ionicons } from "@expo/vector-icons";
import * as Application from "expo-application";
import { useRouter } from "expo-router";
import { Pressable, Switch, Text, TouchableOpacity, View } from "react-native";

const AppSettingsSection = () => {
    const { isDark, toggleTheme } = useThemeStore();
    const router = useRouter();
    const colors = useSemanticColors();

    return (
        <View className="mb-6">
            <Text className="text-sm font-sans-semibold text-muted-foreground text-right mb-3 px-1">
                إعدادات التطبيق
            </Text>

            <View className="w-full rounded-3xl border border-border divide-y divide-border bg-card shadow-sm">
                {/* Dark Mode Switch */}
                <View className="flex-row items-center justify-between p-4">
                    <Switch
                        value={isDark}
                        onValueChange={toggleTheme}
                        trackColor={{ false: colors.disabledForeground, true: colors.secondary }}
                        thumbColor={colors.primaryForeground}
                    />

                    <Pressable onPress={toggleTheme}>
                        <View className="flex-row-reverse items-center gap-3">
                            <View className="size-10 rounded-xl bg-warning-muted items-center justify-center">
                                <Ionicons
                                    name={isDark ? "moon" : "sunny"}
                                    size={20}
                                    color={colors.warning}
                                />
                            </View>
                            <View className="items-end">
                                <Text className="text-base font-sans-bold text-foreground">
                                    الوضع الداكن
                                </Text>
                                <Text className="text-xs font-sans-medium text-muted-foreground">
                                    {isDark ? "مفعل" : "معطل"}
                                </Text>
                            </View>
                        </View>
                    </Pressable>
                </View>

                {/* Notifications Row */}
                <TouchableOpacity
                    onPress={() => router.push("/notifications" as any)}
                    className="flex-row-reverse items-center justify-between p-4">
                    <View className="flex-row-reverse items-center gap-3">
                        <View className="size-10 rounded-xl bg-primary-muted items-center justify-center">
                            <Ionicons
                                name="notifications-outline"
                                size={20}
                                color={colors.primary}
                            />
                        </View>
                        <View className="items-end">
                            <Text className="text-base font-sans-bold text-foreground">
                                الإشعارات
                            </Text>
                            <Text className="text-xs font-sans-medium text-muted-foreground">
                                تنبيهات المواعيد والخدمات
                            </Text>
                        </View>
                    </View>
                    <View className="rounded-full bg-success-muted px-2.5 py-1">
                        <Text className="text-xs font-sans-bold text-success">
                            مفعلة
                        </Text>
                    </View>
                </TouchableOpacity>

                {/* App Version Row */}
                <View className="flex-row-reverse items-center justify-between p-4">
                    <View className="flex-row-reverse items-center gap-3">
                        <View className="size-10 rounded-xl bg-info-muted items-center justify-center">
                            <Ionicons
                                name="information-circle-outline"
                                size={20}
                                color={colors.info}
                            />
                        </View>
                        <View className="items-end">
                            <Text className="text-base font-sans-bold text-foreground">
                                إصدار التطبيق
                            </Text>
                            <Text className="text-xs font-sans-medium text-muted-foreground">
                                الإصدار الحالي المثبت
                            </Text>
                        </View>
                    </View>
                    <View className="rounded-full bg-info-muted border border-info px-2.5 py-1">
                        <Text className="text-xs font-sans-bold text-info">
                            v{Application.nativeApplicationVersion || "1.0.0"}
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

export default AppSettingsSection;
