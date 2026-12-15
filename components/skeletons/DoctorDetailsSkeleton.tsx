import React from "react";
import {View} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
import SkeletonWrapper from "./SkeletonWrapper";

const SafeAreaView = styled(RNSafeAreaView);
const Block = ({className}: {className: string}) => <View className={`bg-foreground ${className}`}/>;

export const DoctorDetailsSkeleton: React.FC = () => (
    <View className="flex-1 bg-background">
        <SafeAreaView className="flex-1 p-5 pb-28">
            <SkeletonWrapper>
                <View>
                    <View className="mb-4 flex-row items-center justify-between"><Block className="size-10 rounded-full"/><Block className="h-[22px] w-[120px] rounded-md"/><View className="w-10"/></View>
                    <View className="mb-4 overflow-hidden rounded-3xl border border-border bg-card p-4">
                        <View className="flex-row-reverse items-center gap-4"><Block className="h-32 w-28 rounded-2xl"/><View className="flex-1"><Block className="mb-2 h-[22px] w-[80%] self-end rounded-md"/><Block className="mb-2.5 h-[18px] w-20 self-end rounded-full"/><Block className="mb-2 h-[22px] w-[90px] self-end rounded-full"/><Block className="h-3.5 w-[70%] self-end rounded"/></View></View>
                    </View>
                    <View className="mb-4 rounded-3xl border border-border bg-card p-5"><Block className="mb-3 h-[18px] w-[110px] self-end rounded-md"/><Block className="mb-2 h-3 w-full rounded"/><Block className="mb-2 h-3 w-[90%] self-end rounded"/><Block className="h-3 w-[65%] self-end rounded"/></View>
                    <View className="rounded-3xl border border-border bg-card p-5"><Block className="mb-3 h-[18px] w-[100px] self-end rounded-md"/><View className="gap-2.5">{[1, 2, 3].map((item) => <Block key={item} className="h-12 w-full rounded-2xl"/>)}</View></View>
                </View>
            </SkeletonWrapper>
        </SafeAreaView>
        <View className="absolute bottom-0 left-0 right-0 border-t border-border bg-card p-4 px-5">
            <SkeletonWrapper><View className="flex-row-reverse items-center justify-between"><Block className="h-9 w-[100px] rounded-lg"/><Block className="h-12 w-[140px] rounded-2xl"/></View></SkeletonWrapper>
        </View>
    </View>
);

export default DoctorDetailsSkeleton;
