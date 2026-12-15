import React from "react";
import {View} from "react-native";
import SkeletonWrapper from "./SkeletonWrapper";

interface HomeAdsSkeletonProps {
    width?: number;
    height?: number;
}

export const HomeAdsSkeleton: React.FC<HomeAdsSkeletonProps> = ({width, height = 160}) => (
    <View className="mt-3 w-full">
        <SkeletonWrapper>
            <View className="w-full">
                <View className="w-full rounded-3xl bg-foreground" style={{width: width || "100%", height}}/>
                <View className="mt-3 flex-row items-center justify-center gap-2">
                    <View className="h-2 w-5 rounded bg-foreground"/>
                    <View className="size-2 rounded bg-foreground"/>
                    <View className="size-2 rounded bg-foreground"/>
                </View>
            </View>
        </SkeletonWrapper>
    </View>
);

export default HomeAdsSkeleton;
