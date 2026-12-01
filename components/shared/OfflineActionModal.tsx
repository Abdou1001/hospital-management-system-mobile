import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useOfflineModalStore } from "@/store/offlineModal.store";
import { useThemeStore } from "@/store/theme.store";

export const OfflineActionModal: React.FC = () => {
    const { isOpen, closeOfflineModal } = useOfflineModalStore();
    const { isDark } = useThemeStore();

    if (!isOpen) {
        return null;
    }

    return (
        <Modal
            visible={isOpen}
            transparent
            animationType="fade"
            onRequestClose={closeOfflineModal}>
            <View className="flex-1 items-center justify-center bg-black/60 px-6">
                <View
                    className={`w-full max-w-sm rounded-3xl p-6 border items-center ${
                        isDark
                            ? "border-slate-700 bg-slate-900"
                            : "border-slate-100 bg-white"
                    }`}>
                    {/* Neutral / Warning WiFi-off Icon Container */}
                    <View className="size-14 rounded-full bg-slate-500/10 dark:bg-slate-700/40 items-center justify-center mb-4">
                        <Ionicons
                            name="cloud-offline-outline"
                            size={28}
                            color={isDark ? "#94a3b8" : "#64748b"}
                        />
                    </View>

                    {/* Title */}
                    <Text
                        className={`text-center font-sans-bold text-lg mb-2 ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                        لا يوجد اتصال بالإنترنت
                    </Text>

                    {/* Message */}
                    <Text
                        className="text-center font-sans-medium text-xs text-muted-foreground dark:text-slate-400 leading-6 mb-6">
                        يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.
                    </Text>

                    {/* Button */}
                    <Pressable
                        onPress={closeOfflineModal}
                        className="w-full py-3.5 rounded-2xl bg-slate-700 dark:bg-slate-700 active:opacity-85 items-center justify-center">
                        <Text className="font-sans-bold text-sm text-white">
                            حسنًا
                        </Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
};

export default OfflineActionModal;
