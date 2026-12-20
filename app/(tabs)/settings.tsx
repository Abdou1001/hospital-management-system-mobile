import SectionTitle from "@/components/shared/SectionTitle";
import AppSettingsSection from "@/components/settings/AppSettingsSection";
import GuestLoginCard from "@/components/settings/GuestLoginCard";
import HospitalInfoCard from "@/components/settings/HospitalInfoCard";
import LogoutButton from "@/components/settings/LogoutButton";
import DeleteAccount from "@/components/settings/DeleteAccount";
import SettingsFooterLinks from "@/components/settings/SettingsFooterLinks";
import UserProfileCard from "@/components/settings/UserProfileCard";
import UserProfileSkeleton from "@/components/skeletons/UserProfileSkeleton";
import { icons } from "@/constants/icons";
import { useAuth } from "@/hooks/auth/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { styled } from "nativewind";
import React from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
import { useSemanticColors } from "@/constants/semantic-colors";

const SafeAreaView = styled(RNSafeAreaView);

const Settings = () => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const { refetch, isRefetching } = useCurrentUser();
    const queryClient = useQueryClient();
    const colors = useSemanticColors();

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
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
            }
            className="flex-1 bg-background p-5">
            <SafeAreaView className="flex-1 mb-20">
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

                {/* 4. زر تسجيل الخروج (يظهر فقط إذا كان المستخدم مسجلاً) */}
                {isAuthenticated && <LogoutButton />}
                {!isLoading && user?.user_id ? <DeleteAccount key={user.user_id} user={user} /> : null}

                {/* 5. روابط من نحن وسياسة الاستخدام */}
                <SettingsFooterLinks />
            </SafeAreaView>
        </ScrollView>
    );
};

export default Settings;
