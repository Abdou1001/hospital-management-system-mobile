import DepartmentCardSkeleton from "@/components/skeletons/DepartmentCardSkeleton";
import {publicImageSource} from "@/utils/publicImage";
import React from "react";
import {Text, View} from "react-native";
import CardDepartment from "./CardDepartment";

export const getDepartmentImageSource = (item: any) => {
    if (item.image && typeof item.image !== "string") {
        return item.image;
    }

    const path = item.path_image || item.image_url || item.image || item.url;

    if (typeof path === "string" && path.trim()) {
        return publicImageSource(path, `department:${item.depart_id}`, item);
    }
};

const ShowDepartments: React.FC<ShowDepartmentsProps> = ({
    data,
    isLoading,
    limit,
}) => {
    // Loading
    if (isLoading) {
        return <DepartmentCardSkeleton count={limit || 6} />;
    }

    /*
     * إذا data موجودة من API نستخدمها.
     * إذا data غير موجودة نستخدم البيانات التجريبية.
     */
    const rawList = data !== undefined ? data : [];

    const list = limit ? rawList.slice(0, limit) : rawList;

    // لا توجد أقسام
    if (list.length === 0) {
        return (
            <View className="mt-4 items-center justify-center rounded-3xl border border-border bg-card px-6 py-8">
                <Text className="mt-3 text-lg font-sans-bold text-foreground">
                    لا توجد أقسام
                </Text>

                <Text className="mt-1 text-center text-sm font-sans-medium text-muted-foreground">
                    لا توجد أقسام متاحة حاليًا
                </Text>
            </View>
        );
    }

    return (
        <View className="mt-4 flex-row-reverse flex-wrap justify-between gap-y-4 ">
            {list.map((item: any, index: number) => {
                const id = item.depart_id || index;

                const name = item.depart_name || "";

                const imageSource = getDepartmentImageSource(item);

                return (
                    <CardDepartment
                        key={id}
                        id={id}
                        name={name}
                        image={imageSource}
                    />
                );
            })}
        </View>
    );
};

export default ShowDepartments;
