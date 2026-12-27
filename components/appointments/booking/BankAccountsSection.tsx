import { BankAccount } from "@/api/bank-accounts.api";
import CachedImage from "@/components/shared/CachedImage";
import { useSemanticColors } from "@/constants/semantic-colors";
import { publicImageSource } from "@/utils/publicImage";
import { toast } from "@/lib/toast";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import React, { memo } from "react";
import { Pressable, Text, View } from "react-native";
import SkeletonWrapper from "@/components/skeletons/SkeletonWrapper";

interface BankAccountsSectionProps {
    bankAccounts: BankAccount[];
    isLoading: boolean;
    totalFee: number;
    isDark?: boolean;
}

const BankAccountsSection: React.FC<BankAccountsSectionProps> = ({
    bankAccounts,
    isLoading,
    totalFee,
}) => {
    const colors = useSemanticColors();
    const handleCopyAccountNumber = async (
        accountNumber: string,
        bankName: string
    ) => {
        await Clipboard.setStringAsync(accountNumber);
        toast.success(`تم نسخ رقم حساب ${bankName}`);
    };

    if (isLoading) {
        return (
            <View className="mt-5">
                <Text
                    className="mb-2 font-sans-bold text-sm text-foreground"
                    style={{ textAlign: "right" }}>
                    الحسابات البنكية للتحويل
                </Text>
                <SkeletonWrapper>
                    <View className="h-[72px] w-full rounded-2xl bg-muted" />
                </SkeletonWrapper>
            </View>
        );
    }

    if (!bankAccounts || bankAccounts.length === 0) return null;

    return (
        <View className="mt-5">
            <Text
                className="mb-2 font-sans-bold text-sm text-foreground"
                style={{ textAlign: "right" }}>
                الحسابات البنكية للتحويل
            </Text>

            <Text
                className="mb-3 font-sans-medium text-xs leading-5 text-muted-foreground"
                style={{ textAlign: "right" }}>
                قم بتحويل المبلغ الإجمالي (<Text className="font-sans-bold text-success">{totalFee} ر.ي</Text>) إلى أحد الحسابات التالية
            </Text>

            <View className="gap-2.5">
                {bankAccounts
                    .filter((acc) => acc.is_active)
                    .map((account) => (
                        <View
                            key={account.bank_account_id}
                            className="gap-3 overflow-hidden rounded-2xl border border-border bg-muted p-3">
                            <View className="w-full flex-row-reverse items-center gap-2">
                                {/* شعار البنك إن وُجد */}
                                {account.path_image && (
                                    <CachedImage
                                        source={publicImageSource(account.path_image, `bank:${account.bank_account_id}`, account)}
                                        fallback={
                                            <View className="size-7 items-center justify-center">
                                                <Ionicons name="business-outline" size={20} color={colors.mutedForeground} />
                                            </View>
                                        }
                                        className="size-7 bg-muted"
                                        contentFit="contain"
                                    />
                                )}

                                {/* اسم البنك */}
                                <View style={{ flex: 1, minWidth: 0 }}>
                                    <Text
                                        className="font-sans-bold text-xs text-foreground"
                                        style={{ textAlign: "right" }}>
                                        {account.name}
                                    </Text>
                                </View>
                            </View>

                            {/* رقم الحساب — اضغط للنسخ */}
                            <Pressable
                                onPress={() =>
                                    handleCopyAccountNumber(
                                        account.account_number,
                                        account.name
                                    )
                                }
                                className="w-full flex-row-reverse items-center justify-between rounded-xl border border-border bg-card px-1.5 py-3">
                                <View style={{ flex: 1, minWidth: 0 }} className="flex-row-reverse items-center">
                                    <Text
                                        className="font-sans-medium text-[9px] text-muted-foreground"
                                        style={{ textAlign: "right" }}>
                                        رقم الحساب:
                                    </Text>
                                    <Text
                                        className="flex-1 px-2 font-sans-bold text-base text-foreground"
                                        style={{ flexShrink: 1, textAlign: "right" }}
                                        selectable>
                                        {account.account_number}
                                    </Text>
                                </View>
                                <View className="mr-1 flex-row items-center gap-1 rounded-lg bg-primary-muted px-1.5 py-1.5">
                                    <Ionicons
                                        name="copy-outline"
                                        size={10}
                                        color={colors.primary}
                                    />
                                    <Text className="font-sans-bold text-[8px] text-primary">
                                        نسخ
                                    </Text>
                                </View>
                            </Pressable>
                        </View>
                    ))}
            </View>
        </View>
    );
};

export default memo(BankAccountsSection);
