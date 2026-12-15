import React from "react";
import {View} from "react-native";
import SkeletonWrapper from "./SkeletonWrapper";

interface AppointmentCardSkeletonProps {
    count?: number;
}

const Block = ({className}: {className: string}) => <View className={`bg-foreground ${className}`}/>;

const SingleAppointmentSkeleton = () => (
    <View className="mb-4 w-full overflow-hidden rounded-3xl border border-border bg-card p-4">
        <View className="mb-3 flex-row-reverse justify-between">
            <Block className="h-6 w-[100px] rounded-full"/>
            <Block className="h-4 w-[60px] rounded"/>
        </View>
        <View className="flex-row-reverse items-start">
            <Block className="h-[105px] w-[90px] rounded-2xl"/>
            <View className="mr-3 flex-1">
                <Block className="mb-2 h-[18px] w-[80%] self-end rounded-md"/>
                <Block className="mb-2.5 h-3.5 w-[60%] self-end rounded"/>
                <Block className="mb-2.5 h-3 w-1/2 self-end rounded"/>
                <Block className="h-[26px] w-[90%] self-end rounded-lg"/>
            </View>
        </View>
        <View className="mt-3.5 flex-row-reverse items-center justify-between border-t border-border pt-2.5">
            <Block className="h-[30px] w-[90px] rounded-lg"/>
            <Block className="h-[30px] w-[80px] rounded-lg"/>
        </View>
    </View>
);

export const AppointmentCardSkeleton: React.FC<AppointmentCardSkeletonProps> = ({count = 3}) => {
    const items = Array.from({length: count});

    return <View className="w-full">{items.map((_, index) => <SkeletonWrapper key={index}><SingleAppointmentSkeleton/></SkeletonWrapper>)}</View>;
};

export default AppointmentCardSkeleton;
