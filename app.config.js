const {build} = require("./eas.json");

// Supply the Firebase client file via a file-type EAS environment variable.
// The FCM service account belongs in EAS credentials, never in this bundle.
module.exports = ({config}) => {
    // Keep the dev launcher URL scheme out of store binaries.
    config.plugins.push(["expo-dev-client", {
        addGeneratedScheme: !process.env.EAS_BUILD_PROFILE || process.env.EAS_BUILD_PROFILE === "development",
    }]);
    const firebase = process.env.GOOGLE_SERVICES_JSON;
    if (firebase) config.android.googleServicesFile = firebase;

    if (process.env.EAS_BUILD === "true") {
        const profile = process.env.EAS_BUILD_PROFILE;
        const api = process.env.EXPO_PUBLIC_API_URL;
        const storage = process.env.EXPO_PUBLIC_STORAGE_URL;
        const production = new URL(build.production.env.EXPO_PUBLIC_API_URL);
        if (!api || !storage) throw new Error("Set both public API and storage URLs for this build profile.");
        for (const endpoint of [api, storage]) {
            const url = new URL(endpoint);
            if (url.protocol !== "https:" || url.username || url.password)
                throw new Error("EAS endpoints must be HTTPS URLs without credentials.");
            if (profile !== "production" && url.hostname === production.hostname)
                throw new Error("Use isolated test endpoints for non-production builds.");
        }
        if (process.env.EAS_BUILD_PLATFORM === "android" && profile !== "development" && !firebase)
            throw new Error("Set GOOGLE_SERVICES_JSON for Android notifications.");
    }
    return config;
};
