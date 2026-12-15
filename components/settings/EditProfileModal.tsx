import {useSemanticColors} from "@/constants/semantic-colors";
import DatePickerInput from "@/components/ui/DatePickerInput";
import ExpandableModal from "@/components/ui/ExpandableModal";
import {useOnlineGuard} from "@/hooks/shared/useOnlineGuard";
import {useUpdateMyProfile} from "@/hooks/users/useUpdateMyProfile";
import {toast} from "@/lib/toast";
import {User} from "@/store/auth.store";
import {Ionicons} from "@expo/vector-icons";
import React, {useEffect, useState} from "react";
import {ActivityIndicator, Pressable, Text, TextInput, View} from "react-native";

interface EditProfileModalProps {
    visible: boolean;
    onClose: () => void;
    user: User;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({visible, onClose, user}) => {
    const colors = useSemanticColors();
    const {checkOnline} = useOnlineGuard();
    const {mutate: updateProfile, isPending} = useUpdateMyProfile();
    const [fullName, setFullName] = useState(user.full_name || "");
    const [email, setEmail] = useState(user.email || "");
    const [dateOfBirth, setDateOfBirth] = useState(user.date_of_birth || "");
    const [gender, setGender] = useState<"ذكر" | "أنثى">(user.gender === "أنثى" ? "أنثى" : "ذكر");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (visible) {
            setFullName(user.full_name || "");
            setEmail(user.email || "");
            setDateOfBirth(user.date_of_birth || "");
            setGender(user.gender === "أنثى" ? "أنثى" : "ذكر");
            setError(null);
        }
    }, [visible, user]);

    const handleSave = () => {
        if (!checkOnline()) return;
        setError(null);
        const trimmedName = fullName.trim();

        if (!trimmedName || trimmedName.length < 3) {
            setError("يرجى إدخال الاسم الكامل (3 أحرف على الأقل)");
            toast.error("الاسم الكامل مطلوب");
            return;
        }

        updateProfile({full_name: trimmedName, email: email.trim() || undefined, date_of_birth: dateOfBirth || undefined, gender}, {onSuccess: onClose});
    };

    const inputClass = `h-14 w-full flex-row-reverse items-center rounded-2xl border bg-input px-4 ${error ? "border-error bg-error-muted/20" : "border-border"}`;

    return (
        <ExpandableModal visible={visible} onClose={onClose} title="تعديل البيانات الشخصية" iconName="person-circle-outline" iconColor={colors.primary} iconBgClass="bg-primary-muted">
            <View className="mb-4 flex-row-reverse items-center gap-2.5 rounded-2xl border border-warning/20 bg-warning-muted p-3.5">
                <Ionicons name="information-circle-outline" size={20} color={colors.warning}/>
                <Text className="flex-1 font-sans-medium text-xs leading-5 text-warning" style={{textAlign: "right"}}>
                    {'لتغيير رقم الهاتف، يرجى استخدام خيار "تغيير رقم الهاتف" المخصص للتحقق الأمني.'}
                </Text>
            </View>

            <View className="mb-4">
                <FieldLabel>الاسم الكامل</FieldLabel>
                <View className={inputClass}>
                    <TextInput value={fullName} onChangeText={setFullName} placeholder="أدخل اسمك الكامل" placeholderTextColor={colors.mutedForeground} className="flex-1 font-sans-medium text-base text-foreground" style={{textAlign: "right"}}/>
                    <Ionicons name="person-outline" size={20} color={colors.mutedForeground}/>
                </View>
                {error ? <Text className="mt-1 font-sans-medium text-xs text-error" style={{textAlign: "right"}}>{error}</Text> : null}
            </View>

            <View className="mb-4">
                <FieldLabel>البريد الإلكتروني (اختياري)</FieldLabel>
                <View className="h-14 w-full flex-row-reverse items-center rounded-2xl border border-border bg-input px-4">
                    <TextInput value={email} onChangeText={setEmail} placeholder="example@mail.com" placeholderTextColor={colors.mutedForeground} keyboardType="email-address" autoCapitalize="none" className="flex-1 font-sans-medium text-base text-foreground" style={{textAlign: "right"}}/>
                    <Ionicons name="mail-outline" size={20} color={colors.mutedForeground}/>
                </View>
            </View>

            <View className="mb-6 flex-row-reverse items-start justify-between space-x-3 space-x-reverse">
                <View className="flex-1">
                    <DatePickerInput label="تاريخ الميلاد" value={dateOfBirth} onChange={setDateOfBirth} placeholder="اختر التاريخ"/>
                </View>
                <View className="w-36">
                    <FieldLabel>النوع</FieldLabel>
                    <View className="h-14 w-full flex-row-reverse rounded-2xl border border-border bg-input p-1">
                        <GenderOption label="أنثى" selected={gender === "أنثى"} onPress={() => setGender("أنثى")}/>
                        <GenderOption label="ذكر" selected={gender === "ذكر"} onPress={() => setGender("ذكر")}/>
                    </View>
                </View>
            </View>

            <View className="mt-2 flex-row-reverse items-center gap-3">
                <Pressable disabled={isPending} onPress={handleSave} className={`h-14 flex-1 items-center justify-center rounded-2xl bg-primary shadow-md active:opacity-80 ${isPending ? "opacity-70" : ""}`}>
                    {isPending ? <ActivityIndicator size="small" color={colors.primaryForeground}/> : <Text className="font-sans-bold text-base text-primary-foreground">حفظ التعديلات</Text>}
                </Pressable>
                <Pressable onPress={onClose} className="h-14 items-center justify-center rounded-2xl border border-border bg-card px-6 active:bg-muted">
                    <Text className="font-sans-bold text-sm text-foreground">إلغاء</Text>
                </Pressable>
            </View>
        </ExpandableModal>
    );
};

function FieldLabel({children}: {children: React.ReactNode}) {
    return <Text className="mb-2 font-sans-bold text-sm text-foreground" style={{textAlign: "right"}}>{children}</Text>;
}

function GenderOption({label, selected, onPress}: {label: string; selected: boolean; onPress: () => void}) {
    return <Pressable onPress={onPress} className={`flex-1 items-center justify-center rounded-xl ${selected ? "bg-primary shadow-sm" : "bg-transparent"}`}>
        <Text className={`font-sans-bold text-sm ${selected ? "text-primary-foreground" : "text-muted-foreground"}`}>{label}</Text>
    </Pressable>;
}

export default EditProfileModal;
