import {spacing} from "@/constants/theme";
import type {PropsWithChildren} from "react";
import {KeyboardAvoidingView, Platform, ScrollView} from "react-native";

// Android's edge-to-edge window may stay full height when the IME opens.
// KeyboardAvoidingView accounts only for overlap with its current frame.
export function FormScrollView({children, nestedScrollEnabled}: PropsWithChildren<{nestedScrollEnabled?: boolean}>) {
    const form = (
        <ScrollView
            style={{flex: 1}}
            contentContainerStyle={{flexGrow: 1}}
            automaticallyAdjustKeyboardInsets
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={nestedScrollEnabled}>
            {children}
        </ScrollView>
    );

    if (Platform.OS !== "android") return form;
    return (
        // Leave a small gap between the focused field and the keyboard.
        <KeyboardAvoidingView style={{flex: 1}} behavior="padding" keyboardVerticalOffset={spacing[4]}>
            {form}
        </KeyboardAvoidingView>
    );
}
