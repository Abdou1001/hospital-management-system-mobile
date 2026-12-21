import {spacing} from "@/constants/theme";
import type {PropsWithChildren} from "react";
import {Platform, View} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";

// A sibling of the scroll view, so the actual button height (including
// wrapped text) is reserved even when the user changes the system font size.
export function DoctorActionBar({insideTabs, children}: PropsWithChildren<{insideTabs: boolean}>) {
    const insets = useSafeAreaInsets();
    const bottom = insideTabs ? 0 : insets.bottom;
    const paddingBottom = Platform.OS === "android"
        ? bottom + spacing[3]
        : Math.max(bottom, spacing[3]);

    return (
        <View className="border-t border-border bg-card px-5 pt-3 shadow-lg" style={{paddingBottom}}>
            {children}
        </View>
    );
}
