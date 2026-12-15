import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { styled } from "nativewind";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Keyboard,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";

import AuthHeader from "@/components/shared/AuthHeader";
import { useResetPassword } from "@/hooks/auth/useResetPassword";
import { toast } from "@/lib/toast";
import { useSemanticColors } from "@/constants/semantic-colors";

const SafeAreaView = styled(RNSafeAreaView);

const ResetPasswordScreen = () => {
    const router = useRouter();
    const { phone_number, resetCode } = useLocalSearchParams<{
        phone_number?: string;
        resetCode?: string;
    }>();
    const colors = useSemanticColors();
    const { mutate: resetMutate, isPending } = useResetPassword();

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});

    const handleReset = () => {
        setErrors({});
        let hasError = false;
        const newErrors: typeof errors = {};

        if (!newPassword || newPassword.length < 6) {
            newErrors.password = "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
            hasError = true;
        }

        if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = "كلمات المرور غير متطابقة";
            hasError = true;
        }

        if (hasError) {
            setErrors(newErrors);
            toast.error(newErrors.password || newErrors.confirmPassword || "يرجى التحقق من البيانات");
            return;
        }

        resetMutate({
            phone_number: phone_number || "",
            resetCode: resetCode || "",
            newPassword: newPassword,
            confirmPassword,
        });
    };

    return (
        <View className="flex-1 bg-background">
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                onScroll={Keyboard.dismiss}>
                {/* الهيدر العلوي المزخرف بالشعار */}
                <AuthHeader title="كلمة مرور جديدة" />

                {/* كارت الفورم */}
                <SafeAreaView className="flex-1 px-6 -mt-8 pb-55">
                    <View className="w-full rounded-3xl border border-border bg-card p-6 shadow-sm">
                        {/* العنوان */}
                        <Text
                            className="font-sans-bold text-2xl text-foreground"
                            style={{ textAlign: "right" }}>
                            تعيين كلمة مرور جديدة
                        </Text>

                        <Text
                            className="mt-2 font-sans-medium text-sm leading-6 text-muted-foreground"
                            style={{ textAlign: "right" }}>
                            أدخل كلمة المرور الجديدة وتأكيدها لإتمام عملية الاسترداد
                        </Text>

                        {/* أيقونة توضيحية */}
                        <View className="my-5 items-center">
                            <View className="size-20 items-center justify-center rounded-full bg-secondary-muted border-2 border-secondary">
                                <Ionicons
                                    name="shield-checkmark-outline"
                                    size={38}
                                    color={colors.secondary}
                                />
                            </View>
                        </View>

                        {/* حقل كلمة المرور الجديدة */}
                        <View>
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{ textAlign: "right" }}>
                                كلمة المرور الجديدة
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${errors.password
                                        ? "border-error bg-error-muted"
                                        : "border-border bg-input"
                                    }`}>
                                <TextInput
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.mutedForeground}
                                    secureTextEntry={!showPassword}
                                    className="flex-1 font-sans-medium text-base text-foreground"
                                    style={{ textAlign: "right" }}
                                />
                                <Pressable
                                    onPress={() => setShowPassword(!showPassword)}
                                    className="p-2">
                                    <Ionicons
                                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                                        size={22}
                                        color={colors.mutedForeground}
                                    />
                                </Pressable>
                            </View>
                            {errors.password ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{ textAlign: "right" }}>
                                    {errors.password}
                                </Text>
                            ) : null}
                        </View>

                        {/* حقل تأكيد كلمة المرور */}
                        <View className="mt-4">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{ textAlign: "right" }}>
                                تأكيد كلمة المرور
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${errors.confirmPassword
                                        ? "border-error bg-error-muted"
                                        : "border-border bg-input"
                                    }`}>
                                <TextInput
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.mutedForeground}
                                    secureTextEntry={!showConfirmPassword}
                                    className="flex-1 font-sans-medium text-base text-foreground"
                                    style={{ textAlign: "right" }}
                                />
                                <Pressable
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="p-2">
                                    <Ionicons
                                        name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
                                        size={22}
                                        color={colors.mutedForeground}
                                    />
                                </Pressable>
                            </View>
                            {errors.confirmPassword ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{ textAlign: "right" }}>
                                    {errors.confirmPassword}
                                </Text>
                            ) : null}
                        </View>

                        {/* زر الحفظ */}
                        <Pressable
                            disabled={isPending}
                            onPress={handleReset}
                            className={`mt-6 h-14 w-full items-center justify-center rounded-2xl bg-primary shadow-md ${isPending ? "opacity-70" : ""
                                }`}>
                            {isPending ? (
                                <ActivityIndicator size="small" color={colors.primaryForeground} />
                            ) : (
                                <Text className="font-sans-bold text-base text-primary-foreground">
                                    حفظ كلمة المرور الجديدة
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </SafeAreaView>
            </ScrollView>
        </View>
    );
};

export default ResetPasswordScreen;
