import React, { memo } from "react";
import { Text, View } from "react-native";

interface FeesSummaryProps {
    doctorFee: number;
    discountAmount: number;
    totalAmount: number;
    isDark?: boolean;
}

const FeesSummary: React.FC<FeesSummaryProps> = ({
    doctorFee,
    discountAmount,
    totalAmount,
}) => {
    return (
        <View className="mt-5 rounded-2xl border border-border bg-muted p-4">
            <Text
                className="mb-3 font-sans-bold text-sm text-foreground"
                style={{ textAlign: "right" }}>
                ملخص الرسوم
            </Text>
            <View className="gap-2">
                <View className="flex-row-reverse justify-between">
                    <Text className="font-sans-medium text-xs text-muted-foreground">
                        رسوم الكشفية:
                    </Text>
                    <Text className="font-sans-semibold text-xs text-foreground">
                        {doctorFee} ر.ي
                    </Text>
                </View>
                {discountAmount > 0 ? (
                    <View className="flex-row-reverse justify-between">
                        <Text className="font-sans-medium text-xs text-muted-foreground">
                            الخصم:
                        </Text>
                        <Text className="font-sans-semibold text-xs text-success">
                            -{discountAmount} ر.ي
                        </Text>
                    </View>
                ) : null}
                <View className="mt-1 flex-row-reverse justify-between border-t border-border pt-2">
                    <Text className="font-sans-bold text-sm text-success">
                        الإجمالي:
                    </Text>
                    <Text className="font-sans-bold text-sm text-success">
                        {totalAmount} ر.ي
                    </Text>
                </View>
            </View>
        </View>
    );
};

export default memo(FeesSummary);
