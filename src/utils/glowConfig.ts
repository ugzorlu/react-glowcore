/**
 * Configuration constants and utilities for customizing glow border effects.
 *
 * These exports enable type-safe, programmatic customization of glow styling
 * without modifying the CSS stylesheet directly.
 */

/**
 * Predefined glow color presets.
 * Use with CSS custom properties for consistent theming.
 *
 * @example
 * ```tsx
 * // Use presets
 * const style = generateGlowStyles({ color: 'blue' })
 *
 * // Or use custom values
 * const style = generateGlowStyles({ color: 'rgb(0 255 255 / 1)' })
 * const style = generateGlowStyles({ color: '#ff00ff' })
 * const style = generateGlowStyles({ color: 'hsl(120 100% 50% / 1)' })
 * ```
 */
export const GlowColors = {
	/** Default pink glow */
	pink: "rgb(236 72 153 / 1)",
	/** Blue glow */
	blue: "rgb(59 130 246 / 1)",
	/** Purple glow */
	purple: "rgb(147 51 234 / 1)",
	/** Green glow */
	green: "rgb(34 197 94 / 1)",
	/** Red glow */
	red: "rgb(239 68 68 / 1)",
	/** Amber glow */
	amber: "rgb(217 119 6 / 1)",
	/** Cyan glow */
	cyan: "rgb(34 211 238 / 1)",
	/** Rose glow */
	rose: "rgb(244 63 94 / 1)",
} as const

/**
 * RGB color values for TypeScript-first development.
 * Exported as const to maintain strictness and autocomplete.
 */
export type GlowColorKey = keyof typeof GlowColors

/**
 * Predefined glow border thickness presets.
 * Controls how thick the glowing border effect appears.
 *
 * @example
 * ```tsx
 * // Use presets
 * const style = generateGlowStyles({ padding: 'thick' })
 *
 * // Or use custom values (accepts string or number)
 * const style = generateGlowStyles({ padding: '8px' })
 * const style = generateGlowStyles({ padding: 5 })  // 5px
 * ```
 */
export const GlowPaddings = {
	/** Thin, subtle border */
	thin: "1px",
	/** Default border thickness */
	default: "2px",
	/** Medium, more prominent border */
	medium: "3px",
	/** Thick, bold border */
	thick: "4px",
	/** Extra thick border for large elements */
	extraThick: "6px",
} as const

/**
 * Type-safe padding values.
 */
export type GlowPaddingKey = keyof typeof GlowPaddings

/**
 * Predefined glow blur radius presets.
 * Controls how quickly the glow fades from the border.
 *
 * @example
 * ```tsx
 * // Use presets
 * const style = generateGlowStyles({ blurRadius: 'soft' })
 *
 * // Or use custom values (accepts string with % or number)
 * const style = generateGlowStyles({ blurRadius: '90%' })
 * const style = generateGlowStyles({ blurRadius: 110 })  // 110%
 * ```
 */
export const GlowBlurRadii = {
	/** Sharp fade - glow disappears quickly */
	sharp: "60%",
	/** Default fade */
	default: "80%",
	/** Soft fade - glow lingers longer */
	soft: "100%",
	/** Very soft fade - glow extends far from border */
	verysoft: "120%",
} as const

/**
 * Type-safe blur radius values.
 */
export type GlowBlurRadiusKey = keyof typeof GlowBlurRadii

/**
 * Type-safe configuration object for glow effect styling.
 * Can be used to apply consistent theming across components.
 *
 * Supports both preset values (e.g., 'blue', 'thick') and custom values
 * (e.g., 'rgb(255 0 0 / 1)', '8px', '150%').
 */
export interface GlowConfig {
	/** Glow color - use GlowColors presets or any CSS color value */
	color?: string | GlowColorKey
	/** Border thickness - use GlowPaddings presets or any CSS size value */
	padding?: string | number | GlowPaddingKey
	/** Glow fade distance - use GlowBlurRadii presets or any percentage value */
	blurRadius?: string | number | GlowBlurRadiusKey
}

/**
 * Generates CSS custom property style object from configuration.
 *
 * This utility function provides type-safe customization and handles
 * looking up preset values automatically. Supports both preset values and
 * custom values for all properties.
 *
 * @param config - Glow configuration object with optional color, padding, and blurRadius
 * @returns CSS variables object ready to use in React style prop
 *
 * @example
 * ```tsx
 * import { generateGlowStyles, GlowColors, GlowPaddings } from 'react-glowcore/utils/glowConfig'
 *
 * // Using presets
 * const blueGlow = generateGlowStyles({ color: 'blue', padding: 'thick' })
 *
 * // Mix presets and custom values
 * const customGlow = generateGlowStyles({
 *   color: GlowColors.purple,
 *   padding: '5px',
 *   blurRadius: '70%'
 * })
 *
 * // Use custom values entirely
 * const customColors = generateGlowStyles({
 *   color: 'rgb(255 0 0 / 1)',      // Custom red
 *   padding: '8px',                  // Custom thickness
 *   blurRadius: '150%'               // Custom fade
 * })
 *
 * // Apply to element
 * <div
 *   className="glow"
 *   style={generateGlowStyles({ color: 'blue', padding: 'default' })}
 * >
 *   Content
 * </div>
 * ```
 */
export function generateGlowStyles(
	config: GlowConfig = {},
): React.CSSProperties {
	const styles: Record<string, string> = {}

	// Resolve color value
	if (config.color) {
		const colorKey = config.color as GlowColorKey
		styles["--glow-color"] = GlowColors[colorKey] ?? config.color
	}

	// Resolve padding value (supports string keys, custom strings, or numbers)
	if (config.padding !== undefined) {
		const paddingKey = config.padding as GlowPaddingKey
		const paddingValue = GlowPaddings[paddingKey] ?? config.padding
		// Convert numbers to pixels
		const finalPadding =
			typeof paddingValue === "number"
				? `${paddingValue}px`
				: paddingValue
		styles["--glow-padding"] = finalPadding
	}

	// Resolve blur radius value (supports string keys, custom strings with %, or numbers)
	if (config.blurRadius !== undefined) {
		const blurKey = config.blurRadius as GlowBlurRadiusKey
		const blurValue = GlowBlurRadii[blurKey] ?? config.blurRadius
		// Convert numbers to percentages
		const finalBlur =
			typeof blurValue === "number" ? `${blurValue}%` : blurValue
		styles["--glow-blur-radius"] = finalBlur
	}

	return styles as React.CSSProperties
}

/**
 * Creates a reusable glow style factory for consistent theming across multiple elements.
 * Supports both preset and custom property values.
 *
 * @param config - Base glow configuration
 * @returns Function that returns CSS variables object, optionally merged with overrides
 *
 * @example
 * ```tsx
 * import { createGlowStyleFactory } from 'react-glowcore/utils/glowConfig'
 *
 * const createCardGlowStyle = createGlowStyleFactory({
 *   color: 'blue',
 *   padding: 'default'
 * })
 *
 * // Reuse with defaults
 * <div style={createCardGlowStyle()} className="glow">Card 1</div>
 *
 * // Override for specific element
 * <div style={createCardGlowStyle({ color: 'green' })} className="glow">Card 2</div>
 *
 * // Override with custom values
 * <div style={createCardGlowStyle({ color: 'rgb(0 255 255 / 1)', padding: '6px' })} className="glow">Card 3</div>
 * ```
 */
export function createGlowStyleFactory(baseConfig: GlowConfig) {
	return (overrides: GlowConfig = {}): React.CSSProperties => {
		return generateGlowStyles({ ...baseConfig, ...overrides })
	}
}
