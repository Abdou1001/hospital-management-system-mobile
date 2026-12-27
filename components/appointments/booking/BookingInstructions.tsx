import {Ionicons} from "@expo/vector-icons";
import React from "react";
import {Pressable, Text, View} from "react-native";

import {useSemanticColors} from "@/constants/semantic-colors";

interface BookingInstructionsProps {
    accepted: boolean;
    isBookingFormValid: boolean;
    onAcceptanceChange: (accepted: boolean) => void;
}

const instructions = [
    {
        icon: "notifications-outline" as const,
        title: "إشعار قبول الحجز",
        description: "سيصلك إشعار عبر التطبيق عند قبول طلب الحجز.",
    },
    {
        icon: "receipt-outline" as const,
        title: "الاحتفاظ بسند الدفع",
        description:
            "يجب الاحتفاظ بسند الدفع وإحضاره عند الحضور وتقديمه لموظف الاستقبال. لن يتم قبول حجزك عند الحضور دون إبراز سند الدفع.",
        emphasized: true,
    },
    {
        icon: "calendar-outline" as const,
        title: "موعد تأكيد الحجز",
        description:
            "يتم تأكيد الحجز في يوم الموعد أو في اليوم السابق له، حتى لو تم تقديم الطلب قبل عدة أيام.",
    },
    {
        icon: "time-outline" as const,
        title: "التحقق قبل الحضور",
        description:
            "يرجى مراجعة التطبيق قبل موعدك بثلاث ساعات للتأكد من عدم وجود أي تغيير أو إلغاء بسبب ظروف الطبيب.",
    },
    {
        icon: "information-circle-outline" as const,
        title: "الإلغاء وعدم الحضور",
        description:
            "في حال إلغاء الحجز أو عدم حضورك، يمكنك حجز موعد آخر باستخدام سند الدفع نفسه. المستشفى لا تسترد المبالغ المدفوعة، لذا احرص على الاحتفاظ بالسند.",
        warning: true,
    },
];

const BookingInstructions: React.FC<BookingInstructionsProps> = ({
    accepted,
    isBookingFormValid,
    onAcceptanceChange,
}) => {
    const colors = useSemanticColors();

    return (
        <View className="mt-5 rounded-2xl border border-border bg-muted p-4">
            <View className="flex-row-reverse items-center gap-2">
                <View className="size-8 items-center justify-center rounded-xl bg-primary-muted">
                    <Ionicons
                        name="clipboard-outline"
                        size={18}
                        color={colors.primary}
                    />
                </View>
                <Text className="font-sans-bold text-base text-foreground">
                    تعليمات الحجز
                </Text>
            </View>

            <View className="mt-4 gap-4">
                {instructions.map((instruction) => (
                    <View
                        key={instruction.title}
                        className={`flex-row-reverse items-start gap-2.5 rounded-xl ${
                            instruction.emphasized
                                ? "border border-primary/25 bg-primary-muted p-3"
                                : instruction.warning
                                  ? "border border-warning/25 bg-warning-muted p-3"
                                  : ""
                        }`}>
                        <Ionicons
                            name={instruction.icon}
                            size={18}
                            color={
                                instruction.warning
                                    ? colors.warning
                                    : instruction.emphasized
                                      ? colors.primary
                                      : colors.mutedForeground
                            }
                            style={{marginTop: 1}}
                        />
                        <View className="flex-1">
                            <Text
                                className={`font-sans-bold text-xs ${
                                    instruction.warning
                                        ? "text-warning"
                                        : "text-foreground"
                                }`}
                                style={{textAlign: "right"}}>
                                {instruction.title}
                            </Text>
                            <Text
                                className={`mt-1 font-sans-medium text-xs leading-5 ${
                                    instruction.warning
                                        ? "text-warning"
                                        : "text-muted-foreground"
                                }`}
                                style={{textAlign: "right"}}>
                                {instruction.description}
                            </Text>
                        </View>
                    </View>
                ))}
            </View>

            <Pressable
                onPress={() => onAcceptanceChange(!accepted)}
                accessibilityRole="checkbox"
                accessibilityState={{checked: accepted}}
                className="mt-5 flex-row-reverse items-center gap-2.5 rounded-xl border border-border bg-muted p-3 active:opacity-80">
                <Ionicons
                    name={accepted ? "checkbox-outline" : "square-outline"}
                    size={23}
                    color={accepted ? colors.primary : colors.mutedForeground}
                />
                <Text className="flex-1 font-sans-bold text-xs text-foreground" style={{textAlign: "right"}}>
                    قرأت تعليمات الحجز وأوافق عليها.
                </Text>
            </Pressable>

            {!accepted ? (
                <Text className="mt-2 font-sans-medium text-xs text-muted-foreground" style={{textAlign: "right"}}>
                    يجب الموافقة على تعليمات الحجز للمتابعة.
                </Text>
            ) : !isBookingFormValid ? (
                <Text className="mt-2 font-sans-medium text-xs text-muted-foreground" style={{textAlign: "right"}}>
                    أكمل بيانات المريض والدوام والتاريخ وارفع سند الدفع لتفعيل تأكيد الحجز.
                </Text>
            ) : null}
        </View>
    );
};

export default BookingInstructions;
