import {useSemanticColors} from "@/constants/semantic-colors";
import {ExpandableModal} from "@/components/ui/ExpandableModal";
import {useOnlineGuard} from "@/hooks/shared/useOnlineGuard";
import {useChangePassword} from "@/hooks/users/useChangePassword";
import {toast} from "@/lib/toast";
import {Ionicons} from "@expo/vector-icons";
import React, {useEffect, useState} from "react";
import {ActivityIndicator, Pressable, Text, TextInput, View} from "react-native";

interface ChangePasswordModalProps {
    visible: boolean;
    onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({visible, onClose}) => {
    const colors = useSemanticColors();
    const {checkOnline} = useOnlineGuard();
    const {mutate: changePasswordMutate, isPending} = useChangePassword();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [errors, setErrors] = useState<{current?: string; new?: string; confirm?: string}>({});

    useEffect(() => {
        if (visible) {
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setShowCurrent(false);
            setShowNew(false);
            setShowConfirm(false);
            setErrors({});
        }
    }, [visible]);

    const handleSubmit = () => {
        if (!checkOnline()) return;
        setErrors({});
        const nextErrors: typeof errors = {};
        let hasError = false;
        if (!currentPassword) {
            nextErrors.current = "يرجى إدخال كلمة المرور الحالية";
            hasError = true;
        }
        if (!newPassword || newPassword.length < 6) {
            nextErrors.new = "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل";
            hasError = true;
        }
        if (newPassword !== confirmPassword) {
            nextErrors.confirm = "كلمتا المرور غير متطابقتين";
            hasError = true;
        }
        if (hasError) {
            setErrors(nextErrors);
            toast.error(nextErrors.current || nextErrors.new || nextErrors.confirm || "يرجى تصحيح الأخطاء");
            return;
        }
        changePasswordMutate({current_password: currentPassword, new_password: newPassword, confirm_password: confirmPassword}, {onSuccess: onClose});
    };

    return (
        <ExpandableModal visible={visible} onClose={onClose} title="تغيير كلمة المرور" iconName="lock-closed-outline" iconColor={colors.primary} iconBgClass="bg-primary-muted">
            <PasswordField label="كلمة المرور الحالية" value={currentPassword} onChangeText={setCurrentPassword} visible={showCurrent} onToggle={() => setShowCurrent(!showCurrent)} error={errors.current} colors={colors}/>
            <PasswordField label="كلمة المرور الجديدة" value={newPassword} onChangeText={setNewPassword} visible={showNew} onToggle={() => setShowNew(!showNew)} error={errors.new} colors={colors}/>
            <PasswordField label="تأكيد كلمة المرور الجديدة" value={confirmPassword} onChangeText={setConfirmPassword} visible={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} error={errors.confirm} colors={colors} last/>
            <Pressable disabled={isPending} onPress={handleSubmit} className={`h-14 w-full items-center justify-center rounded-2xl bg-primary shadow-md active:opacity-80 ${isPending ? "opacity-70" : ""}`}>
                {isPending ? <ActivityIndicator size="small" color={colors.primaryForeground}/> : <Text className="font-sans-bold text-base text-primary-foreground">حفظ كلمة المرور الجديدة</Text>}
            </Pressable>
        </ExpandableModal>
    );
};

export function PasswordField({
    label,
    value,
    onChangeText,
    visible,
    onToggle,
    error,
    colors,
    last = false,
}: {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    visible: boolean;
    onToggle: () => void;
    error?: string;
    colors: ReturnType<typeof useSemanticColors>;
    last?: boolean;
}) {
    return (
        <View className={last ? "mb-6" : "mb-4"}>
            <Text className="mb-2 font-sans-bold text-sm text-foreground" style={{textAlign: "right"}}>{label}</Text>
            <View className={`h-14 w-full flex-row-reverse items-center rounded-2xl border bg-input px-4 ${error ? "border-error bg-error-muted/20" : "border-border"}`}>
                <TextInput value={value} onChangeText={onChangeText} placeholder="••••••••" placeholderTextColor={colors.mutedForeground} secureTextEntry={!visible} className="flex-1 font-sans-medium text-base text-foreground" style={{textAlign: "right"}}/>
                <Pressable onPress={onToggle} className="p-2" accessibilityRole="button"
                    accessibilityLabel={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}>
                    <Ionicons name={visible ? "eye-outline" : "eye-off-outline"} size={20} color={colors.mutedForeground}/>
                </Pressable>
            </View>
            {error ? <Text className="mt-1 font-sans-medium text-xs text-error" style={{textAlign: "right"}}>{error}</Text> : null}
        </View>
    );
}

export default ChangePasswordModal;
