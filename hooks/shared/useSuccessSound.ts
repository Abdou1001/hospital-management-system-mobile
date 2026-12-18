import {useAudioPlayer, useAudioPlayerStatus} from "expo-audio";
import {useCallback, useEffect, useRef} from "react";

const successSound = require("../../assets/images/sounds/Apple Pay Sound Effect _ Payment Success SFX.mp3");

/**
 * Preloads the bundled confirmation sound and safely reuses one player for
 * successive successful actions. expo-audio releases the player on unmount.
 */
export const useSuccessSound = () => {
    const player = useAudioPlayer(successSound);
    const status = useAudioPlayerStatus(player);
    const isStartingRef = useRef(false);

    useEffect(() => {
        if (!status.playing) {
            isStartingRef.current = false;
        }
    }, [status.playing]);

    return useCallback(() => {
        if (isStartingRef.current || status.playing) {
            return;
        }

        isStartingRef.current = true;

        try {
            void player.seekTo(0).catch(() => undefined);
            player.play();
        } catch {
            // Sound feedback must never affect a completed booking action.
            isStartingRef.current = false;
        }
    }, [player, status.playing]);
};
