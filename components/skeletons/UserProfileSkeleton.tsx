import React from "react";
import {View} from "react-native";
import SkeletonWrapper from "./SkeletonWrapper";

export const UserProfileSkeleton: React.FC = () => (
    <View className="mb-5 w-full">
        <View className="mb-3 mr-1 h-3.5 w-[110px] self-end rounded bg-disabled" />
        <SkeletonWrapper>
            <View className="w-full rounded-3xl border border-border bg-card p-5 shadow-sm">
                <View className="mb-4 flex-row-reverse items-center gap-4 border-b border-border pb-4">
                    <View className="size-16 rounded-2xl bg-foreground" />
                    <View className="flex-1 items-end">
                        <View className="mb-2 h-5 w-[65%] rounded-md bg-foreground" />
                        <View className="flex-row-reverse gap-2">
                            <View className="h-5 w-[75px] rounded-full bg-foreground" />
                            <View className="h-5 w-[60px] rounded-full bg-foreground" />
                        </View>
                    </View>
                </View>

                {[1, 2, 3].map((item) => (
                    <View
                        key={item}
                        className={`flex-row-reverse items-center justify-between py-3 ${item < 3 ? "border-b border-border" : ""}`}>
                        <View className="h-3.5 w-[45%] rounded bg-foreground" />
                        <View className="size-7 rounded-lg bg-foreground" />
                    </View>
                ))}
            </View>
        </SkeletonWrapper>
    </View>
);

export default UserProfileSkeleton;
