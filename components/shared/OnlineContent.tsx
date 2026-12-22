import type {PropsWithChildren} from "react";
import {Text, View} from "react-native";
import {useNetworkStore} from "@/store/network.store";

// Unmount private cards, including any receipt or edit modal, while offline.
export default function OnlineContent({children}: PropsWithChildren) {
    const online = useNetworkStore((state) => state.isOnline);
    if (online) return <>{children}</>;
    return (
        <View className="my-4 items-center rounded-2xl border border-border bg-card p-5">
            <Text className="text-center font-sans-medium text-foreground">
                اتصل بالإنترنت لعرض هذه البيانات.
            </Text>
        </View>
    );
}
