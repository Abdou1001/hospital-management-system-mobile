import {Ionicons} from "@expo/vector-icons";
import {useRouter} from "expo-router";
import {styled} from "nativewind";
import React, {useState} from "react";
import {
    ActivityIndicator,
    Keyboard,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";

import AuthHeader from "@/components/shared/AuthHeader";
import {useForgetPassword} from "@/hooks/auth/useForgetPassword";
import {toast} from "@/lib/toast";
import {useSemanticColors} from "@/constants/semantic-colors";

const SafeAreaView = styled(RNSafeAreaView);

const ForgetPasswordScreen = () => {
    const router = useRouter();
    const colors = useSemanticColors();
    const {mutate: forgetPasswordMutate, isPending} = useForgetPassword();

    const [phoneNumber, setPhoneNumber] = useState("");
    const [error, setError] = useState<string | null>(null);

    // submit
    const handleSubmit = () => {
        setError(null);
        const cleaned = phoneNumber.trim();

        if (!cleaned) {
            setError("يرجى إدخال رقم الهاتف");
            toast.error("يرجى إدخال رقم الهاتف");
            return;
        }

        if (!/^[0-9]{9,15}$/.test(cleaned)) {
            setError("يرجى إدخال رقم هاتف صحيح");
            toast.error("رقم الهاتف غير صحيح");
            return;
        }

        forgetPasswordMutate(
            {phone_number: cleaned},
            {
                onSuccess: () => {
                    router.push({
                        pathname: "/(auth)/verify-reset-code",
                        params: {phone_number: cleaned},
                    } as any);
                },
            },
        );
    };

    return (
        <View className="flex-1 bg-background">
            <ScrollView
                contentContainerStyle={{flexGrow: 1}}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                onScroll={Keyboard.dismiss}>
                {/* الهيدر العلوي المزخرف بالشعار */}
                <AuthHeader title="نسيان كلمة السر" />

                {/* كارت الفورم */}
                <SafeAreaView className="flex-1 px-6 -mt-8 pb-50">
                    <View className="w-full rounded-3xl border border-border bg-card p-6 shadow-sm">
                        {/* العنوان */}
                        <Text
                            className="font-sans-bold text-2xl text-foreground"
                            style={{textAlign: "right"}}>
                            نسيت كلمة السر؟
                        </Text>

                        <Text
                            className="mt-2 font-sans-medium text-sm leading-6 text-muted-foreground"
                            style={{textAlign: "right"}}>
                            أدخل رقم هاتفك المسجل وسنرسل لك رمز إعادة تعيين كلمة
                            السر
                        </Text>

                        {/* أيقونة توضيحية */}
                        <View className="my-6 items-center">
                            <View className="size-20 items-center justify-center rounded-full bg-secondary-muted border-2 border-secondary">
                                <Ionicons
                                    name="lock-open-outline"
                                    size={38}
                                    color={colors.secondary}
                                />
                            </View>
                        </View>

                        {/* حقل رقم الهاتف */}
                        <View>
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{textAlign: "right"}}>
                                رقم الهاتف
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                    error ? "border-error bg-error-muted" : "border-border bg-input"
                                }`}>
                                <TextInput
                                    value={phoneNumber}
                                    onChangeText={setPhoneNumber}
                                    placeholder="7xxxxxxxx"
                                    placeholderTextColor={colors.mutedForeground}
                                    keyboardType="phone-pad"
                                    className="flex-1 font-sans-medium text-base text-foreground"
                                    style={{textAlign: "right"}}
                                />
                                <Ionicons
                                    name="phone-portrait-outline"
                                    size={20}
                                    color={colors.mutedForeground}
                                />
                            </View>
                            {error ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{textAlign: "right"}}>
                                    {error}
                                </Text>
                            ) : null}
                        </View>

                        {/* زر الإرسال */}
                        <Pressable
                            disabled={isPending}
                            onPress={handleSubmit}
                            className={`mt-6 h-14 w-full items-center justify-center rounded-2xl bg-primary shadow-md ${
                                isPending ? "opacity-70" : ""
                            }`}>
                            {isPending ? (
                                <ActivityIndicator
                                    size="small"
                                    color={colors.primaryForeground}
                                />
                            ) : (
                                <Text className="font-sans-bold text-base text-primary-foreground">
                                    إرسال رمز التحقق
                                </Text>
                            )}
                        </Pressable>

                        {/* العودة لتسجيل الدخول */}
                        <View className="mt-6 pt-5 border-t border-border items-center">
                            <Pressable
                                onPress={() => router.back()}
                                className="flex-row-reverse items-center gap-2">
                                <Ionicons
                                    name="arrow-back-outline"
                                    size={16}
                                    color={colors.mutedForeground}
                                />
                                <Text className="font-sans-bold text-sm text-muted-foreground">
                                    العودة لتسجيل الدخول
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </SafeAreaView>
            </ScrollView>
        </View>
    );
};

export default ForgetPasswordScreen;
