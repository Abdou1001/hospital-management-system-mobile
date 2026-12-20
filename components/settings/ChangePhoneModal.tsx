import {useSemanticColors} from "@/constants/semantic-colors";
import ExpandableModal from "@/components/ui/ExpandableModal";
import {useChangePhone} from "@/hooks/auth/useChangePhone";
import {useResendChangePhoneOtp} from "@/hooks/auth/useResendChangePhoneOtp";
import {useVerifyChangePhone} from "@/hooks/auth/useVerifyChangePhone";
import {useOnlineGuard} from "@/hooks/shared/useOnlineGuard";
import {toast} from "@/lib/toast";
import {Ionicons} from "@expo/vector-icons";
import React, {useEffect, useState} from "react";
import {ActivityIndicator, Pressable, Text, TextInput, View} from "react-native";

interface ChangePhoneModalProps {
    visible: boolean;
    onClose: () => void;
    currentPhone?: string;
}

const ChangePhoneModal: React.FC<ChangePhoneModalProps> = ({visible, onClose, currentPhone}) => {
    const colors = useSemanticColors();
    const {checkOnline} = useOnlineGuard();
    const {mutate: requestChangePhone, isPending: isRequesting} = useChangePhone();
    const {mutate: verifyChangePhone, isPending: isVerifying} = useVerifyChangePhone();
    const {mutate: resendOtp, isPending: isResending} = useResendChangePhoneOtp();
    const [step, setStep] = useState<1 | 2>(1);
    const [phoneNumber, setPhoneNumber] = useState("");
    const [otp, setOtp] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (visible) {
            setStep(1);
            setPhoneNumber("");
            setOtp("");
            setError(null);
        }
    }, [visible]);

    const handleSendPhone = () => {
        if (!checkOnline()) return;
        setError(null);
        const cleanPhone = phoneNumber.trim();
        if (!cleanPhone) {
            setError("يرجى إدخال رقم الهاتف الجديد");
            toast.error("يرجى إدخال رقم الهاتف الجديد");
            return;
        }
        if (cleanPhone === currentPhone) {
            setError("رقم الهاتف الجديد يطابق رقم هاتفك الحالي");
            toast.error("رقم الهاتف الجديد يطابق رقم هاتفك الحالي");
            return;
        }
        if (!/^[0-9]{9,15}$/.test(cleanPhone)) {
            setError("يرجى إدخال رقم هاتف صحيح");
            toast.error("رقم الهاتف غير صحيح");
            return;
        }
        requestChangePhone({phone_number: cleanPhone}, {onSuccess: () => setStep(2)});
    };

    const handleVerifyOtp = () => {
        if (!checkOnline()) return;
        setError(null);
        const cleanOtp = otp.trim();
        if (!cleanOtp) {
            setError("يرجى إدخال رمز التحقق");
            toast.error("يرجى إدخال رمز التحقق");
            return;
        }
        if (cleanOtp.length < 4) {
            setError("رمز التحقق غير مكتمل");
            toast.error("رمز التحقق غير مكتمل");
            return;
        }
        verifyChangePhone({otp: cleanOtp}, {onSuccess: onClose});
    };

    const fieldClass = `h-14 w-full flex-row-reverse items-center rounded-2xl border bg-input px-4 ${error ? "border-error bg-error-muted/20" : "border-border"}`;
    return (
        <ExpandableModal visible={visible} onClose={onClose} title="تغيير رقم الهاتف" subtitle={step === 1 ? "الخطوة 1 من 2" : "الخطوة 2 من 2"} iconName="phone-portrait-outline" iconColor={colors.primary} iconBgClass="bg-primary-muted">
            {step === 1 ? (
                <View className="pt-2">
                    <Text className="mb-4 font-sans-medium text-xs text-muted-foreground" style={{textAlign: "right"}}>
                        أدخل رقم هاتفك الجديد وسنرسل لك رمز تحقق (OTP) على الواتساب لتأكيد الملكية.
                    </Text>
                    <View className="mb-4">
                        <FieldLabel>رقم الهاتف الجديد</FieldLabel>
                        <View className={fieldClass}>
                            <PhoneInput value={phoneNumber} onChangeText={setPhoneNumber}/>
                            <Ionicons name="phone-portrait-outline" size={20} color={colors.mutedForeground}/>
                        </View>
                        {error ? <ErrorText>{error}</ErrorText> : null}
                    </View>
                    <SubmitButton pending={isRequesting} onPress={handleSendPhone} label="إرسال رمز التحقق" colors={colors}/>
                </View>
            ) : (
                <View className="pt-2">
                    <View className="mb-4 flex-row-reverse items-center gap-3 rounded-2xl border border-border bg-muted px-4 py-3">
                        <Ionicons name="phone-portrait-outline" size={20} color={colors.primary}/>
                        <View className="flex-1">
                            <Text className="font-sans-medium text-xs text-muted-foreground" style={{textAlign: "right"}}>تم إرسال رمز التحقق إلى:</Text>
                            <Text className="font-sans-bold text-base text-foreground" style={{textAlign: "right"}}>{phoneNumber}</Text>
                        </View>
                    </View>
                    <View className="mb-4">
                        <FieldLabel>رمز التحقق (OTP)</FieldLabel>
                        <View className={`h-16 w-full flex-row items-center justify-center rounded-2xl border bg-input px-4 ${error ? "border-error bg-error-muted/20" : "border-border"}`}>
                            <TextInput value={otp} onChangeText={setOtp} placeholder="• • • • • •" placeholderTextColor={colors.mutedForeground} keyboardType="number-pad" style={{textAlign: "center"}} maxLength={6} className="w-full font-sans-bold text-sm tracking-widest text-foreground"/>
                        </View>
                        {error ? <ErrorText>{error}</ErrorText> : null}
                    </View>
                    <SubmitButton pending={isVerifying} onPress={handleVerifyOtp} label="تأكيد تغيير الرقم" colors={colors}/>
                    <View className="mt-4 flex-row-reverse items-center justify-between">
                        <Pressable disabled={isResending} onPress={() => resendOtp()} className="p-2">
                            <Text className="font-sans-bold text-xs text-primary">{isResending ? "جارٍ الإرسال..." : "إعادة إرسال الرمز"}</Text>
                        </Pressable>
                        <Pressable onPress={() => setStep(1)} className="p-2">
                            <Text className="font-sans-medium text-xs text-muted-foreground">تغيير الرقم المدخل</Text>
                        </Pressable>
                    </View>
                </View>
            )}
        </ExpandableModal>
    );
};

