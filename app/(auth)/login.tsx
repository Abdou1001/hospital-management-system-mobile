import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { styled } from "nativewind";
import { useState } from "react";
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
import { useLogin } from "@/hooks/auth/useLogin";
import { useOnlineGuard } from "@/hooks/shared/useOnlineGuard";
import { toast } from "@/lib/toast";
import { useSemanticColors } from "@/constants/semantic-colors";
import { loginSchema } from "@/validation/auth/schemas/login.schema";

const SafeAreaView = styled(RNSafeAreaView);

const LoginScreen = () => {
    const router = useRouter();
    // hooks
    const colors = useSemanticColors();
    const { mutate: loginMutate, isPending } = useLogin();
    const { checkOnline } = useOnlineGuard();

    // حالة المدخلات
    const [loginInput, setLoginInput] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // الأخطاء
    const [errors, setErrors] = useState<{
        login?: string;
        password?: string;
        general?: string;
    }>({});

    const handleLogin = () => {
        if (!checkOnline()) return;
        setErrors({});

        // التحقق باستخدام Zod schema
        const validation = loginSchema.safeParse({
            login: loginInput,
            password: password,
        });

        if (!validation.success) {
            const fieldErrors = validation.error.flatten().fieldErrors;
            const loginErr = fieldErrors.login?.[0];
            const passErr = fieldErrors.password?.[0];

            setErrors({
                login: loginErr,
                password: passErr,
            });

            toast.error(
                loginErr ||
                passErr ||
                "يرجى كتابة رقم الهاتف / البريد وكلمة المرور بشكل صحيح",
            );
            return;
        }

        // إرسال البيانات للباك إند: { login, password }
        loginMutate(
            {
                login: loginInput.trim(),
                password: password,
            },
            {
                onSuccess: () => {
                    router.replace("/(tabs)");
                },
            },
        );
    };

    return (
        <View className="flex-1 bg-background">
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                onScroll={Keyboard.dismiss}>
                {/* الهيدر العلوي المزخرف بالشعار */}
                <AuthHeader />

                {/* كارت فورم تسجيل الدخول */}
                <SafeAreaView className="flex-1 px-6 -mt-8 pb-10">
                    <View className="w-full rounded-3xl border border-border bg-card p-6 shadow-sm">
                        {/* العنوان */}
                        <Text
                            className="font-sans-bold text-2xl text-foreground"
                            style={{ textAlign: "right" }}>
                            تسجيل الدخول
                        </Text>

                        <Text
                            className="mt-1.5 font-sans-medium text-sm text-muted-foreground"
                            style={{ textAlign: "right" }}>
                            يرجى إدخال رقم الهاتف أو البريد الإلكتروني للمتابعة
                        </Text>

                        {/* خطأ عام إن وجد */}
                        {errors.general ? (
                            <View className="mt-4 rounded-2xl bg-error-muted p-3">
                                <Text className="text-center font-sans-medium text-xs text-error">
                                    {errors.general}
                                </Text>
                            </View>
                        ) : null}

                        {/* حقل 1: رقم الهاتف أو البريد الإلكتروني */}
                        <View className="mt-6">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{ textAlign: "right" }}>
                                رقم الهاتف أو البريد الإلكتروني
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${errors.login
                                        ? "border-error bg-error-muted"
                                        : "border-border bg-input"
                                    }`}>
                                <TextInput
                                    value={loginInput}
                                    onChangeText={setLoginInput}
                                    placeholder="أدخل رقم الهاتف أو البريد الإلكتروني"
                                    placeholderTextColor={colors.mutedForeground}
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    className="flex-1 font-sans-medium text-base text-foreground"
                                    style={{ textAlign: "right" }}
                                />
                            </View>
                            {errors.login ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{ textAlign: "right" }}>
                                    {errors.login}
                                </Text>
                            ) : null}
                        </View>

                        {/* حقل 2: كلمة المرور */}
                        <View className="mt-4">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{ textAlign: "right" }}>
                                كلمة المرور
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${errors.password
                                        ? "border-error bg-error-muted"
                                        : "border-border bg-input"
                                    }`}>
                                <TextInput
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.mutedForeground}
                                    secureTextEntry={!showPassword}
                                    className="flex-1 font-sans-medium text-base text-foreground"
                                    style={{ textAlign: "right" }}
                                />
                                {/* زر إظهار/إخفاء كلمة المرور بأيقونة العين */}
                                <Pressable
                                    onPress={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="p-2">
                                    <Ionicons
                                        name={
                                            showPassword
                                                ? "eye-outline"
                                                : "eye-off-outline"
                                        }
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

                        {/* زر نسيان كلمة السر */}
                        <View className="mt-3 flex-row-reverse justify-start">
                            <Pressable
                                onPress={() =>
                                    router.push("/(auth)/forget-password" as any)
                                }>
                                <Text className="font-sans-bold text-xs text-primary">
                                    نسيان كلمة السر؟
                                </Text>
                            </Pressable>
                        </View>

                        {/* زر تسجيل الدخول */}
                        <Pressable
                            disabled={isPending}
                            onPress={handleLogin}
                            className={`mt-6 h-14 w-full items-center justify-center rounded-2xl bg-primary shadow-md ${isPending ? "opacity-70" : ""
                                }`}>
                            {isPending ? (
                                <ActivityIndicator
                                    size="small"
                                    color={colors.primaryForeground}
                                />
                            ) : (
                                <Text className="font-sans-bold text-base text-primary-foreground">
                                    تسجيل الدخول
                                </Text>
                            )}
                        </Pressable>

                        {/* فاصل وتوقيع إنشاء حساب جديد */}
                        <View className="mt-8 pt-6 border-t border-border items-center">
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                ليس لديك حساب بعد؟
                            </Text>

                            {/* زر تسجيل حساب جديد بارز للمستخدمين الجدد */}
                            <Pressable
                                onPress={() =>
                                    router.push("/(auth)/register" as any)
                                }
                                className="mt-3 h-13 w-full items-center justify-center rounded-2xl border-2 border-primary bg-transparent py-2">
                                <Text className="font-sans-bold text-sm text-primary">
                                    تسجيل حساب جديد
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </SafeAreaView>
            </ScrollView>
        </View>
    );
};

export default LoginScreen;
