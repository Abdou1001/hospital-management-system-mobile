import {useRouter} from "expo-router";
import React from "react";
import {Pressable, Text, View} from "react-native";

const LoginMessage = () => {
    const router = useRouter();

    const handleLogin = () => {
        router.push("/(auth)/login");
    };

    return (
        <View className="mt-8 items-center justify-center rounded-3xl border border-border bg-card px-6 py-8">
            {/* الرسالة */}
            <Text className="text-center text-lg font-sans-bold text-foreground">
                لابد من تسجيل الدخول لحجز موعد عند طبيب
            </Text>

            {/* وصف إضافي */}
            <Text className="mt-2 text-center text-sm font-sans-medium text-muted-foreground">
                سجل الدخول أولًا حتى تتمكن من حجز موعدك بسهولة
            </Text>

            {/* زر تسجيل الدخول */}
            <Pressable
                onPress={handleLogin}
                className="mt-5 w-full items-center justify-center rounded-xl bg-primary py-3.5 active:opacity-80">
                <Text className="text-base font-sans-bold text-primary-foreground">
                    تسجيل الدخول
                </Text>
            </Pressable>

            {/* زر تسجيل انشاء حساب */}
            <Pressable
                onPress={() => router.push("/(auth)/register")}
                className="mt-5 w-full items-center justify-center rounded-xl border-2 py-3.5 border-primary bg-transparent ">
                <Text className="text-base font-sans-bold text-primary">
                    إنشاء حساب جديد
                </Text>
            </Pressable>
        </View>
    );
};

export default LoginMessage;
