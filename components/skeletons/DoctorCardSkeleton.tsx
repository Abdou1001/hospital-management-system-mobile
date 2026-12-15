import React from "react";
import {View} from "react-native";
import SkeletonWrapper from "./SkeletonWrapper";

interface DoctorCardSkeletonProps {
    count?: number;
}

const Block = ({className}: {className: string}) => <View className={`bg-foreground ${className}`}/>;

const SingleDoctorSkeleton = () => (
    <View className="mt-3 w-full overflow-hidden rounded-3xl border border-border bg-card p-3.5">
        <View className="flex-row-reverse items-start">
            <Block className="h-[120px] w-[105px] rounded-2xl"/>
            <View className="mr-3 flex-1">
                <Block className="mb-2.5 h-[18px] w-3/4 self-end rounded-md"/>
                <Block className="mb-2.5 h-[22px] w-[90px] self-end rounded-full"/>
                <View className="mb-2 flex-row-reverse gap-1.5">
                    <Block className="h-[18px] w-[60px] rounded-md"/>
                    <Block className="h-[18px] w-[70px] rounded-md"/>
                </View>
                <Block className="h-3.5 w-1/2 self-end rounded"/>
            </View>
        </View>
        <View className="mt-3 gap-1.5">
            <Block className="h-3 w-full rounded"/>
            <Block className="h-3 w-[70%] self-end rounded"/>
        </View>
        <Block className="mt-3 h-[42px] w-full rounded-2xl"/>
    </View>
);

export const DoctorCardSkeleton: React.FC<DoctorCardSkeletonProps> = ({count = 1}) => {
    const items = Array.from({length: count});

    return (
        <View className="w-full gap-4">
            {items.map((_, index) => <SkeletonWrapper key={index}><SingleDoctorSkeleton/></SkeletonWrapper>)}
        </View>
    );
};

export default DoctorCardSkeleton;
