import "@/global.css";
import AnimatedSplash from "@/components/splash/AnimatedSplash";
import * as SplashScreen from "expo-splash-screen";
import "react-native-gesture-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";
// font
import { ThemeProvider } from "@/context/ThemeContext";
import AppContent from "@/store/providers/AppContent";
import {
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_600SemiBold,
    Cairo_700Bold,
    Cairo_800ExtraBold,
    useFonts,
} from "@expo-google-fonts/cairo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Keep the native splash visible until the matching animated layer is mounted.
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: (failureCount, error: any) => {
                // Do not retry on offline blocked or network aborts
                if (error?.isOfflineBlocked) return false;
                return failureCount < 2;
            },
            networkMode: "offlineFirst",
        },
        mutations: {
            networkMode: "online",
        },
    },
});

export const unstable_settings = {
    initialRouteName: "(tabs)",
};

export default function App() {
    const [fontsLoaded] = useFonts({
        Cairo_400Regular,
        Cairo_500Medium,
        Cairo_600SemiBold,
        Cairo_700Bold,
        Cairo_800ExtraBold,
    });

    if (!fontsLoaded) {
        return null;
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider>
                    <AnimatedSplash>
                        <AppContent />
                    </AnimatedSplash>
                </ThemeProvider>
            </QueryClientProvider>
        </GestureHandlerRootView>
    );
}

