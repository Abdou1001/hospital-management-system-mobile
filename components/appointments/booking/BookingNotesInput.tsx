import React, { memo } from "react";
import {useSemanticColors} from "@/constants/semantic-colors";
import { Control, Controller } from "react-hook-form";
import { Text, TextInput, View } from "react-native";
import { BookingAppointmentFormValues } from "@/validation/appointments/schemas/booking-appointment.schema";

interface BookingNotesInputProps {
    control: Control<BookingAppointmentFormValues>;
    isDark?: boolean;
}

const BookingNotesInput: React.FC<BookingNotesInputProps> = ({
    control,
}) => {
    const colors = useSemanticColors();
    return (
        <View className="mt-5">
            <Text
                className="mb-2 font-sans-bold text-sm text-foreground"
                style={{ textAlign: "right" }}>
                ملاحظات ( اختياري )
            </Text>
            <Controller
                control={control}
                name="notes"
                render={({ field: { onChange, onBlur, value } }) => (
                    <View className="w-full rounded-2xl border border-border bg-input px-4 py-3">
                        <TextInput
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            placeholder="أكتب ملاحظات إضافية عن الحالة (مثل: أعاني من ألم...)"
                            placeholderTextColor={colors.mutedForeground}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                            className="font-sans-medium text-sm leading-6 text-foreground"
                            style={{
                                textAlign: "right",
                                minHeight: 80,
                            }}
                        />
                    </View>
                )}
            />
        </View>
    );
};

export default memo(BookingNotesInput);
