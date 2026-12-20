import images from "@/constants/images";
import { publicImageSource, type ImageRevision } from "@/utils/publicImage";

export type DoctorImageData = ImageRevision & {
    doctor_id?: number | string;
    path_image?: string | null;
    gender?: string | null;
};

/**
 * The API and database use Arabic gender values ("ذكر" and "أنثى").
 * Keep the fallback local so it also works while the device is offline.
 */
export const getDoctorFallbackImage = (
    doctor?: DoctorImageData | null,
): number =>
    doctor?.gender === "أنثى" ? images.femaleDoctor : images.maleDoctor;

export const getDoctorImageSource = (doctor?: DoctorImageData | null) =>
    doctor?.path_image?.trim()
        ? publicImageSource(doctor.path_image, `doctor:${doctor.doctor_id ?? "appointment"}`, doctor)
        : getDoctorFallbackImage(doctor);
