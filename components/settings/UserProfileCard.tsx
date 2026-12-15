import {useSemanticColors} from "@/constants/semantic-colors";
import {User} from "@/store/auth.store";
import {Ionicons} from "@expo/vector-icons";
import React, {useState} from "react";
import {Pressable, Text, View} from "react-native";
import ChangePasswordModal from "./ChangePasswordModal";
import ChangePhoneModal from "./ChangePhoneModal";
import EditProfileModal from "./EditProfileModal";

interface UserProfileCardProps {
    user: User;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({user}) => {
    const colors = useSemanticColors();
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isChangePhoneOpen, setIsChangePhoneOpen] = useState(false);
    const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

    const getRoleTitle = (role?: string) => {
        switch (role) {
            case "admin":
                return "مدير النظام";
            case "reception":
                return "موظف استقبال";
            case "doctor":
                return "طبيب";
            case "user":
            default:
                return "مريض / مستخدم";
        }
    };

    return (
        <>
            <Text className="mb-3 px-1 text-right font-sans-semibold text-sm text-muted-foreground">
                معلومات عن الحساب
            </Text>
            <View className="mb-5 w-full rounded-3xl border border-border bg-card p-5 shadow-sm">
                <View className="flex-row-reverse items-center gap-4 border-b border-border pb-4">
                    <View className="size-16 items-center justify-center rounded-2xl border-2 border-primary/30 bg-primary-muted">
                        <Ionicons name="person" size={32} color={colors.primary}/>
                    </View>
                    <View className="flex-1 items-end">
                        <Text className="font-sans-bold text-lg text-foreground" style={{textAlign: "right"}}>
                            {user.full_name || "مستخدم"}
                        </Text>
                        <View className="mt-1 flex-row-reverse items-center gap-2">
                            <View className="rounded-full border border-primary/30 bg-primary-muted px-2 py-0.5">
                                <Text className="font-sans-medium text-[11px] text-primary">{getRoleTitle(user.role)}</Text>
                            </View>
                            {user.is_active ? (
                                <View className="rounded-full border border-success/20 bg-success-muted px-2 py-0.5">
                                    <Text className="font-sans-medium text-[11px] text-success">
                                        {user.is_active === "active" ? "حساب نشط" : user.is_active}
                                    </Text>
                                </View>
                            ) : null}
                        </View>
                    </View>
                </View>

                <View className="gap-2.5 space-y-3 pt-4">
                    <ProfileField label="رقم الهاتف:" value={user.phone_number || "—"} icon="phone-portrait-outline" colors={colors}/>
                    {user.email ? <ProfileField label="البريد الإلكتروني:" value={user.email} icon="mail-outline" colors={colors} smallValue/> : null}
                    {user.date_of_birth ? <ProfileField label="تاريخ الميلاد:" value={user.date_of_birth} icon="calendar-outline" colors={colors}/> : null}
                    {user.gender ? <ProfileField label="الجنس:" value={user.gender} icon="male-female-outline" colors={colors}/> : null}
                </View>

                <View className="mt-5 gap-2.5 border-t border-border pt-4">
                    <Pressable onPress={() => setIsEditProfileOpen(true)} className="h-12 w-full flex-row-reverse items-center justify-between rounded-2xl border border-primary/20 bg-primary-muted px-4">
                        <View className="flex-row-reverse items-center gap-2.5">
                            <Ionicons name="create-outline" size={18} color={colors.primary}/>
                            <Text className="font-sans-bold text-sm text-primary">تعديل البيانات الشخصية</Text>
                        </View>
                        <Ionicons name="chevron-back-outline" size={16} color={colors.primary}/>
                    </Pressable>

                    <View className="flex-row-reverse items-center gap-2.5">
                        <Pressable onPress={() => setIsChangePhoneOpen(true)} className="h-11 flex-1 flex-row-reverse items-center justify-center gap-2 rounded-2xl border border-border bg-muted px-3">
                            <Ionicons name="phone-portrait-outline" size={16} color={colors.primary}/>
                            <Text className="font-sans-bold text-xs text-primary">تغيير رقم الهاتف</Text>
                        </Pressable>
                        <Pressable onPress={() => setIsChangePasswordOpen(true)} className="h-11 flex-1 flex-row-reverse items-center justify-center gap-2 rounded-2xl border border-border bg-muted px-3">
                            <Ionicons name="lock-closed-outline" size={16} color={colors.primary}/>
                            <Text className="font-sans-bold text-xs text-primary">تغيير كلمة المرور</Text>
                        </Pressable>
                    </View>
                </View>
            </View>

            <EditProfileModal visible={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} user={user}/>
            <ChangePhoneModal visible={isChangePhoneOpen} onClose={() => setIsChangePhoneOpen(false)} currentPhone={user.phone_number}/>
            <ChangePasswordModal visible={isChangePasswordOpen} onClose={() => setIsChangePasswordOpen(false)}/>
        </>
    );
};

function ProfileField({
    label,
    value,
    icon,
    colors,
    smallValue = false,
}: {
    label: string;
    value: string;
    icon: React.ComponentProps<typeof Ionicons>["name"];
    colors: ReturnType<typeof useSemanticColors>;
    smallValue?: boolean;
}) {
    return (
        <View className="flex-row-reverse items-center justify-between">
            <View className="flex-row-reverse items-center gap-2">
                <View className="size-8 items-center justify-center rounded-xl bg-muted">
                    <Ionicons name={icon} size={16} color={colors.mutedForeground}/>
                </View>
                <Text className="font-sans-medium text-xs text-muted-foreground">{label}</Text>
            </View>
            <Text className={`font-sans-bold ${smallValue ? "text-xs" : "text-sm"} text-foreground`}>{value}</Text>
        </View>
    );
}

export default UserProfileCard;
