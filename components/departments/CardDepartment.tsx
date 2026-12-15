import {useRouter} from "expo-router";
import React from "react";
import CachedImage from "@/components/shared/CachedImage";
import {icons} from "@/constants/icons";
import {
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export interface CardDepartmentProps {
    id?: string | number;
    name: string;
    image: any;
    imageCacheKey?: string;
    onPress?: () => void;
    className?: string;
}

const CardDepartment: React.FC<CardDepartmentProps> = ({
    id,
    name,
    image,
    imageCacheKey,
    onPress,
    className = "",
}) => {
    const router = useRouter();
    const handlePress = () => {
        if (onPress) {
            onPress();
        } else if (id) {
            router.push(`/department/${id}` as any);
        }
    };

    return (
        <TouchableOpacity
            activeOpacity={0.75}
            onPress={handlePress}
            className={`w-[30%] items-center justify-center rounded-2xl border border-border bg-card px-1 py-3.5 shadow-sm ${className}`}>
            <View className="w-15 h-15 items-center justify-center mb-2">
                <CachedImage
                    source={image}
                    cacheKey={imageCacheKey}
                    fallbackSource={icons.logo}
                    className="size-14"
                    contentFit="contain"
                />
            </View>
            <Text
                numberOfLines={1}
                className="mt-1 text-center font-sans-bold text-sm text-foreground">
                {name}
            </Text>
        </TouchableOpacity>
    );
};

export default CardDepartment;
