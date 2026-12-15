import {DatePickerInput} from "@/components/ui/DatePickerInput";
import {ExpandableModal} from "@/components/ui/ExpandableModal";
import {useSemanticColors} from "@/constants/semantic-colors";
import {Ionicons} from "@expo/vector-icons";
import React, {useState} from "react";
import {ActivityIndicator, Pressable, Text, View} from "react-native";

export const adenToday = () => new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Aden", year: "numeric", month: "2-digit", day: "2-digit"}).format(new Date());
type StopMode = "temporary" | "manual";

export function DoctorBookingStopModal({visible, onClose, onContinue}: {visible: boolean; onClose: () => void; onContinue: (reopenDate?: string) => void}) {
    const colors = useSemanticColors();
    const [mode, setMode] = useState<StopMode>("temporary");
    const [date, setDate] = useState("");
    const invalidDate = mode === "temporary" && (!date || date < adenToday());
    const option = (value: StopMode, title: string, text: string, icon: React.ComponentProps<typeof Ionicons>["name"]) => (
        <Pressable
            onPress={() => setMode(value)}
            className={`flex-row-reverse items-start gap-3 rounded-2xl border p-3.5 ${mode === value ? "border-secondary bg-secondary-muted" : "border-border bg-card"}`}>
            <Ionicons name={icon} size={20} color={mode === value ? colors.secondary : colors.mutedForeground}/>
            <View className="flex-1">
                <Text className="text-right font-sans-bold text-sm text-foreground">{title}</Text>
                <Text className="mt-1 text-right font-sans-medium text-xs leading-5 text-muted-foreground">{text}</Text>
            </View>
        </Pressable>
    );

    return (
        <ExpandableModal visible={visible} onClose={onClose} title="إيقاف استقبال الحجوزات" subtitle="اختر مدة إيقاف استقبال المواعيد" iconName="pause-circle-outline" iconColor={colors.error} iconBgClass="bg-error-muted">
            <View className="gap-3 p-4">
                <View className="flex-row-reverse items-start gap-2 rounded-2xl border border-warning/25 bg-warning-muted p-3">
                    <Ionicons name="warning-outline" size={19} color={colors.warning}/>
                    <Text className="flex-1 text-right font-sans-medium text-xs leading-5 text-warning">
                        سيتم إلغاء الحجوزات المتأثرة وإشعار المرضى من خلال النظام، ولن تستطيع استقبال أي حجوزات جديدة أثناء فترة الإيقاف.
                    </Text>
                </View>
                {option("temporary", "إيقاف مؤقت", "حدد تاريخ الاستئناف التلقائي للحجوزات.", "calendar-outline")}
                {mode === "temporary" ? <DatePickerInput value={date} onChange={setDate} label="تاريخ الاستئناف" placeholder="اختر تاريخًا من اليوم أو بعده" minYear={new Date().getFullYear()} maxYear={new Date().getFullYear() + 1} error={invalidDate && date ? "اختر تاريخًا من اليوم أو بعده" : undefined}/> : null}
                {option("manual", "إيقاف حتى الفتح اليدوي", "ستبقى الحجوزات مغلقة حتى تستأنفها بنفسك.", "hand-left-outline")}
                <View className="mt-2 flex-row-reverse gap-3">
                    <Pressable disabled={invalidDate} onPress={() => onContinue(mode === "temporary" ? date : undefined)} className={`flex-1 items-center rounded-2xl py-3.5 ${invalidDate ? "bg-disabled" : "bg-error"}`}>
                        <Text className={`font-sans-bold text-sm ${invalidDate ? "text-disabled-foreground" : "text-primary-foreground"}`}>متابعة</Text>
                    </Pressable>
                    <Pressable onPress={onClose} className="items-center rounded-2xl border border-border bg-card px-5 py-3.5">
                        <Text className="font-sans-bold text-sm text-foreground">تراجع</Text>
                    </Pressable>
                </View>
            </View>
        </ExpandableModal>
    );
}

