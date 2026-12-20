import SectionTitle from "@/components/shared/SectionTitle";
import AppSettingsSection from "@/components/settings/AppSettingsSection";
import GuestLoginCard from "@/components/settings/GuestLoginCard";
import HospitalInfoCard from "@/components/settings/HospitalInfoCard";
import LogoutButton from "@/components/settings/LogoutButton";
import DeleteAccountSheet from "@/components/settings/DeleteAccount";
import SettingsFooterLinks from "@/components/settings/SettingsFooterLinks";
import UserProfileCard from "@/components/settings/UserProfileCard";
import { UserProfileSkeleton } from "@/components/skeletons/UserProfileSkeleton";
import { icons } from "@/constants/icons";
import { components, spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/auth/useAuth";
import { useDeleteAccount } from "@/hooks/auth/useDeleteAccount";
import type { User } from "@/store/auth.store";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { styled } from "nativewind";
import React, { useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
import { useSemanticColors } from "@/constants/semantic-colors";

const SafeAreaView = styled(RNSafeAreaView);

function PatientDeletion({ user }: { user: User }) {
    const colors = useSemanticColors();
    const flow = useDeleteAccount(user);
    const [open, setOpen] = useState(false);

    if (!flow.eligible) {
        if (flow.eligibility.isError && flow.online) {
            return (
                <Pressable accessibilityRole="button" onPress={() => void flow.eligibility.refetch()}
                    className="mb-6 rounded-2xl border border-border bg-card p-3">
                    <Text className="text-center font-sans-medium text-error">
                        تعذر التحقق من أهلية حذف الحساب. اضغط لإعادة المحاولة.
                    </Text>
                </Pressable>
            );
        }
        return (
            <Text accessibilityLiveRegion="polite" className="mb-6 text-center font-sans-medium text-muted-foreground">
                {!flow.online ? "اتصل بالإنترنت للتحقق من إمكانية حذف الحساب."
                    : flow.eligibility.isLoading ? "جارٍ التحقق من أهلية حذف الحساب…"
                    : "الحذف الذاتي غير متاح لهذا الحساب."}
            </Text>
        );
    }

    return (
        <>
            <Pressable
                testID="settings-delete-account"
                accessibilityRole="button"
                accessibilityLabel="حذف الحساب"
                onPress={() => {
                    if (!flow.uncertain) flow.setMessage("");
                    setOpen(true);
                }}
                className="mb-6 h-14 w-full flex-row-reverse items-center justify-center gap-2 rounded-2xl bg-error active:opacity-80">
                <Ionicons name="trash-outline" size={21} color={colors.background} />
                <Text className="font-sans-bold text-base text-background">حذف الحساب</Text>
            </Pressable>
            {open && <DeleteAccountSheet flow={flow} onClose={() => setOpen(false)} />}
        </>
    );
}

const Settings = () => {
    const { user, role, isAuthenticated, isLoading } = useAuth();
    const { refetch, isRefetching } = useCurrentUser();
    const queryClient = useQueryClient();
    const colors = useSemanticColors();
    const insets = useSafeAreaInsets();
    // Keep the scrollable area above the floating AnimatedTabBar.
    const { height, horizontalInset } = components.tabBar;
    const tabBarSpace = height + Math.max(insets.bottom, horizontalInset);

    return (
        <SafeAreaView className="flex-1 bg-background" edges={["top", "left", "right"]}
            style={{ paddingBottom: tabBarSpace }}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: spacing[5], paddingTop: spacing[5] }}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={() => {
                            void refetch();
                            if (user?.user_id) void queryClient.invalidateQueries({
                                queryKey: ["delete-eligibility", user.user_id],
                            });
                        }}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }>
                {/* العنوان الرئيسي */}
                <SectionTitle title="الإعدادات" icon={icons.setting} />

                {/* 1. معلومات المستخدم أو دعوة تسجيل الدخول */}
                <View className="mt-4">
                    {isLoading ? (
                        <UserProfileSkeleton />
                    ) : isAuthenticated && user ? (
                        <UserProfileCard user={user} />
                    ) : (
                        <GuestLoginCard />
                    )}
                </View>

                {/* 2. معلومات عن المستشفى */}
                <HospitalInfoCard />

                {/* 3. الإعدادات الأخرى */}
                <AppSettingsSection />

                {/* 4. إجراءات الحساب */}
                {isAuthenticated && user && (
                    <>
                        <LogoutButton />
                        {role === "user" && !!user.user_id && (
                            <PatientDeletion key={user.user_id} user={user} />
                        )}
                    </>
                )}

                {/* 5. روابط من نحن وسياسة الاستخدام */}
                <SettingsFooterLinks />
            </ScrollView>
        </SafeAreaView>
    );
};

export default Settings;
