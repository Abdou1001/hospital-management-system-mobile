import { useCallback } from "react";
import { getIsOnline } from "@/store/network.store";
import { openOfflineModalGlobal } from "@/store/offlineModal.store";

export function useOnlineGuard() {
    /**
     * Checks if online. If offline, opens the offline modal and returns false.
     * If online, returns true.
     */
    const checkOnline = useCallback((): boolean => {
        const isOnline = getIsOnline();
        if (!isOnline) {
            openOfflineModalGlobal();
            return false;
        }
        return true;
    }, []);

    /**
     * Wraps an action so that it only runs if the device is online.
     * If offline, pops up the offline modal and prevents execution.
     */
    const executeIfOnline = useCallback(
        <T>(action: () => T): T | undefined => {
            if (!checkOnline()) {
                return undefined;
            }
            return action();
        },
        [checkOnline]
    );

    return {
        checkOnline,
        executeIfOnline,
    };
}
