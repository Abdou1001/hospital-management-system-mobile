import CardDepartment from "@/components/departments/CardDepartment";
import {getDepartmentImageSource} from "@/components/departments/ShowDepartments";
import SectionTitle from "@/components/shared/SectionTitle";
import UpperSection from "@/components/shared/UpperSection";
import DepartmentCardSkeleton from "@/components/skeletons/DepartmentCardSkeleton";
import {icons} from "@/constants/icons";
import {useDepartments} from "@/hooks/departments/useDepartments";
import {useDebounce} from "@/hooks/shared/useDebounce";
import {useNetworkStatus} from "@/hooks/shared/useNetworkStatus";
import {useSemanticColors} from "@/constants/semantic-colors";
import {Department} from "@/validation/departments/schemas/department.schema";
import { Ionicons } from "@expo/vector-icons";
import {styled} from "nativewind";
import React, {useCallback, useMemo, useState} from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";

const SafeAreaView = styled(RNSafeAreaView);

const Departments = () => {
    const colors = useSemanticColors();
    const {isOnline} = useNetworkStatus();
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 400);

    const queryParams = useMemo(() => {
        const trimmed = debouncedSearch.trim();
        return {
            limit: 12,
            ...(trimmed ? {keyword: trimmed} : {}),
        };
    }, [debouncedSearch]);

    const {
        data,
        isLoading,
        isFetching,
        isError,
        refetch,
        isRefetching,
        hasNextPage,
        fetchNextPage,
        isFetchingNextPage,
    } = useDepartments(queryParams);

    const departments: Department[] = useMemo(
        () => data?.pages.flatMap((page) => page.results) ?? [],
        [data],
    );

    const handleLoadMore = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    return (
        <SafeAreaView className="flex-1 bg-background p-5 pb-20">
            <View className="mb-4">
                {/* الهيدر والبحث */}
                <UpperSection
                    placeholder="ابحث عن قسم طبي..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    isLoading={isFetching && !isLoading && !isFetchingNextPage}
                />

                {/* العنوان */}
                <SectionTitle title="الأقسام الطبية" icon={icons.departments} />
            </View>

            <FlatList
                data={departments}
                keyExtractor={(item, index) => String(item.depart_id ?? index)}
                numColumns={3}
                columnWrapperStyle={{
                    justifyContent: "space-between",
                    marginBottom: 16,
                }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                renderItem={({item}) => (
                    <CardDepartment
                        id={item.depart_id}
                        name={item.depart_name}
                        image={getDepartmentImageSource(item)}
                        imageCacheKey={`department:${item.depart_id}:${(item as any).image_updated_at || (item as any).updated_at || item.path_image || (item as any).image_url || (item as any).image || "default"}`}
                    />
                )}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={refetch}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }
                ListEmptyComponent={
                    isLoading ? (
                        <View className="py-2">
                            <DepartmentCardSkeleton count={15} />
                        </View>
                    ) : isError ? (
                        <View className="py-16 items-center justify-center rounded-3xl border border-error/20 bg-error-muted p-6">
                            <Ionicons
                                name="alert-circle-outline"
                                size={40}
                                color={colors.error}
                            />
                            <Text className="mt-3 text-center font-sans-bold text-base text-error">
                                حدث خطأ أثناء تحميل الأقسام
                            </Text>
                            <Pressable
                                onPress={() => refetch()}
                                className="mt-4 rounded-xl bg-error px-5 py-2.5">
                                <Text className="font-sans-bold text-xs text-primary-foreground">
                                    إعادة المحاولة
                                </Text>
                            </Pressable>
                        </View>
                    ) : (
                        <View className="mt-4 items-center justify-center rounded-3xl border border-border bg-card px-6 py-8">
                            <View className="mb-4 size-20 items-center justify-center rounded-full border-2 border-primary/20 bg-primary-muted">
                                <Ionicons
                                    name={!isOnline ? "cloud-offline-outline" : "grid-outline"}
                                    size={36}
                                    color={!isOnline ? colors.mutedForeground : colors.primary}
                                />
                            </View>
                            <Text className="mt-3 text-lg font-sans-bold text-foreground">
                                {!isOnline
                                    ? "لا يتوفر اتصال بالإنترنت"
                                    : debouncedSearch.trim()
                                    ? `لا توجد نتائج مطابقة لـ "${debouncedSearch.trim()}"`
                                    : "لا توجد أقسام"}
                            </Text>
                            <Text className="mt-1 text-center font-sans-medium text-sm text-muted-foreground">
                                {!isOnline
                                    ? "يتطلب تحميل الأقسام لأول مرة وجود اتصال نشط بالإنترنت"
                                    : debouncedSearch.trim()
                                    ? "تأكد من كتابة اسم القسم بشكل صحيح"
                                    : "لا توجد أقسام متاحة حاليًا"}
                            </Text>
                        </View>
                    )
                }
                ListFooterComponent={
                    isFetchingNextPage ? (
                        <View className="py-4 items-center justify-center">
                            <ActivityIndicator size="small" color={colors.primary} />
                        </View>
                    ) : null
                }
            />
        </SafeAreaView>
    );
};

export default Departments;
