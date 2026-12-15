import DepartmentSection from "@/components/home/DepartmentSection";
import DoctorSection from "@/components/home/DoctorSection";
import HomeAds from "@/components/home/HomeAds";
import UpperSection from "@/components/shared/UpperSection";
import "@/global.css";
import { useRouter } from "expo-router";
import { styled } from "nativewind";
import { useQueryClient } from "@tanstack/react-query";
import React, { useCallback, useState } from "react";
import { Keyboard, RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { useSemanticColors } from "@/constants/semantic-colors";

const SafeAreaView = styled(RNSafeAreaView);

export default function App() {
    const [searchQuery, setSearchQuery] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const router = useRouter();
    const queryClient = useQueryClient();
    const colors = useSemanticColors();

    const handleSearch = useCallback(() => {
        const query = searchQuery.trim();
        if (query) {
            router.push({
                pathname: "/(tabs)/doctors",
                params: { keyword: query },
            });
            setSearchQuery("")
        } else {
            router.push("/(tabs)/doctors");
        }
    }, [searchQuery, router]);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await Promise.all([
                queryClient.refetchQueries({ queryKey: ["ads"], type: "active" }),
                queryClient.refetchQueries({ queryKey: ["departments"], type: "active" }),
                queryClient.refetchQueries({ queryKey: ["doctors"], type: "active" }),
            ]);
        } finally {
            setRefreshing(false);
        }
    }, [queryClient]);

    return (
        <View className="flex-1 bg-background">
            <SafeAreaView className="flex-1 p-5 pb-20">
                {/* Header and Search */}
                <UpperSection
                    placeholder="ابحث عن طبيبك بالاسم أو التخصص..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmit={handleSearch}
                />

                <ScrollView
                    className="flex-1"
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    contentContainerStyle={{ paddingBottom: 40 }}
                    onScrollBeginDrag={Keyboard.dismiss}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[colors.primary]}
                            tintColor={colors.primary}
                        />
                    }>
                    {/* Ads */}
                    <HomeAds />

                    {/* Department */}
                    <DepartmentSection />

                    {/* Doctors */}
                    <DoctorSection  />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
