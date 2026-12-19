import { Ionicons } from "@expo/vector-icons";
import React, {useState} from "react";
import { Pressable, Text, View } from "react-native";
import InformationBottomSheet from "@/components/settings/InformationBottomSheet";
import {InformationPageKey} from "@/content/hospital-information";
import { useSemanticColors } from "@/constants/semantic-colors";

const SettingsFooterLinks = () => {
    const colors = useSemanticColors();
    const [activePage, setActivePage] = useState<InformationPageKey | null>(null);

    const iconColor = colors.mutedForeground;

    return (
        <>
            <View className="items-center justify-center mt-2 mb-6">
                <View className="flex-row-reverse flex-wrap items-center justify-center gap-1">
                    <Pressable
                        onPress={() => setActivePage("about")}
                        className="flex-row-reverse items-center gap-1.5 px-3 py-1.5 rounded-full active:opacity-60">
                        <Ionicons
                            name="information-circle-outline"
                            size={15}
                            color={iconColor}
                        />
                        <Text className="text-xs font-sans-medium text-muted-foreground">
                            من نحن
                        </Text>
                    </Pressable>

                    <View className="h-3 w-[1px] bg-border mx-1" />

                    <Pressable
                        onPress={() => setActivePage("privacy")}
                        className="flex-row-reverse items-center gap-1.5 px-3 py-1.5 rounded-full active:opacity-60">
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={15}
                            color={iconColor}
                        />
                        <Text className="text-xs font-sans-medium text-muted-foreground">
                            سياسة الخصوصية
                        </Text>
                    </Pressable>

                    <View className="h-3 w-[1px] bg-border mx-1" />

                    <Pressable
                        onPress={() => setActivePage("terms")}
                        className="flex-row-reverse items-center gap-1.5 px-3 py-1.5 rounded-full active:opacity-60">
                        <Ionicons
                            name="document-text-outline"
                            size={15}
                            color={iconColor}
                        />
                        <Text className="text-xs font-sans-medium text-muted-foreground">
                            شروط الاستخدام
                        </Text>
                    </Pressable>
                </View>

                <Text className="text-[11px] font-sans text-muted-foreground mt-2">
                    جميع الحقوق محفوظة © {new Date().getFullYear()}
                </Text>
            </View>

            <InformationBottomSheet
                visible={activePage !== null}
                page={activePage}
                onClose={() => setActivePage(null)}
            />
        </>
    );
};

export default SettingsFooterLinks;
