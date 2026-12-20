import images from "@/constants/images";
import { publicImageSource } from "@/utils/publicImage";
import type { ImageSource } from "expo-image";

export const getAdImageSource = (item: any): ImageSource | number => {
    const source = item?.image_url || item?.path_image || item?.image || item?.url || item;
    if (typeof source === "number") return source;
    const path = typeof source === "string" ? source : source?.uri;
    if (!path?.trim()) return images.ad_1;
    if (typeof source === "object" && !/^https?:\/\//i.test(path)) return source;
    return publicImageSource(path, `ad:${item.ad_id ?? item.id ?? "fallback"}`, item);
};
