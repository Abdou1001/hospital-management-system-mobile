import {FormScrollView} from "@/components/ui/FormScrollView";
import {Ionicons} from "@expo/vector-icons";
import {useRouter} from "expo-router";
import {styled} from "nativewind";
import {useRef, useState} from "react";
import {
    ActivityIndicator,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";

import AuthHeader from "@/components/shared/AuthHeader";
import {DatePickerInput} from "@/components/ui/DatePickerInput";
import {useRegister} from "@/hooks/auth/useRegister";
import {toast} from "@/lib/toast";
import {useSemanticColors} from "@/constants/semantic-colors";
import {registerSchema} from "@/validation/auth/schemas/register.schema";

const SafeAreaView = styled(RNSafeAreaView);

const RegisterScreen = () => {
    const router = useRouter();
    const colors = useSemanticColors();
    const {mutate: registerMutate, isPending, error, variables} = useRegister();
    const submitting = useRef(false);

    // حالة المدخلات
    const [fullName, setFullName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [email, setEmail] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [gender, setGender] = useState<"ذكر" | "أنثى">("ذكر");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // إظهار/إخفاء كلمة المرور
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // الأخطاء
    const [errors, setErrors] = useState<Record<string, string>>({});

    const showVerification = (phone: string) => {
        router.push({
            pathname: "/(auth)/verify-phone",
            params: {phone_number: phone},
        });
    };

    const canEnterCode = error && !error.isOfflineBlocked &&
        (!error.response || error.response.status >= 500) &&
        variables?.phone_number === phoneNumber.trim();

    const handleRegister = () => {
        if (submitting.current) return;
        setErrors({});

        // تحضير البيانات المطلوبة
        const payload = {
            full_name: fullName.trim(),
            phone_number: phoneNumber.trim(),
            email: email.trim(),
            date_of_birth: dateOfBirth.trim(),
            gender: gender,
            password: password,
            confirmPassword: confirmPassword,
        };

        // التحقق باستخدام Zod schema
        const validation = registerSchema.safeParse(payload);

        if (!validation.success) {
            const fieldErrors = validation.error.flatten().fieldErrors;
            const newErrors: Record<string, string> = {};

            Object.keys(fieldErrors).forEach((key) => {
                const msg = fieldErrors[key as keyof typeof fieldErrors]?.[0];
                if (msg) newErrors[key] = msg;
            });

            setErrors(newErrors);

            const firstMsg = Object.values(newErrors)[0];
            toast.error(
                firstMsg || "يرجى التأكد من ملء كافة البيانات بشكل صحيح",
            );
            return;
        }

        submitting.current = true;
        registerMutate(validation.data, {
            onSettled: () => { submitting.current = false; },
            onSuccess: () => showVerification(validation.data.phone_number),
        });
    };

    return (
        <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
            <FormScrollView>
                {/* الهيدر العلوي المزخرف بالشعار */}
                <AuthHeader />

                {/* كارت فورم إنشاء الحساب */}
                <SafeAreaView edges={["top", "left", "right"]} className="grow px-6 -mt-8 pb-10">
                    <View className="w-full rounded-3xl border border-border bg-card p-6 shadow-sm">
                        {/* العنوان */}
                        <Text
                            className="font-sans-bold text-2xl text-foreground"
                            style={{textAlign: "right"}}>
                            إنشاء حساب جديد
                        </Text>

                        <Text
                            className="mt-1.5 font-sans-medium text-sm text-muted-foreground"
                            style={{textAlign: "right"}}>
                            يرجى أدخال البيانات التالية لإنشاء حسابك
                        </Text>

                        {/* حقل 1: الاسم الكامل */}
                        <View className="mt-5">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{textAlign: "right"}}>
                                الاسم الكامل (الاسم الرباعي)
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                    errors.full_name ? "border-error bg-error-muted" : "border-border bg-input"
                                }`}>
                                <TextInput
                                    value={fullName}
                                    onChangeText={setFullName}
                                    placeholder="أدخل الاسم الكامل"
                                    placeholderTextColor={colors.mutedForeground}
                                    className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                    style={{textAlign: "right"}}
                                />
                            </View>
                            {errors.full_name ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{textAlign: "right"}}>
                                    {errors.full_name}
                                </Text>
                            ) : null}
                        </View>

                        {/* حقل 2: رقم الهاتف */}
                        <View className="mt-4">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{textAlign: "right"}}>
                                رقم الهاتف
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                    errors.phone_number ? "border-error bg-error-muted" : "border-border bg-input"
                                }`}>
                                <TextInput
                                    value={phoneNumber}
                                    onChangeText={setPhoneNumber}
                                    placeholder="7xxxxxxxx"
                                    placeholderTextColor={colors.mutedForeground}
                                    keyboardType="phone-pad"
                                    className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                    style={{textAlign: "right"}}
                                />
                            </View>
                            {errors.phone_number ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{textAlign: "right"}}>
                                    {errors.phone_number}
                                </Text>
                            ) : null}
                        </View>

                        {/* حقل 3: البريد الإلكتروني (اختياري) */}
                        <View className="mt-4">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{textAlign: "right"}}>
                                البريد الإلكتروني (اختياري)
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                    errors.email ? "border-error bg-error-muted" : "border-border bg-input"
                                }`}>
                                <TextInput
                                    value={email}
                                    onChangeText={setEmail}
                                    placeholder="example@domain.com"
                                    placeholderTextColor={colors.mutedForeground}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                    style={{textAlign: "right"}}
                                />
                            </View>
                            {errors.email ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{textAlign: "right"}}>
                                    {errors.email}
                                </Text>
                            ) : null}
                        </View>

                        {/* حقل 4: تاريخ الميلاد والنوع (في صف واحد) */}
                        <View className="mt-4 flex-row-reverse space-x-3 space-x-reverse justify-between items-start">
                            {/* تاريخ الميلاد */}
                            <View className="flex-1">
                                <DatePickerInput
                                    label="تاريخ الميلاد"
                                    value={dateOfBirth}
                                    onChange={setDateOfBirth}
                                    placeholder="اختر التاريخ"
                                    error={errors.date_of_birth}
                                />
                            </View>

                            {/* النوع */}
                            <View className="flex-1">
                                <Text
                                    className="mb-2 font-sans-bold text-sm text-foreground"
                                    style={{textAlign: "right"}}>
                                    النوع
                                </Text>
                                <View className="h-14 w-full flex-row rounded-2xl bg-muted p-1 border border-border">
                                    <Pressable
                                        onPress={() => setGender("أنثى")}
                                        className={`flex-1 items-center justify-center rounded-xl ${
                                            gender === "أنثى"
                                                ? "bg-primary shadow-sm"
                                                : "bg-transparent"
                                        }`}>
                                        <Text
                                            className={`font-sans-bold text-sm ${
                                                gender === "أنثى" ? "text-primary-foreground" : "text-muted-foreground"
                                            }`}>
                                            أنثى
                                        </Text>
                                    </Pressable>
                                    <Pressable
                                        onPress={() => setGender("ذكر")}
                                        className={`flex-1 items-center justify-center rounded-xl ${
                                            gender === "ذكر"
                                                ? "bg-primary shadow-sm"
                                                : "bg-transparent"
                                        }`}>
                                        <Text
                                            className={`font-sans-bold text-sm ${
                                                gender === "ذكر" ? "text-primary-foreground" : "text-muted-foreground"
                                            }`}>
                                            ذكر
                                        </Text>
                                    </Pressable>
                                </View>
                                {errors.gender ? (
                                    <Text
                                        className="mt-1 font-sans-medium text-xs text-error"
                                        style={{textAlign: "right"}}>
                                        {errors.gender}
                                    </Text>
                                ) : null}
                            </View>
                        </View>

                        {/* حقل 5: كلمة المرور */}
                        <View className="mt-4">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{textAlign: "right"}}>
                                كلمة المرور
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                    errors.password ? "border-error bg-error-muted" : "border-border bg-input"
                                }`}>
                                <TextInput
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.mutedForeground}
                                    secureTextEntry={!showPassword}
                                    className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                    style={{textAlign: "right"}}
                                />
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
                                    style={{textAlign: "right"}}>
                                    {errors.password}
                                </Text>
                            ) : null}
                        </View>

                        {/* حقل 6: تأكيد كلمة المرور */}
                        <View className="mt-4">
                            <Text
                                className="mb-2 font-sans-bold text-sm text-foreground"
                                style={{textAlign: "right"}}>
                                تأكيد كلمة المرور
                            </Text>
                            <View
                                className={`h-14 w-full flex-row-reverse items-center rounded-2xl border px-4 ${
                                    errors.confirmPassword ? "border-error bg-error-muted" : "border-border bg-input"
                                }`}>
                                <TextInput
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.mutedForeground}
                                    secureTextEntry={!showConfirmPassword}
                                    className="flex-1 android:h-14 font-sans-medium text-base text-foreground"
                                    style={{textAlign: "right"}}
                                />
                                <Pressable
                                    onPress={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword,
                                        )
                                    }
                                    className="p-2">
                                    <Ionicons
                                        name={
                                            showConfirmPassword
                                                ? "eye-outline"
                                                : "eye-off-outline"
                                        }
                                        size={22}
                                        color={colors.mutedForeground}
                                    />
                                </Pressable>
                            </View>
                            {errors.confirmPassword ? (
                                <Text
                                    className="mt-1 font-sans-medium text-xs text-error"
                                    style={{textAlign: "right"}}>
                                    {errors.confirmPassword}
                                </Text>
                            ) : null}
                        </View>

                        {canEnterCode && (
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => showVerification(phoneNumber.trim())}
                                className="mt-5 items-center rounded-2xl border border-primary py-3">
                                <Text className="font-sans-bold text-sm text-primary">
                                    وصلني رمز التحقق، أريد إدخاله
                                </Text>
                            </Pressable>
                        )}

                        {/* زر إنشاء حساب جديد */}
                        <Pressable
                            disabled={isPending}
                            onPress={handleRegister}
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
                                    إنشاء حساب جديد
                                </Text>
                            )}
                        </Pressable>

                        {/* فاصل والعودة لتسجيل الدخول */}
                        <View className="mt-6 pt-5 border-t border-border items-center">
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                لديك حساب بالفعل؟
                            </Text>

                            <Pressable
                                onPress={() =>
                                    router.push("/(auth)/login" as any)
                                }
                                className="mt-3 h-13 w-full items-center justify-center rounded-2xl border-2 border-primary bg-transparent py-3.5">
                                <Text className="font-sans-bold text-sm text-primary">
                                    تسجيل الدخول
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </SafeAreaView>
            </FormScrollView>
        </SafeAreaView>
    );
};

export default RegisterScreen;
