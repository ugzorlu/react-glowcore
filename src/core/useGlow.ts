import { useRef, useEffect, useCallback } from "react"

/**
 * Display mode for glow effect.
 *
 * - `border`: Glow appears only on the element's border (default)
 * - `fill`: Glow appears on the border AND fills the inside of the element
 */
export type GlowDisplayMode = "border" | "fill"

/**
 * Style configuration for glow customization.
 * All properties map to CSS custom variables for flexible theming.
 *
 * All properties support both preset keys and custom values:
 * - color: Any CSS color value (e.g., 'rgb(...)', '#...', 'hsl(...)')
 * - padding: Any CSS size (e.g., '5px', '0.5rem') or number (auto-converts to px)
 * - blurRadius: Any percentage value (e.g., '70%', '150%') or number (auto-converts to %)
 */
export interface GlowStyleConfig {
	/** Glow color (CSS color value or preset key). Maps to --glow-color */
	color?: string
	/** Border thickness in pixels or preset key. Maps to --glow-padding */
	padding?: string | number
	/** Glow fade distance as percentage or preset key. Maps to --glow-blur-radius */
	blurRadius?: string | number
}

/**
 * Configuration options for the glow effect hook.
 *
 * Provides control over:
 * - Hook behavior (disabled state, display mode)
 * - Glow styling (color, thickness, blur radius)
 * - Animation behavior (fade-out on pointer leave)
 *
 * Style properties are applied as inline CSS custom properties to the element,
 * maintaining separation between behavioral logic (hook) and presentation (CSS).
 */
export interface GlowOptions {
	/**
	 * Disable the glow effect (respects prefers-reduced-motion by default).
	 *
	 * @default false
	 */
	disabled?: boolean

	/**
	 * Display mode for the glow effect.
	 *
	 * - `border` (default): Glow only appears on element edges
	 * - `fill`: Glow appears on edges and fills element interior
	 *
	 * The display mode is applied via `--glow-display-mode` CSS custom property,
	 * allowing CSS to conditionally apply mask properties for visual effect.
	 *
	 * @default "border"
	 */
	displayMode?: GlowDisplayMode

	/**
	 * Enable smooth fade animations for glow transitions.
	 *
	 * When enabled, the glow effect will smoothly fade in when cursor enters and fade out
	 * when cursor leaves. The fade-out duration is customizable via `fadeOutDuration`.
	 * When disabled, glow appears and disappears instantly with no animations.
	 *
	 * @default true
	 */
	smoothFade?: boolean

	/**
	 * Duration in milliseconds for the fade-out animation.
	 *
	 * Only used when smoothFade is true. Determines how long the glow takes to fade out
	 * after the cursor leaves the element. Fade-in animation is always 300ms to provide
	 * consistent visual feedback.
	 *
	 * @default 300
	 */
	fadeOutDuration?: number

	/**
	 * Optional style configuration for glow customization.
	 *
	 * Provides type-safe, programmatic control over glow styling.
	 * Properties are applied as inline CSS custom variables on the element.
	 * Supports both preset values (e.g., 'blue', 'thick') and custom values.
	 *
	 * This allows customization without modifying global CSS or using the
	 * `generateGlowStyles()` utility, though those approaches are still available.
	 *
	 * @example
	 * ```tsx
	 * // Using presets
	 * const { glowRef } = useGlow({
	 *   displayMode: 'fill',
	 *   style: {
	 *     color: 'blue',
	 *     padding: 'thick',
	 *     blurRadius: 'soft'
	 *   }
	 * })
	 *
	 * // Using custom values
	 * const { glowRef } = useGlow({
	 *   displayMode: 'fill',
	 *   style: {
	 *     color: 'rgb(59 130 246 / 1)',      // Custom RGB
	 *     padding: 6,                         // 6px (number auto-converts to px)
	 *     blurRadius: '150%'                  // Custom percentage
	 *   }
	 * })
	 *
	 * // Mix presets and custom values with fade-out
	 * const { glowRef } = useGlow({
	 *   displayMode: 'border',
	 *   fadeOut: true,
	 *   fadeOutDuration: 400,
	 *   style: {
	 *     color: 'rgb(0 255 0 / 1)',         // Custom green
	 *     padding: 'default',                // Preset 2px
	 *     blurRadius: 90                     // 90% (number auto-converts to %)
	 *   }
	 * })
	 * ```
	 *
	 * @default undefined (CSS variables use stylesheet defaults)
	 */
	style?: GlowStyleConfig
}

