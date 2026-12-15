import Icon from "@/components/ui/icons/Icon";
import { icons } from "@/constants/icons";
import {useSemanticColors} from "@/constants/semantic-colors";
import { Ionicons } from "@expo/vector-icons";
import React, { memo } from "react";
import {
    ActivityIndicator,
    Keyboard,
    Pressable,
    TextInput,
    View,
} from "react-native";

export interface SearchBarProps {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    onClear?: () => void;
    onSubmit?: () => void;
    isLoading?: boolean;
    autoFocus?: boolean;
    className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
    value = "",
    onChangeText,
    placeholder = "ابحث هنا...",
    onClear,
    onSubmit,
    isLoading = false,
    autoFocus = false,
    className = "",
}) => {
    const colors = useSemanticColors();
    const handleClear = () => {
        if (onChangeText) {
            onChangeText("");
        }
        if (onClear) {
            onClear();
        }
    };

    const handleSubmit = () => {
        Keyboard.dismiss();
        if (onSubmit) {
            onSubmit();
        }
    };

    return (
        <View className={`relative flex-row items-center my-2 ${className}`}>
            <TextInput
                value={value}
                onChangeText={onChangeText}
                onSubmitEditing={handleSubmit}
                returnKeyType="search"
                autoFocus={autoFocus}
                className="w-full rounded-2xl border border-border bg-input py-3.5 pl-12 pr-12 text-base font-sans-medium text-foreground focus:border-primary"
                style={{
                    textAlign: "right",
                }}
                placeholder={placeholder}
                placeholderTextColor={colors.mutedForeground}
            />

            {/* أيقونة البحث في اليمين */}
            <Pressable
                onPress={handleSubmit}
                className="absolute right-3.5 z-10 p-1 items-center justify-center">
                <Icon
                    icon={icons.SearchIcon}
                    size={22}
                    className="text-muted-foreground"
                    color={colors.mutedForeground}
                />
            </Pressable>

            {/* أيقونة مسح النص أو مؤشر التحميل في اليسار */}
            <View className="absolute left-3.5 z-10 flex-row items-center">
                {isLoading ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                ) : value.length > 0 ? (
                    <Pressable
                        onPress={handleClear}
                        hitSlop={8}
                        className="items-center justify-center rounded-full bg-muted p-1">
                        <Ionicons
                            name="close"
                            size={16}
                            color={colors.mutedForeground}
                        />
                    </Pressable>
                ) : null}
            </View>
        </View>
    );
};

export default memo(SearchBar);
