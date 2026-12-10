import { Easing } from "react-native-reanimated";

/**
 * One motion language for the whole app: quick, eased, no overshoot.
 * Springs with low damping read as "jiggly"; a decelerating curve reads as calm and premium.
 */
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const motion = { fast: 120, base: 220, slow: 320 } as const;