/**
 * Custom hook that applies a cursor-following glow effect to an HTML element.
 *
 * Generic over the element type (defaults to HTMLElement for maximum flexibility).
 *
 * **Behavior:**
 * - Listens for pointer enter/leave on the ref'd element
 * - Tracks pointer position within element bounds
 * - Updates CSS custom properties (--glow-x, --glow-y) on move
 * - Applies optional style configuration via CSS custom variables
 * - Sets display mode via --glow-display-mode for conditional CSS masking
 * - Respects user's prefers-reduced-motion preference
 * - Returns a Ref to attach to your target element
 *
 * **Return value:**
 * Returns `{ glowRef }` where `glowRef` is a `React.Ref<T>`.
 * Ref (not Ref) is used because it's what `useRef` returns and provides
 * predictable, consistent behavior for direct DOM access and element tracking.
 *
 * **Generic type parameter:**
 * @template T - The specific HTML element type. Defaults to HTMLElement.
 *               Useful for type safety (e.g., `useGlow<HTMLDivElement>()`)
 *
 * **Usage examples:**
 *
 * Simple usage:
 * ```tsx
 * const { glowRef } = useGlow()
 * return <div ref={glowRef}>Hover me!</div>
 * ```
 *
 * With explicit typing:
 * ```tsx
 * const { glowRef } = useGlow<HTMLDivElement>()
 * return <div ref={glowRef}>Hover me!</div>
 * ```
 *
 * With style customization and fill mode:
 * ```tsx
 * const { glowRef } = useGlow({
 *   displayMode: 'fill',
 *   style: {
 *     color: 'rgb(59 130 246 / 1)',     // Blue
 *     padding: '4px',
 *     blurRadius: '70%'
 *   }
 * })
 * return <div ref={glowRef}>Hover me!</div>
 * ```
 *
 * **CSS custom properties injected:**
 * - `--glow-x`: Horizontal cursor position in pixels (relative to element)
 * - `--glow-y`: Vertical cursor position in pixels (relative to element)
 * - `--glow-x-pct`: Normalized X (0-1)
 * - `--glow-y-pct`: Normalized Y (0-1)
 * - `--glow-display-mode`: Display mode ('border' or 'fill')
 * - `--glow-opacity`: Opacity value (0-1, used for fade-out animations)
 * - `--glow-color`: Glow color (if configured)
 * - `--glow-padding`: Border thickness (if configured)
 * - `--glow-blur-radius`: Glow fade distance (if configured)
 *
 * **Styling examples:**
 *
 * Vanilla CSS:
 * ```css
 * .glow-card {
 *   background: radial-gradient(
 *     circle at var(--glow-x, 50%) var(--glow-y, 50%),
 *     rgba(255, 0, 255, 0.5) 0%,
 *     transparent 40%
 *   );
 * }
 * ```
 *
 * Tailwind CSS (with arbitrary value support):
 * ```tsx
 * <div
 *   ref={glowRef}
 *   style={{
 *     background: `radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 50%), rgb(236 72 153 / 0.5) 0%, transparent 40%)`
 *   }}
 *   className="rounded-lg border border-pink-200 p-6"
 * >
 *   Hover me!
 * </div>
 * ```
 *
 * Reusable component with glow styling:
 * ```tsx
 * export function GlowCard({ children }: { children: React.ReactNode }) {
 *   const { glowRef } = useGlow<HTMLDivElement>()
 *   return (
 *     <div
 *       ref={glowRef}
 *       style={{
 *         background: `radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 50%), rgb(236 72 153 / 0.5) 0%, transparent 40%)`
 *       }}
 *       className="rounded-lg border border-pink-200 p-6 transition-all"
 *     >
 *       {children}
 *     </div>
 *   )
 * }
 * ```
 */