export function DoctorBookingConfirmationModal({visible, reopening, reopenDate, pending, onClose, onConfirm}: {visible: boolean; reopening: boolean; reopenDate?: string; pending: boolean; onClose: () => void; onConfirm: () => void}) {
    const colors = useSemanticColors();
    const stopText = reopenDate ? `سيتم استئناف الحجوزات تلقائيًا في ${reopenDate}.` : "ستبقى الحجوزات متوقفة حتى الفتح اليدوي.";
    const actionColor = reopening ? colors.secondary : colors.error;

    return (
        <ExpandableModal visible={visible} onClose={() => !pending && onClose()} title={reopening ? "استئناف استقبال الحجوزات" : "تأكيد إيقاف الحجوزات"} subtitle={reopening ? "السماح للمرضى بالحجز من جديد" : "راجع أثر العملية قبل المتابعة"} iconName={reopening ? "play-circle-outline" : "alert-circle-outline"} iconColor={actionColor} iconBgClass={reopening ? "bg-secondary-muted" : "bg-error-muted"}>
            <View className="gap-4 p-4">
                <Text className="text-right font-sans-medium text-sm leading-6 text-foreground">
                    {reopening ? "هل تريد استئناف استقبال الحجوزات والسماح للمرضى بحجز المواعيد لديك من جديد؟" : "سيؤدي إيقاف استقبال الحجوزات إلى إلغاء الحجوزات المتأثرة بفترة الإيقاف، وسيتم إشعار المرضى المتأثرين بذلك. هل أنت متأكد من المتابعة؟"}
                </Text>
                {!reopening ? <View className="rounded-xl bg-muted p-3"><Text className="text-right font-sans-semibold text-xs text-muted-foreground">{stopText}</Text></View> : null}
                <View className="flex-row-reverse gap-3">
                    <Pressable disabled={pending} onPress={onConfirm} className={`flex-1 flex-row-reverse items-center justify-center gap-2 rounded-2xl py-3.5 ${reopening ? "bg-secondary" : "bg-error"}`}>
                        {pending ? <ActivityIndicator size="small" color={colors.primaryForeground}/> : <Ionicons name={reopening ? "play" : "pause"} size={17} color={colors.primaryForeground}/>} 
                        <Text className="font-sans-bold text-sm text-primary-foreground">{pending ? "جارٍ التنفيذ..." : reopening ? "تأكيد الاستئناف" : "تأكيد الإيقاف"}</Text>
                    </Pressable>
                    <Pressable disabled={pending} onPress={onClose} className="rounded-2xl border border-border bg-card px-5 py-3.5">
                        <Text className="font-sans-bold text-sm text-foreground">تراجع</Text>
                    </Pressable>
                </View>
            </View>
        </ExpandableModal>
    );
}

export function DoctorBookingResultModal({visible, reopening, cancelledCount, onClose}: {visible: boolean; reopening: boolean; cancelledCount?: number; onClose: () => void}) {
    const colors = useSemanticColors();
    const text = reopening ? "تم استئناف استقبال الحجوزات بنجاح، ويمكن للمرضى حجز المواعيد لديك من جديد." : typeof cancelledCount === "number" ? `تم إيقاف استقبال الحجوزات بنجاح. تم إلغاء ${cancelledCount} حجوزات متأثرة.` : "تم إيقاف استقبال الحجوزات بنجاح. لن تستطيع استقبال حجوزات جديدة حتى يتم الاستئناف.";

    return (
        <ExpandableModal visible={visible} onClose={onClose} title={reopening ? "تم استئناف الحجوزات" : "تم إيقاف الحجوزات"} subtitle="تم تحديث حالة الحجوزات" iconName="checkmark-circle-outline" iconColor={colors.success} iconBgClass="bg-success-muted">
            <View className="gap-5 p-4">
                <Text className="text-right font-sans-medium text-sm leading-6 text-foreground">{text}</Text>
                <Pressable onPress={onClose} className="items-center rounded-2xl bg-secondary py-3.5"><Text className="font-sans-bold text-sm text-secondary-foreground">حسنًا</Text></Pressable>
            </View>
        </ExpandableModal>
    );
}
