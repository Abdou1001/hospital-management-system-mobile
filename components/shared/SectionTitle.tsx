import {useSemanticColors} from "@/constants/semantic-colors";
import React from "react";
import {Text, View} from "react-native";
import Icon, {IconProps} from "../ui/icons/Icon";

const SectionTitle = ({
    title,
    icon,
}: {
    title: string;
    icon?: IconProps["icon"];
}) => {
    const colors = useSemanticColors();
    return (
        <View className="flex-row-reverse items-center gap-2 mt-4">
            {icon && (
                <Icon
                    icon={icon}
                    size={30}
                    className="text-muted-foreground"
                    color={colors.mutedForeground}
                />
            )}
            <Text className="text-2xl font-sans-bold mt-2 text-primary">
                {title}
            </Text>
        </View>
    );
};

export default SectionTitle;
