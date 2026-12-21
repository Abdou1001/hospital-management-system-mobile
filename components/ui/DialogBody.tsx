import type {PropsWithChildren} from "react";
import {ScrollView, View} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {spacing} from "@/constants/theme";

// Center short dialogs, but let the last action scroll into view on small screens.
export function DialogBody({children, className}: PropsWithChildren<{className: string}>) {
    return (
        <View className={className}>
            <SafeAreaView style={{flex: 1}}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{
                        flexGrow: 1,
                        justifyContent: "center",
                        alignItems: "center",
                        paddingVertical: spacing[4],
                    }}>
                    {children}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
