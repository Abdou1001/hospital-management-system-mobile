import { useThemeStore } from "@/store/theme.store";

const lightSemanticColors = {
    background: "#F3F4F6",
    card: "#FFFFFF",
    input: "#FFFFFF",
    muted: "#F8FAFC",
    primary: "#007AC2",
    primaryForeground: "#FFFFFF",
    primaryText: "#0369A1",
    primaryMuted: "#EAF5FF",
    secondary: "#15803D",
    secondaryForeground: "#FFFFFF",
    secondaryText: "#166534",
    secondaryMuted: "#E8F5EC",
    foreground: "#0F172A",
    mutedForeground: "#64748B",
    border: "#E2E8F0",
    disabled: "#E2E8F0",
    disabledForeground: "#64748B",
    success: "#15803D",
    successMuted: "#E8F5EC",
    warning: "#D97706",
    warningText: "#92400E",
    warningMuted: "#FEF3C7",
    error: "#DC2626",
    errorText: "#991B1B",
    errorMuted: "#FEE2E2",
    info: "#007AC2",
    infoMuted: "#EAF5FF",
    shadow: "#0F172A",
} as const;

type SemanticColors = {
    [Key in keyof typeof lightSemanticColors]: string;
};

const darkSemanticColors: SemanticColors = {
    background: "#0F172A",
    card: "#1E293B",
    input: "#172033",
    muted: "#172033",
    primary: "#38BDF8",
    primaryForeground: "#0F172A",
    primaryText: "#7DD3FC",
    primaryMuted: "#172F46",
    secondary: "#4ADE80",
    secondaryForeground: "#0F172A",
    secondaryText: "#86EFAC",
    secondaryMuted: "#15382D",
    foreground: "#F8FAFC",
    mutedForeground: "#94A3B8",
    border: "#334155",
    disabled: "#334155",
    disabledForeground: "#94A3B8",
    success: "#4ADE80",
    successMuted: "#15382D",
    warning: "#FBBF24",
    warningText: "#FDE68A",
    warningMuted: "#422D0B",
    error: "#FB7185",
    errorText: "#FDA4AF",
    errorMuted: "#4C1D2A",
    info: "#38BDF8",
    infoMuted: "#172F46",
    shadow: "#020617",
};

const colorVariables = {
    background: "--app-background",
    card: "--app-card",
    input: "--app-input",
    muted: "--app-muted",
    primary: "--app-primary",
    primaryForeground: "--app-primary-foreground",
    primaryText: "--app-primary-text",
    primaryMuted: "--app-primary-muted",
    secondary: "--app-secondary",
    secondaryForeground: "--app-secondary-foreground",
    secondaryText: "--app-secondary-text",
    secondaryMuted: "--app-secondary-muted",
    foreground: "--app-foreground",
    mutedForeground: "--app-muted-foreground",
    border: "--app-border",
    disabled: "--app-disabled",
    disabledForeground: "--app-disabled-foreground",
    success: "--app-success",
    successMuted: "--app-success-muted",
    warning: "--app-warning",
    warningText: "--app-warning-text",
    warningMuted: "--app-warning-muted",
    error: "--app-error",
    errorText: "--app-error-text",
    errorMuted: "--app-error-muted",
    info: "--app-info",
    infoMuted: "--app-info-muted",
    shadow: "--app-shadow",
} as const;

const toVariables = (colors: SemanticColors) =>
    Object.fromEntries(
        Object.entries(colorVariables).map(([name, variable]) => [
            variable,
            colors[name as keyof SemanticColors],
        ]),
    ) as Record<`--${string}`, string>;

export const semanticColorVariables = {
    light: toVariables(lightSemanticColors),
    dark: toVariables(darkSemanticColors),
} as const;

/** Uses the persisted app hook directly; it does not depend on NativeWind. */
export function useSemanticColors(): SemanticColors {
    const isDark = useThemeStore((state) => state.isDark);
    return isDark ? darkSemanticColors : lightSemanticColors;
}
