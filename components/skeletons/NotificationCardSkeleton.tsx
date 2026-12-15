import React from "react";
import {View} from "react-native";
import SkeletonWrapper from "./SkeletonWrapper";

interface NotificationCardSkeletonProps {
    count?: number;
}

const Block = ({className}: {className: string}) => <View className={`bg-foreground ${className}`}/>;

const SingleNotificationSkeleton = () => (
    <View className="mb-3 w-full rounded-3xl border border-border bg-card p-4">
        <View className="flex-row-reverse items-start gap-3.5">
            <Block className="size-12 shrink-0 rounded-2xl"/>
            <View className="flex-1">
                <View className="mb-2 flex-row-reverse items-center justify-between">
                    <Block className="h-[18px] w-[55px] rounded-full"/>
                    <Block className="h-3 w-[65px] rounded"/>
                </View>
                <Block className="mb-2 h-4 w-[85%] self-end rounded"/>
                <Block className="mb-1.5 h-3 w-full rounded"/>
                <Block className="h-3 w-[70%] self-end rounded"/>
            </View>
        </View>
    </View>
);

export const NotificationCardSkeleton: React.FC<NotificationCardSkeletonProps> = ({count = 5}) => {
    const items = Array.from({length: count});

    return <View className="w-full">{items.map((_, index) => <SkeletonWrapper key={index}><SingleNotificationSkeleton/></SkeletonWrapper>)}</View>;
};

export default NotificationCardSkeleton;
