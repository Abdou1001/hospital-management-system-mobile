import type { ImageProps, ImageSource } from "expo-image";
import React, { memo, useEffect, useState } from "react";
import { useNetworkStore } from "@/store/network.store";
import { StyledImage } from "./AppImage";

type CachedImageProps = Pick<ImageProps, "style" | "contentFit" | "accessibilityLabel"> & {
    className?: string;
    source?: ImageSource | number;
    fallbackSource?: number;
    fallback?: React.ReactElement;
};

/** Public images only. Signed receipts must use cachePolicy="none". */
const CachedImage = ({
    source,
    fallbackSource,
    fallback,
    contentFit = "cover",
    ...props
}: CachedImageProps) => {
    const identity = typeof source === "number" ? String(source) : source?.cacheKey ?? source?.uri;
    const [failedKey, setFailedKey] = useState<string>();
    const failed = !!identity && failedKey === identity;

    useEffect(() => {
        if (!failed) return;
        // Retry only missed images when connectivity returns. Successful
        // disk hits stay on screen through network changes.
        return useNetworkStore.subscribe((next, previous) => {
            if (next.isOnline && !previous.isOnline) setFailedKey(undefined);
        });
    }, [failed]);

    const resolved = failed || !source ? fallbackSource : source;
    if (!resolved) return fallback ?? null;
    const remote = typeof resolved !== "number" && /^https?:\/\//i.test(resolved.uri ?? "");

    return (
        <StyledImage
            {...props}
            source={resolved}
            cachePolicy={remote ? "memory-disk" : "memory"}
            recyclingKey={identity}
            contentFit={contentFit}
            allowDownscaling
            enforceEarlyResizing
            transition={0}
            onError={remote ? () => setFailedKey(identity) : undefined}
        />
    );
};

export default memo(CachedImage);
