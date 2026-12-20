import images from "@/constants/images";
import { useAds } from "@/hooks/ads/useAds";
import { useThemeStore } from "@/store/theme.store";
import React, { useEffect, useRef, useState } from "react";
import {
    FlatList,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    View,
} from "react-native";
import HomeAdsSkeleton from "@/components/skeletons/HomeAdsSkeleton";
import CachedImage from "@/components/shared/CachedImage";
import AdImageModal from "./AdImageModal";
import { getAdImageSource } from "@/utils/adImage";
export { getAdImageSource };

const CARD_HEIGHT = 300;

// إعلانات احتياطية في حال عدم توفر بيانات من السيرفر
const fallbackAds = [
    { id: "1", image: images.ad_1 },
    { id: "2", image: images.ad_2 },
];

const HomeAds = () => {
    const { isDark } = useThemeStore();
    // جلب البيانات (الإعلانات النشطة وغير المنتهية)
    const { data, isLoading } = useAds({
        status: "active",
        expired: "false",
    });
    // للـModal
    const [selectedAd, setSelectedAd] = useState<any>(null);

    const [activeIndex, setActiveIndex] = useState(0);
    const [containerWidth, setContainerWidth] = useState(0);

    const flatListRef = useRef<FlatList>(null);

    // استخراج الإعلانات والتأكد من أنها نشطة وغير منتهية
    const apiAds = (Array.isArray(data?.results) ? data.results : []).filter(
        (ad: any) => {
            if (ad.status && ad.status !== "active") return false;
            if (ad.expired === true) return false;
            return true;
        },
    );

    const ads = apiAds.length > 0 ? apiAds : fallbackAds;

    // عرض الإعلان داخل الصفحة
    const CARD_WIDTH = containerWidth > 0 ? containerWidth - 16 : 0;

    /*
     * الانتقال التلقائي كل 5 ثوانٍ
     */
    useEffect(() => {
        if (ads.length <= 1 || containerWidth === 0 || selectedAd !== null) {
            return;
        }

        const interval = setInterval(() => {
            setActiveIndex((prevIndex) => {
                const nextIndex =
                    prevIndex === ads.length - 1 ? 0 : prevIndex + 1;
                flatListRef.current?.scrollToIndex({
                    index: nextIndex,
                    animated: true,
                });
                return nextIndex;
            });
        }, 5000);

        return () => clearInterval(interval);
    }, [ads.length, containerWidth, selectedAd]);

    /*
     * معرفة الإعلان الحالي بعد انتهاء السحب
     */
    const handleMomentumScrollEnd = (
        event: NativeSyntheticEvent<NativeScrollEvent>,
    ) => {
        if (containerWidth === 0) return;

        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / containerWidth);

        setActiveIndex(index);
    };

    /*
     * الضغط على الإعلان
     */
    const handlePress = (item: any) => {
        setSelectedAd(item);
    };

    if (isLoading && containerWidth > 0) {
        return <HomeAdsSkeleton height={CARD_HEIGHT} width={containerWidth} />;
    }

    return (
        <>
            <View
                className="mt-3"
                onLayout={(event) => {
                    const width = event.nativeEvent.layout.width;
                    setContainerWidth(width);
                }}>
                {containerWidth > 0 && (
                    <FlatList
                        ref={flatListRef}
                        data={ads}
                        keyExtractor={(item, index) =>
                            String(item.ad_id || item.id || index)
                        }
                        horizontal
                        initialNumToRender={2}
                        maxToRenderPerBatch={2}
                        windowSize={3}
                        getItemLayout={(_, index) => ({length: containerWidth, offset: containerWidth * index, index})}
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        decelerationRate="fast"
                        onMomentumScrollEnd={handleMomentumScrollEnd}
                        renderItem={({item}) => (
                            <View
                                style={{
                                    width: containerWidth,
                                    alignItems: "center",
                                }}>
                                <Pressable
                                    onPress={() => handlePress(item)}
                                    className={`overflow-hidden rounded-3xl ${
                                        isDark ? "bg-slate-800" : "bg-slate-200"
                                    }`}
                                    style={{
                                        width: CARD_WIDTH,
                                        height: CARD_HEIGHT,
                                    }}>
                                    <CachedImage
                                        source={getAdImageSource(item)}
                                        fallbackSource={images.ad_1}
                                        contentFit="cover"
                                        className="size-full"
                                    />
                                </Pressable>
                            </View>
                        )}
                    />
                )}

                {/* مؤشرات الإعلانات */}
                {ads.length > 1 && (
                    <View className="mt-3 flex-row items-center justify-center gap-2">
                        {ads.map((_: any, index: number) => (
                            <View
                                key={index}
                                className={
                                    index === activeIndex
                                        ? `h-2 w-5 rounded-full ${isDark ? "bg-white" : "bg-muted-foreground"}`
                                        : `size-2 rounded-full ${isDark ? "bg-gray-400" : "bg-primary/20"}`
                                }
                            />
                        ))}
                    </View>
                )}
            </View>

            {/* الموديل */}
            <AdImageModal ad={selectedAd} setSelectedAd={setSelectedAd} />
        </>
    );
};

export default HomeAds;

