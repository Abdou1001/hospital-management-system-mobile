import React from "react";
import {View} from "react-native";
import SkeletonWrapper from "./SkeletonWrapper";

interface DepartmentCardSkeletonProps {
    count?: number;
}

const Block = ({className}: {className: string}) => <View className={`bg-foreground ${className}`}/>;

const SingleDepartmentSkeleton = () => (
    <View className="w-[30%] items-center justify-center rounded-2xl border border-border bg-card px-1 py-3.5">
        <Block className="mb-2 size-[46px] rounded-xl"/>
        <Block className="h-2.5 w-3/4 rounded"/>
    </View>
);

export const DepartmentCardSkeleton: React.FC<DepartmentCardSkeletonProps> = ({count = 6}) => {
    const items = Array.from({length: count});

    return (
        <View className="w-full">
            <SkeletonWrapper>
                <View className="flex-row-reverse flex-wrap justify-between gap-y-4">
                    {items.map((_, index) => <SingleDepartmentSkeleton key={index}/>) }
                </View>
            </SkeletonWrapper>
        </View>
    );
};

export default DepartmentCardSkeleton;
