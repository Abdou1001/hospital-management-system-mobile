import {HospitalLogo} from "@/components/shared/AppImage";
import * as SplashScreen from "expo-splash-screen";
import React, {
    createContext,
    PropsWithChildren,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {Appearance, StyleSheet, useWindowDimensions, View} from "react-native";
import Animated, {
    Easing,
    runOnJS,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withTiming,
} from "react-native-reanimated";

type LogoTarget = {
    x: number;
    y: number;
    width: number;
    height: number;
};

type SplashTransitionContextValue = {
    isHeaderLogoHidden: boolean;
    registerLogoTarget: (target: LogoTarget) => void;
};

const SplashTransitionContext = createContext<SplashTransitionContextValue>({
    isHeaderLogoHidden: false,
    registerLogoTarget: () => undefined,
});

export const useSplashTransition = () => useContext(SplashTransitionContext);

const LOGO_HOLD_DURATION = 300;
const TRANSITION_DURATION = 1000;
const CONTENT_FADE_DURATION = 350;

const AnimatedSplash = ({children}: PropsWithChildren) => {
    const {width: windowWidth, height: windowHeight} = useWindowDimensions();
    const initialColorScheme = useRef(Appearance.getColorScheme()).current;
    const reduceMotion = useReducedMotion();
    const [target, setTarget] = useState<LogoTarget | null>(null);
    const [nativeHidden, setNativeHidden] = useState(false);
    const [fallbackRequested, setFallbackRequested] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const targetRef = useRef<LogoTarget | null>(null);
    const overlayOriginRef = useRef({x: 0, y: 0});
    const overlayRef = useRef<View>(null);
    const hasStartedRef = useRef(false);
    const overlayPreparedRef = useRef(false);
    const overlayLaidOut = useRef(false);
    const logoLoaded = useRef(false);

    const contentOpacity = useSharedValue(0);
    const backdropOpacity = useSharedValue(1);
    const logoTranslateX = useSharedValue(0);
    const logoTranslateY = useSharedValue(0);
    const logoScale = useSharedValue(1);
    const logoOpacity = useSharedValue(1);

    const initialLogoSize = Math.min(Math.min(windowWidth, windowHeight) * 0.38, 200);
    const initialLogoX = (windowWidth - initialLogoSize) / 2;
    const initialLogoY = (windowHeight - initialLogoSize) / 2;

    const contentStyle = useAnimatedStyle(() => ({
        opacity: contentOpacity.value,
    }));
    const backdropStyle = useAnimatedStyle(() => ({
        opacity: backdropOpacity.value,
    }));
    const logoContainerStyle = useAnimatedStyle(() => ({
        opacity: logoOpacity.value,
        transform: [
            {translateX: logoTranslateX.value},
            {translateY: logoTranslateY.value},
        ],
    }));
    const logoStyle = useAnimatedStyle(() => ({
        transform: [
            {scale: logoScale.value},
        ],
    }));

    const completeTransition = useCallback(() => {
        setIsComplete(true);
    }, []);

    const registerLogoTarget = useCallback((nextTarget: LogoTarget) => {
        if (nextTarget.width <= 0 || nextTarget.height <= 0 || hasStartedRef.current) {
            return;
        }

        targetRef.current = nextTarget;
        setTarget(nextTarget);
    }, []);

    const prepareOverlay = useCallback(() => {
        // Keep the native splash up until the bundled logo can take over.
        if (!overlayLaidOut.current || !logoLoaded.current || overlayPreparedRef.current) return;

        overlayPreparedRef.current = true;
        logoTranslateX.value = 0;
        logoTranslateY.value = 0;
        logoScale.value = 1;
        logoOpacity.value = 1;
        contentOpacity.value = 0;
        backdropOpacity.value = 1;
        const continueAfterMeasurement = (x = 0, y = 0) => {
            // The target is measured in window coordinates too, so both values
            // remain correct when the app content starts below the status bar.
            overlayOriginRef.current = {x, y};
            setNativeHidden(true);
            void SplashScreen.hideAsync().catch(() => undefined);

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    if (!targetRef.current) setFallbackRequested(true);
                });
            });
        };

        if (overlayRef.current) {
            overlayRef.current.measureInWindow(continueAfterMeasurement);
        } else {
            continueAfterMeasurement();
        }
    }, [
        backdropOpacity,
        contentOpacity,
        logoOpacity,
        logoScale,
        logoTranslateX,
        logoTranslateY,
    ]);

    useEffect(() => {
        if (!nativeHidden || hasStartedRef.current || (!target && !fallbackRequested)) {
            return;
        }

        hasStartedRef.current = true;
        const holdDuration = reduceMotion ? 0 : LOGO_HOLD_DURATION;
        const transitionDuration = reduceMotion ? 0 : TRANSITION_DURATION;
        const contentFadeDuration = reduceMotion ? 0 : CONTENT_FADE_DURATION;
        const contentFadeDelay = reduceMotion
            ? 0
            : LOGO_HOLD_DURATION + TRANSITION_DURATION - CONTENT_FADE_DURATION;

        if (target) {
            const initialCenterX = initialLogoX + initialLogoSize / 2;
            const initialCenterY = initialLogoY + initialLogoSize / 2;
            const targetCenterX = target.x + target.width / 2 - overlayOriginRef.current.x;
            const targetCenterY = target.y + target.height / 2 - overlayOriginRef.current.y;
            const animation = {
                duration: transitionDuration,
                easing: Easing.inOut(Easing.cubic),
            };

            logoTranslateX.value = withDelay(
                holdDuration,
                withTiming(targetCenterX - initialCenterX, animation),
            );
            logoTranslateY.value = withDelay(
                holdDuration,
                withTiming(targetCenterY - initialCenterY, animation),
            );
            logoScale.value = withDelay(
                holdDuration,
                withTiming(target.width / initialLogoSize, animation),
            );
        } else {
            logoOpacity.value = withTiming(0, {
                duration: reduceMotion ? 0 : 180,
                easing: Easing.out(Easing.cubic),
            });
        }

        contentOpacity.value = withDelay(target ? contentFadeDelay : 0, withTiming(1, {
            duration: target ? contentFadeDuration : reduceMotion ? 0 : 180,
            easing: Easing.out(Easing.cubic),
        }));
        backdropOpacity.value = withDelay(target ? contentFadeDelay : 0, withTiming(
            0,
            {
                duration: target ? contentFadeDuration : reduceMotion ? 0 : 180,
                easing: Easing.out(Easing.cubic),
            },
            (finished) => {
                if (finished) runOnJS(completeTransition)();
            },
        ));
    }, [
        backdropOpacity,
        completeTransition,
        contentOpacity,
        fallbackRequested,
        initialLogoSize,
        initialLogoX,
        initialLogoY,
        logoScale,
        logoOpacity,
        logoTranslateX,
        logoTranslateY,
        nativeHidden,
        reduceMotion,
        target,
    ]);

    const contextValue = useMemo(
        () => ({
            isHeaderLogoHidden: !isComplete,
            registerLogoTarget,
        }),
        [isComplete, registerLogoTarget],
    );

    return (
        <SplashTransitionContext.Provider value={contextValue}>
            <Animated.View style={[styles.content, contentStyle]}>{children}</Animated.View>
            {!isComplete ? (
                <View
                    ref={overlayRef}
                    pointerEvents="none"
                    style={StyleSheet.absoluteFill}
                    onLayout={() => {
                        overlayLaidOut.current = true;
                        prepareOverlay();
                    }}>
                    <Animated.View
                        style={[
                            StyleSheet.absoluteFill,
                            {backgroundColor: initialColorScheme === "dark" ? "#0F172A" : "#FFFFFF"},
                            backdropStyle,
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.logoContainer,
                            {width: initialLogoSize, height: initialLogoSize, left: initialLogoX, top: initialLogoY},
                            logoContainerStyle,
                        ]}>
                        <Animated.View style={[styles.logo, logoStyle]}>
                            <HospitalLogo
                                style={styles.logo}
                                onLoadEnd={() => {
                                    logoLoaded.current = true;
                                    prepareOverlay();
                                }}
                            />
                        </Animated.View>
                    </Animated.View>
                </View>
            ) : null}
        </SplashTransitionContext.Provider>
    );
};

const styles = StyleSheet.create({
    content: {
        flex: 1,
    },
    logoContainer: {
        position: "absolute",
    },
    logo: {
        height: "100%",
        width: "100%",
    },
});

export default AnimatedSplash;
