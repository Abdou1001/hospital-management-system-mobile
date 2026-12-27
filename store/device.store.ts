import {create} from "zustand";

interface DeviceState {
    deviceId: string | null;
    setDeviceId: (deviceId: string | null) => void;
}

/** Reactive copy of the device id used by notification requests. */
export const useDeviceStore = create<DeviceState>((set) => ({
    deviceId: null,
    setDeviceId: (deviceId) => set({deviceId}),
}));
