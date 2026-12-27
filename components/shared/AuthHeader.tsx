import { useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { HospitalLogo, StyledImage } from "./AppImage";
import { icons } from "@/constants/icons";
import { useHopitalName } from "@/store/hospital.store";
import { useSemanticColors } from "@/constants/semantic-colors";
import { useThemeStore } from "@/store/theme.store";

interface AuthHeaderProps {
    title?: string;
    onBack?: () => void;
    showBack?: boolean;
}

const AuthHeader: React.FC<AuthHeaderProps> = ({
    title,
    onBack,
    showBack = true,
}) => {
    const router = useRouter();
    const { name } = useHopitalName();
    const colors = useSemanticColors();
    const isDark = useThemeStore((state) => state.isDark);

    const handleBack = () => {
        router.back();
    };

    return (
        <View className="h-100 w-full bg-primary items-center justify-center rounded-b-[40px] pt-8 px-5 relative shadow-md">
            {/* زر العودة */}
            {showBack && (
                <Pressable
                    onPress={handleBack}
                    className="size-10 items-center justify-center rounded-full absolute left-7 top-16 bg-card/80">
                    <StyledImage
                        source={icons.back}
                        className="size-5"
                        contentFit="contain"
                        cachePolicy="memory"
                        transition={0}
                        tintColor={isDark ? "#000000" : colors.foreground}
                    />
                </Pressable>
            )}

            {/* كارت الشعار */}
            <View className="h-28 w-28 items-center justify-center rounded-3xl bg-card p-3 shadow">
                <HospitalLogo className="size-full" />
            </View>

            {/* اسم المستشفى / العنوان */}
            <Text className="mt-3 font-sans-bold text-2xl text-primary-foreground tracking-wide p-2 text-center">
                {title || name}
            </Text>
        </View>
    );
};

export default AuthHeader;
