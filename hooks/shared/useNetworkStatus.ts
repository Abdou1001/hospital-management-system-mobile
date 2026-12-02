import { useNetworkStore, getIsOnline } from "@/store/network.store";

export function useNetworkStatus() {
    const isConnected = useNetworkStore((state) => state.isConnected);
    const isInternetReachable = useNetworkStore((state) => state.isInternetReachable);
    const isOnline = useNetworkStore((state) => state.isOnline);
    const status = useNetworkStore((state) => state.status);

    return {
        isConnected,
        isInternetReachable,
        isOnline,
        status,
        getIsOnline,
    };
}
