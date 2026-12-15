import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";

const MAX_IMAGE_DIMENSION = 1920;
const JPEG_QUALITY = 0.85;
const processedReceiptUris = new Set<string>();

export type PaymentReceiptImage = {
    uri: string;
    name: string;
    type: "image/jpeg";
};

export type PaymentReceiptImageSource = {
    uri: string;
    width?: number;
    height?: number;
};

export class PaymentReceiptImageError extends Error {
    constructor() {
        super("تعذر معالجة الصورة. اختر صورة أخرى أو التقط صورة بالكاميرا.");
        this.name = "PaymentReceiptImageError";
    }
}

/**
 * Decodes a locally selected image and writes a new JPEG receipt in the app
 * cache. The result is the only file used for preview and FormData upload.
 */
export async function processPaymentReceiptImage(
    source: PaymentReceiptImageSource,
): Promise<PaymentReceiptImage> {
    try {
        const width = source.width ?? 0;
        const height = source.height ?? 0;
        const longestSide = Math.max(width, height);
        const actions: ImageManipulator.Action[] = [];

        if (longestSide > MAX_IMAGE_DIMENSION) {
            actions.push({
                resize:
                    width >= height
                        ? { width: MAX_IMAGE_DIMENSION }
                        : { height: MAX_IMAGE_DIMENSION },
            });
        }

        const result = await ImageManipulator.manipulateAsync(source.uri, actions, {
            compress: JPEG_QUALITY,
            format: ImageManipulator.SaveFormat.JPEG,
        });

        processedReceiptUris.add(result.uri);

        return {
            uri: result.uri,
            name: `payment-receipt-${Date.now()}.jpg`,
            type: "image/jpeg",
        };
    } catch {
        throw new PaymentReceiptImageError();
    }
}

/** Deletes only JPEG files that were created by processPaymentReceiptImage. */
export async function cleanupPaymentReceiptImage(
    image?: PaymentReceiptImage | null,
) {
    if (!image || !processedReceiptUris.has(image.uri)) return;

    processedReceiptUris.delete(image.uri);

    try {
        await FileSystem.deleteAsync(image.uri, { idempotent: true });
    } catch {
        // Cache cleanup must never block a retry or a completed booking.
    }
}
