import { Image as ExpoImage, ImageProps, ImageSource } from "expo-image";
import { styled } from "nativewind";
import React, { memo, useEffect, useMemo, useState } from "react";

const StyledExpoImage = styled(ExpoImage);

type CachedImageProps = Omit<ImageProps, "cachePolicy" | "onError" | "source"> & {
    source?: ImageProps["source"];
    fallbackSource?: ImageProps["source"];
    /**
     * Keep this stable for an unchanged image. Change it only when the server
     * reports a new image revision (for example `updated_at`).
     */
    cacheKey?: string;
    cachePolicy?: ImageProps["cachePolicy"];
    onError?: ImageProps["onError"];
};

const getSourceIdentity = (source?: ImageProps["source"]) => {
    if (typeof source === "string" || typeof source === "number") return String(source);
    if (source && !Array.isArray(source) && "uri" in source) {
        return `${source.uri ?? ""}:${source.cacheKey ?? ""}`;
    }
    return "";
};

const isRemoteSource = (source?: ImageProps["source"]): boolean => {
    if (typeof source === "string") return /^https?:\/\//i.test(source);
    if (Array.isArray(source)) return source.some(isRemoteSource);
    return !!(
        source &&
        typeof source === "object" &&
        "uri" in source &&
        typeof source.uri === "string" &&
        /^https?:\/\//i.test(source.uri)
    );
};

const withCacheKey = (
    source: ImageProps["source"],
    cacheKey?: string,
): ImageProps["source"] => {
    if (!source || typeof source === "number" || typeof source === "string" || Array.isArray(source)) {
        return source;
    }

    if ("uri" in source && source.uri) {
        return {
            ...source,
            cacheKey: cacheKey ?? source.cacheKey ?? source.uri,
        } as ImageSource;
    }

    return source;
};

/**
 * Displays public images with Expo Image's disk cache. It deliberately does
 * not belong in payment receipts or other user-sensitive image flows.
 */
const CachedImage = ({
    source,
    fallbackSource,
    cacheKey,
    cachePolicy = "disk",
    onError,
    contentFit = "cover",
    allowDownscaling = true,
    enforceEarlyResizing = true,
    ...props
}: CachedImageProps) => {
    const sourceIdentity = `${getSourceIdentity(source)}:${cacheKey ?? ""}`;
    const [didFail, setDidFail] = useState(false);

    useEffect(() => {
        setDidFail(false);
    }, [sourceIdentity]);

    const resolvedSource = useMemo(
        () => withCacheKey(didFail ? fallbackSource ?? source : source ?? fallbackSource, cacheKey),
        [cacheKey, didFail, fallbackSource, source],
    );
    const resolvedCachePolicy = isRemoteSource(resolvedSource)
        ? cachePolicy
        : "none";

    return (
        <StyledExpoImage
            {...props}
            source={resolvedSource}
            cachePolicy={resolvedCachePolicy}
            contentFit={contentFit}
            allowDownscaling={allowDownscaling}
            enforceEarlyResizing={enforceEarlyResizing}
            transition={0}
            onError={(event) => {
                if (!didFail && fallbackSource) setDidFail(true);
                onError?.(event);
            }}
        />
    );
};

export default memo(CachedImage);
