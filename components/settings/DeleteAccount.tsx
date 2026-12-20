import {useState} from "react";
import {ActivityIndicator, Keyboard, Pressable, Text, View} from "react-native";
import {Ionicons} from "@expo/vector-icons";
import {ExpandableModal} from "@/components/ui/ExpandableModal";
import {PhoneInput} from "./ChangePhoneModal";
import {PasswordField} from "./ChangePasswordModal";
import {useSemanticColors} from "@/constants/semantic-colors";
import {deletionConditions, deletionNotice} from "@/content/account-deletion";
import type {useDeleteAccount} from "@/hooks/auth/useDeleteAccount";
import {changePhoneSchema} from "@/validation/users/schemas/change-phone.schema";

type SheetProps = {
    flow: ReturnType<typeof useDeleteAccount>;
    onClose: () => void;
};

export default function DeleteAccountSheet({flow, onClose}: SheetProps) {
    const colors = useSemanticColors();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [checked, setChecked] = useState(false);
    const localPhone = phone.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
        .replace(/\s+/g, "").replace(/^(?:\+|00)?967/, "");
    const validPhone = changePhoneSchema.shape.phone_number.safeParse(localPhone).success;
    const enabled = flow.eligible && validPhone && !!password.trim() && password.length <= 1024 && checked &&
        flow.online && !flow.pending && !flow.uncertain;

    function confirmDeletion() {
        if (!enabled) return;
        Keyboard.dismiss();
        void flow.submit(localPhone, password);
        setPassword("");
        setChecked(false);
        setShow(false);
    }

    return (
        <ExpandableModal visible dismissible={!flow.pending} resetScrollOnOpen
            onClose={onClose}
            title="حذف الحساب نهائيًا" iconName="trash-outline" iconColor={colors.error}
            iconBgClass="bg-error-muted" normalSnapRatio={0.08}>
            <Text className="mb-3 text-right font-sans-medium leading-7 text-foreground">{deletionNotice}</Text>
            <Text className="mb-2 text-right font-sans-bold text-foreground">يرجى الانتباه إلى ما يلي</Text>
            {deletionConditions.map((line) => (
                <View key={line} className="mb-2 flex-row-reverse gap-2">
                    <View className="mt-3 size-1.5 rounded-full bg-error"/>
                    <Text className="flex-1 text-right font-sans-medium leading-7 text-muted-foreground">{line}</Text>
                </View>
            ))}
            <View pointerEvents={flow.pending ? "none" : "auto"} className="my-4">
                <Text className="mb-2 text-right font-sans-bold text-foreground">رقم الهاتف</Text>
                <View className="h-14 flex-row-reverse items-center rounded-2xl border border-border bg-input px-4">
                    <PhoneInput value={phone} onChangeText={setPhone}/>
                    <Ionicons name="phone-portrait-outline" size={20} color={colors.mutedForeground}/>
                </View>
                {!!phone && !validPhone && <Text className="text-right font-sans-medium text-error">أدخل 9 أرقام تبدأ بالرقم 7</Text>}
                <View className="mt-4">
                    <PasswordField label="كلمة المرور الحالية" value={password} onChangeText={setPassword}
                        visible={show} onToggle={() => setShow(!show)} colors={colors}/>
                </View>
                <Pressable accessibilityRole="checkbox" accessibilityState={{checked}} disabled={flow.pending}
                    onPress={() => setChecked(!checked)} className="flex-row-reverse items-center gap-2">
                    <Ionicons name={checked ? "checkbox" : "square-outline"} size={24} color={colors.primary}/>
                    <Text className="flex-1 text-right font-sans-bold leading-7 text-foreground">أفهم أن حذف الحساب نهائي ولا يمكن التراجع عنه.</Text>
                </Pressable>
            </View>
            {!flow.online && <Text className="mb-2 text-right font-sans-medium text-error">لا يوجد اتصال بالإنترنت</Text>}
            {!!flow.message && <Text accessibilityRole="alert" className="mb-3 text-right font-sans-medium text-error">{flow.message}</Text>}
            {flow.uncertain && <Pressable disabled={flow.pending || !flow.online} onPress={flow.checkSession}>
                <Text className="py-3 text-center font-sans-bold text-primary">التحقق من حالة الحساب</Text>
            </Pressable>}
            <Pressable accessibilityRole="button" accessibilityState={{disabled: !enabled, busy: flow.pending}}
                testID="confirm-delete-account" disabled={!enabled} onPress={confirmDeletion}
                style={{opacity: enabled || flow.pending ? 1 : 0.5}}
                className="h-14 items-center justify-center rounded-2xl bg-error">
                {flow.pending ? <ActivityIndicator color={colors.background}/> :
                    <Text className="font-sans-bold text-base text-background">حذف الحساب نهائيًا</Text>}
            </Pressable>
            <Pressable accessibilityRole="button" disabled={flow.pending} onPress={onClose} className="py-4">
                <Text className="text-center font-sans-bold text-primary">تراجع</Text>
            </Pressable>
        </ExpandableModal>
    );
}
