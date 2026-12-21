import {DialogBody} from "@/components/ui/DialogBody";
import { Ionicons } from "@expo/vector-icons";
import {useSemanticColors} from "@/constants/semantic-colors";
import React, { memo } from "react";
import { Modal, Pressable, Text, View } from "react-native";

interface SuccessModalProps {
    visible: boolean;
    onViewAppointments: () => void;
    onGoBack: () => void;
    isDark?: boolean;
}

const SuccessModal: React.FC<SuccessModalProps> = ({
    visible,
    onViewAppointments,
    onGoBack,
}) => {
    const colors = useSemanticColors();
    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            statusBarTranslucent
            navigationBarTranslucent
            animationType="fade"
            onRequestClose={() => {}}>
            <DialogBody className="flex-1 bg-foreground/60 px-5">
                <View className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl">
                    {/* أيقونة النجاح */}
                    <View className="mb-5 items-center">
                        <View className="size-20 items-center justify-center rounded-full border-2 border-success/20 bg-success-muted">
                            <Ionicons
                                name="checkmark-circle"
                                size={48}
                                color={colors.success}
                            />
                        </View>
                    </View>

                    <Text className="text-center font-sans-bold text-xl text-foreground">
                        تم إرسال طلب الحجز بنجاح
                    </Text>

                    <Text className="mt-3 text-center font-sans-medium text-sm leading-6 text-muted-foreground">
                        سيتم مراجعة طلبك الآن من موظف الاستقبال وسيتم تأكيد حجزك
                        قريباً.
                    </Text>

                    {/* ملاحظة السند */}
                    <View className="mt-4 rounded-2xl border border-success/20 bg-success-muted p-4">
                        <View className="flex-row-reverse items-start gap-2">
                            <Ionicons
                                name="document-text-outline"
                                size={18}
                                color={colors.success}
                            />
                            <Text
                                className="flex-1 font-sans-medium text-xs leading-5 text-success"
                                style={{ textAlign: "right" }}>
                                حافظ على سند الدفع وأحضره معك عند مراجعة الطبيب
                            </Text>
                        </View>
                    </View>

                    {/* دعاء */}
                    <View className="mt-4 items-center rounded-2xl border border-primary/10 bg-primary-muted p-3">
                        <Text className="text-center font-sans-bold text-sm text-primary">
                            🤲 نسأل الله الشفاء العاجل لمريضك
                        </Text>
                    </View>

                    {/* الأزرار */}
                    <View className="mt-5 gap-2.5">
                        <Pressable
                            onPress={onViewAppointments}
                            className="h-12 items-center justify-center rounded-xl bg-success shadow">
                            <Text className="font-sans-bold text-sm text-primary-foreground">
                                عرض حجوزاتي
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={onGoBack}
                            className="h-12 items-center justify-center rounded-xl bg-muted">
                            <Text className="font-sans-bold text-sm text-foreground">
                                العودة للطبيب
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </DialogBody>
        </Modal>
    );
};

export default memo(SuccessModal);
