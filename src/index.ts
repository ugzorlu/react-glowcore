export { useGlow } from "./core/useGlow"
export { Glow } from "./components/Glow"

// Type exports for useGlow configuration
export type {
	GlowOptions,
	GlowStyleConfig,
	GlowDisplayMode,
} from "./core/useGlow"

// Glow effect styling utilities and configuration
export {
	GlowColors,
	GlowPaddings,
	GlowBlurRadii,
	generateGlowStyles,
	createGlowStyleFactory,
	type GlowColorKey,
	type GlowPaddingKey,
	type GlowBlurRadiusKey,
	type GlowConfig,
} from "./utils/glowConfig"