export function useGlow<T extends HTMLElement = HTMLDivElement>(
	options: GlowOptions = {},
) {
	const {
		disabled,
		displayMode = "border",
		smoothFade = true,
		fadeOutDuration = 300,
		style: styleConfig,
	} = options

	// Generic ref maintains type safety: ref.current is typed as T | null
	const ref = useRef<T | null>(null)

	/**
	 * Updates CSS variables with current pointer position.
	 * Calculates position relative to element's bounding box.
	 *
	 * **IMPORTANT:**
	 * - Uses direct DOM mutation for positional variables (no React state → 60fps safe)
	 * - Calculates both pixel + normalized coordinates
	 * - Always called on pointer move within element bounds
	 */
	const handlePointerMove = useCallback((e: PointerEvent) => {
		const el = ref.current
		if (!el) return

		const rect = el.getBoundingClientRect()

		const x = e.clientX - rect.left
		const y = e.clientY - rect.top

		const xPct = x / rect.width
		const yPct = y / rect.height

		// Updates position variables for cursor-following glow
		el.style.setProperty("--glow-x", `${x}px`)
		el.style.setProperty("--glow-y", `${y}px`)

		// Updates normalized coordinates (0-1 range) for flexible gradient calculations
		el.style.setProperty("--glow-x-pct", `${xPct}`)
		el.style.setProperty("--glow-y-pct", `${yPct}`)
	}, [])

	/**
	 * Attaches pointer move listener when pointer enters element.
	 * Debouncing is handled implicitly by pointer enter/leave events.
	 */
	const handlePointerEnter = useCallback(() => {
		const el = ref.current
		if (!el) return

		// Ensures fade-in uses default
		el.removeAttribute("data-glow-leaving")

		if (!smoothFade) {
			// Disables CSS transitions for instant appearance
			el.setAttribute("data-glow-no-transition", "")
		} else {
			// Enables transitions for smooth fade-in
			el.removeAttribute("data-glow-no-transition")
		}

		// Sets opacity to fully visible
		el.style.setProperty("--glow-opacity", "1")

		el.addEventListener("pointermove", handlePointerMove)
	}, [handlePointerMove, smoothFade])

	/**
	 * Handles pointer leaving element with optional smooth fade animation.
	 *
	 * **Behavior:**
	 * - If smoothFade is true: opacity fades to 0 over fadeOutDuration
	 * - If smoothFade is false: opacity goes to 0 instantly with no animation
	 *
	 * Fade-in animation always uses default value for consistent feel.
	 * Prevents unnecessary tracking when cursor is outside bounds.
	 */
	const handlePointerLeave = useCallback(() => {
		const el = ref.current
		if (!el) return

		el.removeEventListener("pointermove", handlePointerMove)

		if (!smoothFade) {
			// Disables CSS transitions for instant disappearance
			el.setAttribute("data-glow-no-transition", "")

			// Removes custom fade-out duration to prevent it from being used
			el.style.removeProperty("--glow-fade-out-duration")
		} else {
			// Ensures no-transition flag is removed so transitions work
			el.removeAttribute("data-glow-no-transition")

			// Switchs transition mode
			el.setAttribute("data-glow-leaving", "")

			// Sets custom fade-out duration via CSS variable (only used on leave)
			el.style.setProperty(
				"--glow-fade-out-duration",
				`${fadeOutDuration}ms`,
			)
		}

		// Sets opacity to 0 (instantly if !smoothFade, or animates with fadeOutDuration if smoothFade)
		el.style.setProperty("--glow-opacity", "0")
	}, [handlePointerMove, smoothFade, fadeOutDuration])

	/**
	 * Lifecycle: Attach/detach event listeners and apply static CSS configuration.
	 *
	 * **Setup (on mount or option changes):**
	 * 1. Early exit if disabled, prefers-reduced-motion is set, or is touch device
	 * 2. Apply static CSS variables from style config (--glow-color, --glow-padding, --glow-blur-radius)
	 * 3. Set display mode via --glow-display-mode for CSS conditional logic
	 * 4. Attach enter/leave listeners (move listeners attached on enter for efficiency)
	 *
	 * **Cleanup (on unmount or dependency change):**
	 * - Removes all listeners to prevent memory leaks
	 * - CSS variables remain applied (element-scoped, cleaned up by React)
	 *
	 * **Dependencies:**
	 * - Re-runs when disabled, displayMode, or styleConfig changes
	 * - Re-runs when event handlers are recreated
	 * - Ensures listeners reflect current configuration
	 */
	useEffect(() => {
		if (disabled) return

		const el = ref.current
		if (!el) return

		// Respects accessibility preference via disabling animations on request
		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches

		// Touch devices: skip entirely
		const isTouch = window.matchMedia("(pointer: coarse)").matches

		if (prefersReducedMotion || isTouch) return

		// Applies display mode as data attribute for CSS selector rules
		// Allows CSS to conditionally apply masking and padding based on display mode
		// - data-glow-mode="border": applies mask for border-only effect
		// - data-glow-mode="fill": removes mask for full glow fill effect
		el.setAttribute("data-glow-mode", displayMode)
		el.style.setProperty("--glow-display-mode", displayMode)

		// Applies style configuration CSS variables if provided
		// Allows programmatic customization of glow appearance without modifying global CSS
		if (styleConfig) {
			if (styleConfig.color) {
				el.style.setProperty("--glow-color", styleConfig.color)
			}
			if (styleConfig.padding !== undefined) {
				// Handle both string and number types
				const paddingValue =
					typeof styleConfig.padding === "number"
						? `${styleConfig.padding}px`
						: styleConfig.padding
				el.style.setProperty("--glow-padding", paddingValue)
			}
			if (styleConfig.blurRadius !== undefined) {
				// Handle both string and number types
				const radiusValue =
					typeof styleConfig.blurRadius === "number"
						? `${styleConfig.blurRadius}%`
						: styleConfig.blurRadius
				el.style.setProperty("--glow-blur-radius", radiusValue)
			}
		}

		el.addEventListener("pointerenter", handlePointerEnter)
		el.addEventListener("pointerleave", handlePointerLeave)

		// Cleanup: remove all listeners to prevent memory leaks
		return () => {
			el.removeEventListener("pointerenter", handlePointerEnter)
			el.removeEventListener("pointerleave", handlePointerLeave)
			el.removeEventListener("pointermove", handlePointerMove)

			// Cleans up any pending no-transition attribute
			el.removeAttribute("data-glow-no-transition")
		}
	}, [
		disabled,
		displayMode,
		smoothFade,
		styleConfig,
		handlePointerEnter,
		handlePointerLeave,
		handlePointerMove,
	])

	// Returns the fully-typed ref object
	return { glowRef: ref as React.Ref<T> }
}
