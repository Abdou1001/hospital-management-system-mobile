import React, { memo } from "react";
import {useSemanticColors} from "@/constants/semantic-colors";
import { Control, Controller, FieldErrors } from "react-hook-form";
import { Pressable, Text, TextInput, View } from "react-native";
import { BookingAppointmentFormValues } from "@/validation/appointments/schemas/booking-appointment.schema";

interface PatientInfoFormProps {
    control: Control<BookingAppointmentFormValues>;
    errors: FieldErrors<BookingAppointmentFormValues>;
    isDark?: boolean;
}

const PatientInfoForm: React.FC<PatientInfoFormProps> = ({
    control,
    errors,
}) => {
    const colors = useSemanticColors();
    return (
        <>
            {/* ============================
                حقل اسم المريض
            ============================ */}
            <View className="mt-5">
                <Text
                className="mb-2 font-sans-bold text-sm text-foreground"
                    style={{ textAlign: "right" }}>
                    اسم المريض الكامل
                </Text>
                <Controller
                    control={control}
                    name="patient_name"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <View
                            className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                errors.patient_name
                                    ? "border-error bg-error-muted/20"
                                    : "border-border bg-input"
                            }`}>
                            <TextInput
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                placeholder="أدخل الاسم الكامل للمريض"
                                placeholderTextColor={colors.mutedForeground}
                                className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                style={{ textAlign: "right" }}
                            />
                        </View>
                    )}
                />
                {errors.patient_name?.message ? (
                    <Text
                        className="mt-1 font-sans-medium text-xs text-error"
                        style={{ textAlign: "right" }}>
                        {errors.patient_name.message}
                    </Text>
                ) : null}
            </View>

            {/* ============================
                حقل رقم الهاتف
            ============================ */}
            <View className="mt-4">
                <Text
                className="mb-2 font-sans-bold text-sm text-foreground"
                    style={{ textAlign: "right" }}>
                    رقم هاتف المريض
                </Text>
                <Controller
                    control={control}
                    name="patient_phone"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <View
                            className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                errors.patient_phone
                                    ? "border-error bg-error-muted/20"
                                    : "border-border bg-input"
                            }`}>
                            <TextInput
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                placeholder="7xxxxxxxx"
                                placeholderTextColor={colors.mutedForeground}
                                keyboardType="phone-pad"
                                className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                style={{ textAlign: "right" }}
                            />
                        </View>
                    )}
                />
                {errors.patient_phone?.message ? (
                    <Text
                        className="mt-1 font-sans-medium text-xs text-error"
                        style={{ textAlign: "right" }}>
                        {errors.patient_phone.message}
                    </Text>
                ) : null}
            </View>

            {/* ============================
                العمر والجنس في صف واحد
            ============================ */}
            <View className="mt-4 flex-row-reverse gap-3">
                {/* العمر */}
                <View className="flex-1">
                    <Text
                        className="mb-2 font-sans-bold text-sm text-foreground"
                        style={{ textAlign: "right" }}>
                        العمر
                    </Text>
                    <Controller
                        control={control}
                        name="patient_age"
                        render={({ field: { onChange, onBlur, value } }) => (
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                    errors.patient_age
                                        ? "border-error bg-error-muted/20"
                                        : "border-border bg-input"
                                }`}>
                                <TextInput
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    placeholder="العمر"
                                    placeholderTextColor={colors.mutedForeground}
                                    keyboardType="number-pad"
                                    className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                    style={{ textAlign: "right" }}
                                />
                            </View>
                        )}
                    />
                    {errors.patient_age?.message ? (
                        <Text
                            className="mt-1 font-sans-medium text-xs text-error"
                            style={{ textAlign: "right" }}>
                            {errors.patient_age.message}
                        </Text>
                    ) : null}
                </View>

                {/* الجنس */}
                <View className="flex-1">
                    <Text
                        className="mb-2 font-sans-bold text-sm text-foreground"
                        style={{ textAlign: "right" }}>
                        الجنس
                    </Text>
                    <Controller
                        control={control}
                        name="patient_gender"
                        render={({ field: { onChange, value } }) => (
                            <View className="flex-row-reverse gap-2">
                                {(["ذكر", "أنثى"] as const).map((g) => (
                                    <Pressable
                                        key={g}
                                        onPress={() => onChange(g)}
                                        className={`h-14 flex-1 items-center justify-center rounded-2xl border ${
                                            value === g
                                                ? "border-primary bg-primary-muted"
                                                : "border-border bg-input"
                                        }`}>
                                        <Text
                                            className={`font-sans-bold text-sm ${
                                                value === g
                                                    ? "text-primary"
                                                    : "text-muted-foreground"
                                            }`}>
                                            {g}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        )}
                    />
                    {errors.patient_gender?.message ? (
                        <Text
                            className="mt-1 font-sans-medium text-xs text-error"
                            style={{ textAlign: "right" }}>
                            {errors.patient_gender.message}
                        </Text>
                    ) : null}
                </View>
            </View>
        </>
    );
};

export default memo(PatientInfoForm);
