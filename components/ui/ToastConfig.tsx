import React from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ToastConfig, ToastConfigParams } from "react-native-toast-message";
import {useSemanticColors} from "@/constants/semantic-colors";

export type CustomToastType = "success" | "error" | "warning" | "info";

interface ToastStyleConfig {
    iconName: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    iconBackground: string;
    borderColor: string;
    indicatorColor: string;
}

const getToastStyles = (colors: ReturnType<typeof useSemanticColors>): Record<CustomToastType, ToastStyleConfig> => ({
    success: {
        iconName: "checkmark-circle",
        iconColor: colors.success,
        iconBackground: "bg-success-muted",
        borderColor: "border-success/30",
        indicatorColor: colors.success,
    },
    error: {
        iconName: "alert-circle",
        iconColor: colors.error,
        iconBackground: "bg-error-muted",
        borderColor: "border-error/30",
        indicatorColor: colors.error,
    },
    warning: {
        iconName: "warning",
        iconColor: colors.warning,
        iconBackground: "bg-warning-muted",
        borderColor: "border-warning/30",
        indicatorColor: colors.warning,
    },
    info: {
        iconName: "information-circle",
        iconColor: colors.info,
        iconBackground: "bg-info-muted",
        borderColor: "border-info/30",
        indicatorColor: colors.info,
    },
});

interface CustomToastProps extends ToastConfigParams<Record<string, unknown>> {
    type: CustomToastType;
}

export const CustomToast = ({
    text1,
    text2,
    onPress,
    hide,
    type,
}: CustomToastProps) => {
    const colors = useSemanticColors();
    const toastStyles = getToastStyles(colors);
    const styleConfig = toastStyles[type] || toastStyles.info;

    const handlePress = () => {
        if (onPress) {
            onPress();
        } else {
            hide();
        }
    };

    return (
        <Pressable
            onPress={handlePress}
            style={{
                elevation: 10,
                shadowColor: colors.shadow,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.2,
                shadowRadius: 12,
            }}
            className={`w-[92%] max-w-[420px] self-center my-2 flex-row-reverse items-center justify-between rounded-2xl border bg-card p-3.5 ${styleConfig.borderColor}`}>
            {/* Right side colored accent line */}
            <View
                style={{ backgroundColor: styleConfig.indicatorColor }}
                className="absolute right-0 top-3 bottom-3 w-1 rounded-l-full"
            />

            {/* Content Container (RTL: Icon on right, Text next to it) */}
            <View className="flex-1 flex-row-reverse items-center gap-3 pr-2">
                {/* Icon Badge */}
                <View
                    className={`w-10 h-10 rounded-xl items-center justify-center shrink-0 ${styleConfig.iconBackground}`}>
                    <Ionicons
                        name={styleConfig.iconName}
                        size={22}
                        color={styleConfig.iconColor}
                    />
                </View>

                {/* Text Details */}
                <View className="flex-1 justify-center">
                    {text1 ? (
                        <Text
                            className="font-sans-bold text-sm leading-5 text-foreground"
                            style={{ textAlign: "right" }}>
                            {text1}
                        </Text>
                    ) : null}
                    {text2 ? (
                        <Text
                            className="font-sans-medium text-xs leading-8 mt-0.5 text-muted-foreground"
                            style={{ textAlign: "right" }}>
                            {text2}
                        </Text>
                    ) : null}
                </View>
            </View>

            {/* Close Button on left */}
            <Pressable
                onPress={() => hide()}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                className="ml-1 items-center justify-center rounded-full bg-muted p-1.5 active:opacity-75">
                <Ionicons
                    name="close"
                    size={14}
                    color={colors.mutedForeground}
                />
            </Pressable>
        </Pressable>
    );
};

export const toastConfig: ToastConfig = {
    success: (props) => <CustomToast {...props} type="success" />,
    error: (props) => <CustomToast {...props} type="error" />,
    warning: (props) => <CustomToast {...props} type="warning" />,
    info: (props) => <CustomToast {...props} type="info" />,
};

export default toastConfig;
