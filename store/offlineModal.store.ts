import { create } from "zustand";

interface OfflineModalState {
    isOpen: boolean;
    openOfflineModal: () => void;
    closeOfflineModal: () => void;
}

export const useOfflineModalStore = create<OfflineModalState>((set) => ({
    isOpen: false,
    openOfflineModal: () => set({ isOpen: true }),
    closeOfflineModal: () => set({ isOpen: false }),
}));

export const openOfflineModalGlobal = () => {
    useOfflineModalStore.getState().openOfflineModal();
};
