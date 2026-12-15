import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSemanticColors } from "@/constants/semantic-colors";

const GuestLoginCard = () => {
    const router = useRouter();
    const colors = useSemanticColors();
    return (
        <View className="w-full rounded-3xl border border-border bg-card p-5 shadow-sm mb-5">
            <View className="flex-row-reverse items-center gap-4">
                <View className="size-16 rounded-2xl bg-warning-muted border-2 border-warning items-center justify-center">
                    <Ionicons
                        name="person-outline"
                        size={30}
                        color={colors.warning}
                    />
                </View>

                <View className="flex-1 items-end">
                    <Text
                        className="font-sans-bold text-lg text-foreground"
                        style={{ textAlign: "right" }}>
                        أنت تتصفح كزائر
                    </Text>
                    <Text
                        className="font-sans-medium text-xs text-muted-foreground mt-1 leading-5"
                        style={{ textAlign: "right" }}>
                        سجل دخولك الآن للوصول إلى كافة الخدمات الطبية ومتابعة حجوزاتك
                    </Text>
                </View>
            </View>

            {/* Action Buttons */}
            <View className="flex-row-reverse items-center gap-3 mt-4 pt-3 border-t border-border">
                <Pressable
                    onPress={() => router.push("/(auth)/login")}
                    className="flex-1 h-12 rounded-2xl bg-primary items-center justify-center shadow-sm">
                    <Text className="font-sans-bold text-sm text-primary-foreground">
                        تسجيل الدخول
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => router.push("/(auth)/register")}
                    className="flex-1 h-12 rounded-2xl border-2 border-primary bg-transparent items-center justify-center">
                    <Text className="font-sans-bold text-sm text-primary">
                        إنشاء حساب جديد
                    </Text>
                </Pressable>
            </View>
        </View>
    );
};

export default GuestLoginCard;
