import { create } from "zustand";
import NetInfo, { type NetInfoState } from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";

interface NetworkState {
    isConnected: boolean;
    isInternetReachable: boolean | null;
    isOnline: boolean;
    status: "checking" | "online" | "offline";
    setNetworkState: (state: Partial<NetInfoState>) => void;
}

// Track module-level online flag for synchronous checks (e.g., in axios interceptor)
let currentIsOnline = false;

export const getIsOnline = () => currentIsOnline;

export const useNetworkStore = create<NetworkState>((set) => ({
    isConnected: false,
    isInternetReachable: null,
    isOnline: false,
    status: "checking",

    setNetworkState: (state) => {
        const isConnected = state.isConnected ?? false;
        const reachabilityKnown = state.isInternetReachable !== null && state.isInternetReachable !== undefined;
        const isReachable = state.isInternetReachable === true;
        const online = isConnected && (isReachable || !reachabilityKnown);

        currentIsOnline = online;

        set({
            isConnected,
            isInternetReachable: state.isInternetReachable ?? null,
            isOnline: online,
            status: !reachabilityKnown && isConnected ? "checking" : online ? "online" : "offline",
        });

        // Sync with TanStack Query's online manager
        onlineManager.setOnline(online);
    },
}));

let unsubscribeNetwork: (() => void) | null = null;

// NetInfo.refresh publishes the fresh native state to the subscribed store.
export async function refreshNetworkState() {
    await NetInfo.refresh().catch(() => undefined);
}

/**
 * Initializes network monitoring once across the app lifecycle.
 */
export function initNetworkMonitoring(): () => void {
    if (unsubscribeNetwork) {
        return unsubscribeNetwork;
    }

    // The subscription supplies the initial state too. A separate fetch can
    // finish late and overwrite a more recent connectivity event.
    unsubscribeNetwork = NetInfo.addEventListener((state) => {
        useNetworkStore.getState().setNetworkState(state);
    });

    return () => {
        unsubscribeNetwork?.();
        unsubscribeNetwork = null;
    };
}
