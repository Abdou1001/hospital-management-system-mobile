import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { useSemanticColors } from "@/constants/semantic-colors";

const HospitalInfoCard = () => {
    const colors = useSemanticColors();
    const handleCall = (number: string) => {
        Linking.openURL(`tel:${number}`).catch(() => {});
    };

    return (
        <View className="mb-6">
            <Text className="text-sm font-sans-semibold text-muted-foreground text-right mb-3 px-1">
                معلومات عن المستشفى
            </Text>

            <View className="w-full rounded-3xl border border-border bg-card p-5 shadow-sm">
                {/* Hospital Header */}
                <View className="flex-row-reverse items-center gap-3 pb-4 border-b border-border">
                    <View className="size-12 rounded-2xl bg-secondary-muted border border-secondary items-center justify-center">
                        <Ionicons
                            name="medkit-outline"
                            size={24}
                            color={colors.secondary}
                        />
                    </View>
                    <View className="flex-1 items-end">
                        <Text
                            className="font-sans-bold text-base text-foreground"
                            style={{textAlign: "right"}}>
                            مستشفى حضرموت الحديث
                        </Text>
                        <Text
                            className="font-sans-medium text-xs text-muted-foreground mt-0.5"
                            style={{textAlign: "right"}}>
                            رعاية طبية متكاملة بأحدث الأجهزة والكوادر
                        </Text>
                    </View>
                </View>

                {/* Info Items */}
                <View className="pt-4 gap-3">
                    {/* Location */}
                    <View className="flex-row-reverse items-center justify-between">
                        <View className="flex-row-reverse items-center gap-2.5">
                            <View className="size-8 rounded-xl bg-primary-muted items-center justify-center">
                                <Ionicons
                                    name="location-outline"
                                    size={16}
                                    color={colors.primary}
                                />
                            </View>
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                الموقع:
                            </Text>
                        </View>
                        <Text className="font-sans-bold text-xs text-foreground">
                            حضرموت - المكلا - الديس
                        </Text>
                    </View>

                    {/* Working Hours */}
                    <View className="flex-row-reverse items-center justify-between">
                        <View className="flex-row-reverse items-center gap-2.5">
                            <View className="size-8 rounded-xl bg-warning-muted items-center justify-center">
                                <Ionicons
                                    name="time-outline"
                                    size={16}
                                    color={colors.warning}
                                />
                            </View>
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                أوقات العمل:
                            </Text>
                        </View>
                        <View className="rounded-full bg-success-muted px-2 py-0.5 border border-success">
                            <Text className="font-sans-bold text-[10px] text-success">
                                24 ساعة / طوارئ مستمرة
                            </Text>
                        </View>
                    </View>

                    {/* Emergency Hotline */}
                    <Pressable
                        onPress={() => handleCall("05318772")}
                        className="flex-row-reverse items-center justify-between py-1">
                        <View className="flex-row-reverse items-center gap-2.5">
                            <View className="size-8 rounded-xl bg-error-muted items-center justify-center">
                                <Ionicons
                                    name="alert-circle-outline"
                                    size={16}
                                    color={colors.error}
                                />
                            </View>
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                طوارئ المستشفى:
                            </Text>
                        </View>
                        <View className="flex-row-reverse items-center gap-1">
                            <Text className="font-sans-bold text-sm text-error">
                                05318772
                            </Text>
                            <Ionicons
                                name="call"
                                size={12}
                                color={colors.error}
                            />
                        </View>
                    </Pressable>

                    {/* Contact Phone */}
                    <Pressable
                        onPress={() => handleCall("773591111")}
                        className="flex-row-reverse items-center justify-between py-1">
                        <View className="flex-row-reverse items-center gap-2.5">
                            <View className="size-8 rounded-xl bg-secondary-muted items-center justify-center">
                                <Ionicons
                                    name="call-outline"
                                    size={16}
                                    color={colors.secondary}
                                />
                            </View>
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                الاستعلامات والاستقبال:
                            </Text>
                        </View>
                        <View className="flex-row-reverse items-center gap-1">
                            <Text className="font-sans-bold text-sm text-foreground">
                                773591111
                            </Text>
                            <Ionicons
                                name="call-outline"
                                size={12}
                                color={colors.secondary}
                            />
                        </View>
                    </Pressable>
                </View>
            </View>
        </View>
    );
};

export default HospitalInfoCard;