function FieldLabel({children}: {children: React.ReactNode}) {
    return <Text className="mb-2 font-sans-bold text-sm text-foreground" style={{textAlign: "right"}}>{children}</Text>;
}

function ErrorText({children}: {children: React.ReactNode}) {
    return <Text className="mt-1 font-sans-medium text-xs text-error" style={{textAlign: "right"}}>{children}</Text>;
}

function SubmitButton({pending, onPress, label, colors}: {pending: boolean; onPress: () => void; label: string; colors: ReturnType<typeof useSemanticColors>}) {
    return (
        <Pressable disabled={pending} onPress={onPress} className={`mt-2 h-14 w-full items-center justify-center rounded-2xl bg-primary shadow-md active:opacity-80 ${pending ? "opacity-70" : ""}`}>
            {pending ? <ActivityIndicator size="small" color={colors.primaryForeground}/> : <Text className="font-sans-bold text-base text-primary-foreground">{label}</Text>}
        </Pressable>
    );
}

export function PhoneInput({value, onChangeText}: {value: string; onChangeText: (value: string) => void}) {
    const colors = useSemanticColors();
    return (
        <TextInput value={value} onChangeText={onChangeText} placeholder="7xxxxxxxx"
            autoComplete="off" placeholderTextColor={colors.mutedForeground} keyboardType="phone-pad"
            className="flex-1 font-sans-medium text-base text-foreground" style={{textAlign: "right"}}/>
    );
}

export default ChangePhoneModal;
