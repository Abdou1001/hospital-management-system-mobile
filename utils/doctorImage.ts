import images from "@/constants/images";
import {ImageSourcePropType} from "react-native";

export type DoctorImageData = {
    path_image?: string | null;
    gender?: string | null;
};

/**
 * The API and database use Arabic gender values ("ذكر" and "أنثى").
 * Keep the fallback local so it also works while the device is offline.
 */
export const getDoctorFallbackImage = (
    doctor?: DoctorImageData | null,
): ImageSourcePropType =>
    doctor?.gender === "أنثى" ? images.femaleDoctor : images.maleDoctor;

export const getDoctorImageSource = (
    doctor?: DoctorImageData | null,
): ImageSourcePropType => {
    const pathImage = doctor?.path_image?.trim();

    return pathImage ? {uri: pathImage} : getDoctorFallbackImage(doctor);
};
