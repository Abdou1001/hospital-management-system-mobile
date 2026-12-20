const WEB_BASE_URL = "https://front-end-pi-plum.vercel.app";

export const LEGAL_URLS = {
    deleteAccount: `${WEB_BASE_URL}/delete-account`,
    about: `${WEB_BASE_URL}/about`,
    privacyPolicy: `${WEB_BASE_URL}/privacy-policy`,
    termsOfUse: `${WEB_BASE_URL}/terms-of-use`,
} as const;
