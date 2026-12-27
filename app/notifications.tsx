import OnlineContent from "@/components/shared/OnlineContent";
import NotificationCard from "@/components/notifications/NotificationCard";
import NotificationEmptyState from "@/components/notifications/NotificationEmptyState";
import NotificationErrorState from "@/components/notifications/NotificationErrorState";
import NotificationHeader from "@/components/notifications/NotificationHeader";
import NotificationCardSkeleton from "@/components/skeletons/NotificationCardSkeleton";
import {useNotifications} from "@/hooks/notifications/useNotifications";
import {useSemanticColors} from "@/constants/semantic-colors";
import {
    NotificationFilter,
    NotificationFilterOption,
} from "@/types/notifications.type";
import {styled} from "nativewind";
import {useCallback, useState} from "react";
import {
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import RtlHorizontalScrollView from "@/components/ui/RtlHorizontalScrollView";

const SafeAreaView = styled(RNSafeAreaView);

export default function NotificationsScreen() {
    const colors = useSemanticColors();
    const [selectedFilter, setSelectedFilter] =
        useState<NotificationFilter>("all");

    const {
        notifications,
        allNotifications,
        counts,
        unreadCount,
        isLoading,
        isError,
        error,
        refetch,
        isRefetching,
        markAsRead,
        markAllAsRead,
        isMarkingAll,
        deleteNotification,
        clearAllNotifications,
    } = useNotifications(selectedFilter);

    const filterOptions: NotificationFilterOption[] = [
        {key: "all", label: "الكل", count: counts.all},
        {key: "unread", label: "غير مقروءة", count: counts.unread},
        {key: "appointment", label: "المواعيد", count: counts.appointment},
        {key: "system", label: "النظام", count: counts.system},
    ];

    const handleRefresh = useCallback(() => {
        refetch();
    }, [refetch]);

    return (
        <SafeAreaView
            className="flex-1 bg-background p-5 pb-0">
            {/* Header Component */}
            <NotificationHeader
                unreadCount={unreadCount}
                totalCount={allNotifications.length}
                onMarkAllAsRead={markAllAsRead}
                onClearAll={clearAllNotifications}
                isMarkingAll={isMarkingAll}
            />
            <OnlineContent>
            {/* Filter Tabs / Pills */}
            <View className="mb-3">
                <RtlHorizontalScrollView
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        gap: 15,
                        paddingHorizontal: 2,
                    }}>
                    {filterOptions.map((filter) => {
                        const isSelected = selectedFilter === filter.key;
                        const badgeCount = filter.count ?? 0;

                        return (
                            <Pressable
                                key={filter.key}
                                onPress={() => setSelectedFilter(filter.key)}
                                className={`flex-row-reverse items-center justify-center gap-1.5 rounded-2xl min-w-[85px] py-3.5 border transition-all ${
                                    isSelected
                                        ? "bg-primary border-primary shadow-xs"
                                        : "bg-card border-border active:bg-muted"
                                }`}>
                                <Text
                                    className={`font-sans-bold text-xs ${
                                        isSelected
                                            ? "text-primary-foreground"
                                            : "text-foreground"
                                    }`}>
                                    {filter.label}
                                </Text>

                                {badgeCount > 0 && (
                                    <View
                                        className={`rounded-full px-1.5 py-0.2 items-center justify-center ${
                                            isSelected
                                                ? "bg-primary-foreground/20"
                                                : "bg-muted"
                                        }`}>
                                        <Text
                                            className={`font-sans-bold text-[10px] ${
                                                isSelected
                                                    ? "text-primary-foreground"
                                                    : "text-muted-foreground"
                                            }`}>
                                            {badgeCount}
                                        </Text>
                                    </View>
                                )}
                            </Pressable>
                        );
                    })}
                </RtlHorizontalScrollView>
            </View>

            {/* Notifications List */}
            <FlatList
                data={notifications}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 24,
                    flexGrow: 1,
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={handleRefresh}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }
                renderItem={({item}) => (
                    <NotificationCard
                        notification={item}
                        onMarkAsRead={markAsRead}
                        onDelete={deleteNotification}
                    />
                )}
                ListEmptyComponent={
                    isLoading ? (
                        <View className="py-4">
                            <NotificationCardSkeleton count={5} />
                        </View>
                    ) : isError ? (
                        <NotificationErrorState
                            onRetry={() => refetch()}
                            isRetrying={isRefetching}
                            errorMessage={
                                error?.message ||
                                "حدث خطأ أثناء جلب قائمة الإشعارات. يرجى إعادة المحاولة."
                            }
                        />
                    ) : (
                        <NotificationEmptyState
                            filter={selectedFilter}
                            onResetFilter={() => setSelectedFilter("all")}
                        />
                    )
                }
            />
            </OnlineContent>
        </SafeAreaView>
    );
}
