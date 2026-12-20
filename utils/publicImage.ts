import type { ImageSource } from "expo-image";

export type ImageRevision = {
    image_updated_at?: string | null;
    updated_at?: string | null;
};

export function publicImageSource(
    path: string,
    keyPrefix: string,
    record: ImageRevision,
): ImageSource {
    const value = path.trim();
    const base = process.env.EXPO_PUBLIC_STORAGE_URL || process.env.EXPO_PUBLIC_API_URL || "";
    let uri = /^https?:\/\//i.test(value)
        ? value
        : `${base.replace(/\/api\/?$/, "").replace(/\/$/, "")}/${value.replace(/^\//, "")}`;

    // The API replaces uploads with new UUID filenames. Editing other fields
    // must not invalidate those images. Older fixed URLs can use a revision.
    const immutable = /\/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\.webp(?:[?#]|$)/i.test(uri);
    const revision = record.image_updated_at || (!immutable && record.updated_at);
    // Glide compares the URL in memory even when a custom disk key is set.
    if (revision) {
        const [url, fragment] = uri.split("#", 2);
        uri = `${url}${url.includes("?") ? "&" : "?"}v=${encodeURIComponent(revision)}`;
        if (fragment) uri += `#${fragment}`;
    }
    return { uri, cacheKey: `${keyPrefix}:${uri}` };
}
