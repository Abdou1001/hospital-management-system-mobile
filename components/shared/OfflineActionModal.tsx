import {DialogBody} from "@/components/ui/DialogBody";
import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useOfflineModalStore } from "@/store/offlineModal.store";
import { useSemanticColors } from "@/constants/semantic-colors";

export const OfflineActionModal: React.FC = () => {
    const { isOpen, closeOfflineModal } = useOfflineModalStore();
    const colors = useSemanticColors();

    if (!isOpen) {
        return null;
    }

    return (
        <Modal
            visible={isOpen}
            transparent
            statusBarTranslucent
            navigationBarTranslucent
            animationType="fade"
            onRequestClose={closeOfflineModal}>
            <DialogBody className="flex-1 bg-foreground/60 px-6">
                <View className="w-full max-w-sm rounded-3xl p-6 border border-border bg-card items-center">
                    {/* Neutral / Warning WiFi-off Icon Container */}
                    <View className="size-14 rounded-full bg-muted items-center justify-center mb-4">
                        <Ionicons
                            name="cloud-offline-outline"
                            size={28}
                            color={colors.mutedForeground}
                        />
                    </View>

                    {/* Title */}
                    <Text className="text-center font-sans-bold text-lg text-foreground mb-2">
                        لا يوجد اتصال بالإنترنت
                    </Text>

                    {/* Message */}
                    <Text
                        className="text-center font-sans-medium text-xs text-muted-foreground leading-6 mb-6">
                        يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.
                    </Text>

                    {/* Button */}
                    <Pressable
                        onPress={closeOfflineModal}
                        className="w-full py-3.5 rounded-2xl bg-primary active:opacity-85 items-center justify-center">
                        <Text className="font-sans-bold text-sm text-primary-foreground">
                            حسنًا
                        </Text>
                    </Pressable>
                </View>
            </DialogBody>
        </Modal>
    );
};

export default OfflineActionModal;
