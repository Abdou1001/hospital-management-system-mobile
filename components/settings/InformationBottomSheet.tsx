import Constants from "expo-constants";
import * as Application from "expo-application";
import {Image, Linking, Pressable, Text, View} from "react-native";

import ExpandableModal from "@/components/ui/ExpandableModal";
import {
    hospitalInformationContent,
    InformationPageKey,
    InformationSection,
} from "@/content/hospital-information";
import {icons} from "@/constants/icons";
import {LEGAL_URLS} from "@/constants/legal-urls";
import {toast} from "@/lib/toast";
import {useSemanticColors} from "@/constants/semantic-colors";

interface InformationBottomSheetProps {
    visible: boolean;
    page: InformationPageKey | null;
    onClose: () => void;
}

const renderSection = (section: InformationSection, index: number) => {
    const noticeClass =
        section.notice === "primary"
            ? "border border-primary/25 bg-primary-muted p-4"
            : section.notice === "warning"
              ? "border border-warning/25 bg-warning-muted p-4"
              : "";

    return (
        <View key={`${section.heading ?? "section"}-${index}`} className={`mb-5 ${noticeClass}`}>
            {section.heading ? (
                <Text className="mb-2 text-right font-sans-bold text-base text-foreground">
                    {section.heading}
                </Text>
            ) : null}

            {section.paragraphs?.map((paragraph, paragraphIndex) => (
                <Text
                    key={paragraphIndex}
                    className="mb-2 text-right font-sans-medium text-sm leading-7 text-muted-foreground">
                    {paragraph}
                </Text>
            ))}

            {section.deletionLink && (
                <Text accessibilityRole="link" className="text-right font-sans-bold text-primary underline"
                    onPress={() => Linking.openURL(LEGAL_URLS.deleteAccount).catch(() =>
                        toast.error("تعذر فتح صفحة حذف الحساب. يرجى المحاولة مجددًا.")
                    )}>
                    حذف الحساب
                </Text>
            )}
            {section.bullets?.map((bullet, bulletIndex) => (
                <View key={bulletIndex} className="mb-2 flex-row-reverse items-start gap-2">
                    <View className="mt-2 size-1.5 rounded-full bg-primary" />
                    <Text className="flex-1 text-right font-sans-medium text-sm leading-7 text-muted-foreground">
                        {bullet}
                    </Text>
                </View>
            ))}
        </View>
    );
};

const InformationBottomSheet: React.FC<InformationBottomSheetProps> = ({
    visible,
    page,
    onClose,
}) => {
    const colors = useSemanticColors();
    const content = page ? hospitalInformationContent[page] : null;
    const appVersion =
        Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? "";
    const isAbout = page === "about";
    const externalUrl =
        page === "about"
            ? LEGAL_URLS.about
            : page === "privacy"
              ? LEGAL_URLS.privacyPolicy
              : LEGAL_URLS.termsOfUse;

    if (!content) return null;

    return (
        <ExpandableModal
            visible={visible}
            onClose={onClose}
            title={content.title}
            subtitle={content.subtitle}
            iconName={isAbout ? "information-circle-outline" : "document-text-outline"}
            iconColor={colors.primary}
            iconBgClass="bg-primary-muted"
            normalSnapRatio={0.1}
            resetScrollOnOpen>
            {isAbout ? (
                <View className="mb-6 items-center border-b border-border pb-5">
                    <View className="size-24 items-center justify-center rounded-3xl border border-primary/20 bg-primary-muted p-3">
                        <Image
                            source={icons.logo}
                            className="size-full"
                            resizeMode="contain"
                            accessibilityLabel="شعار مستشفى حضرموت"
                        />
                    </View>
                    <Text className="mt-3 text-center font-sans-bold text-lg text-foreground">
                        مستشفى حضرموت
                    </Text>
                </View>
            ) : null}

            {content.sections.map(renderSection)}

            <View className="border-t border-border pt-4">
                {content.lastUpdated ? (
                    <Text className="text-right font-sans-medium text-xs text-muted-foreground">
                        {content.lastUpdated}
                    </Text>
                ) : null}
                {isAbout && appVersion ? (
                    <Text className="text-center font-sans-medium text-xs text-muted-foreground">
                        إصدار التطبيق {appVersion}
                    </Text>
                ) : null}
                <Pressable
                    onPress={() => Linking.openURL(externalUrl).catch(() => {})}
                    className="mt-4 self-start active:opacity-70">
                    <Text className="font-sans-bold text-xs text-primary">
                        عرض النسخة على الموقع الإلكتروني
                    </Text>
                </Pressable>
            </View>
        </ExpandableModal>
    );
};

export default InformationBottomSheet;
