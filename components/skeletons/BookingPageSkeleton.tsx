import React from "react";
import {StyleProp, View, ViewStyle} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import SkeletonWrapper from "./SkeletonWrapper";

const Block = ({className, style}: {className: string; style?: StyleProp<ViewStyle>}) => <View className={`bg-foreground ${className}`} style={style}/>;

export const BookingPageSkeleton: React.FC = () => (
    <View className="flex-1 bg-background">
        <SafeAreaView className="flex-1 p-5">
            <SkeletonWrapper>
                <View className="flex-1">
                    <View className="mb-4 flex-row items-center justify-between">
                        <Block className="size-10 rounded-full"/>
                        <Block className="h-[22px] w-[110px] rounded-md"/>
                        <View className="w-10"/>
                    </View>
                    <View className="mb-5 rounded-3xl border border-border bg-card p-4">
                        <View className="flex-row-reverse items-center gap-3.5">
                            <Block className="size-16 rounded-2xl"/>
                            <View className="flex-1"><Block className="mb-2 h-[18px] w-[70%] self-end rounded-md"/><Block className="h-3.5 w-[45%] self-end rounded"/></View>
                        </View>
                    </View>
                    <View className="rounded-3xl border border-border bg-card p-5">
                        {[100, 90, 80].map((width) => <View key={width} className="mb-4"><Block className="mb-2 h-3.5 rounded" style={{width}}/><Block className="h-[52px] w-full rounded-2xl"/></View>)}
                        <Block className="mt-2 h-[52px] w-full rounded-2xl"/>
                    </View>
                </View>
            </SkeletonWrapper>
        </SafeAreaView>
    </View>
);

export default BookingPageSkeleton;
