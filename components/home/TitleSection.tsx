import { Link } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import Icon, { IconProps } from "../ui/icons/Icon";
import { icons } from "@/constants/icons";
import { useSemanticColors } from "@/constants/semantic-colors";

export interface TitleSectionProps {
    title: string;
    path: any;
    icon?: IconProps["icon"];
}

const TitleSection: React.FC<TitleSectionProps> = ({
    title,
    path,
    icon,
}) => {
    const colors = useSemanticColors();
    return (
        <View className="mt-5 flex-row-reverse justify-between items-center">
            <View className="flex-row-reverse items-center justify-center gap-2">
                {icon && (
                    <Icon
                        icon={icon}
                        size={30}
                        className="text-primary"
                        color={colors.primary}
                    />
                )}
                <Text className="text-xl font-sans-bold mt-2 text-primary">
                    {title}
                </Text>
            </View>
            <View className="flex-row items-center justify-center">
                <Icon
                    icon={icons.leftArrow}
                    size={12}
                    style={{marginTop: 4}}
                    className="text-primary mt-2"
                    color={colors.primary}
                />
                <Link href={path} className="text-primary font-sans-bold text-xs mt-2">
                    عرض المزيد
                </Link>
            </View>
        </View>
    );
};

export default TitleSection;

