import { icons } from "@/constants/icons";
import {useSemanticColors} from "@/constants/semantic-colors";
import {Ionicons} from "@expo/vector-icons";
import {useRouter} from "expo-router";
import React from "react";
import { Image } from "react-native";
import {Pressable, Text, View} from "react-native";

interface ReceptionHeaderProps {
    onBack?: () => void;
    title?: string;
    subtitle?: string;
}

export const ReceptionHeader: React.FC<ReceptionHeaderProps> = ({onBack, title = "نظام الاستقبال", subtitle = "متابعة وإدارة حجوزات المستشفى"}) => {
    const router = useRouter();
    const colors = useSemanticColors();

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            router.replace("/(tabs)");
        }
    };

    return (
        <View className="pt-3 pb-3 mb-5 border-b border-border flex-row items-center justify-between">
            {/* Left Side: Return to Main User App */}
            <Pressable
                onPress={handleBack}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                className="flex-row items-center gap-1.5 rounded-2xl px-3 py-2 border border-border bg-card shadow-xs active:opacity-80">
                <Ionicons
                    name="arrow-back"
                    size={16}
                    color={colors.mutedForeground}
                />
                <Text className="font-sans-bold text-xs text-foreground">
                    الرئيسية
                </Text>
            </Pressable>

            {/* Right Side: Reception Desk Title */}
            <View className="items-end">
                <View className="flex-row-reverse items-center gap-2">
                    {/* الشعار */}
                    <Image source={icons.logo} className="home-avatar" resizeMode="contain"/>
                    <Text className="font-sans-bold text-lg text-foreground">
                        {title}
                    </Text>
                </View>
                <Text className="font-sans-medium text-[11px] text-muted-foreground">
                    {subtitle}
                </Text>
            </View>
        </View>
    );
};

export default ReceptionHeader;
