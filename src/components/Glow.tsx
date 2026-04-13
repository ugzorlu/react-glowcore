import { useGlow } from "../core/useGlow"

/**
 * Generic component props.
 * @template T - The specific HTML element type. Defaults to HTMLElement.
 */
type Props<T extends HTMLElement = HTMLElement> = {
	/**
	 * Render prop that receives the glow tracking ref and returns a single element.
	 *
	 * The ref must be attached to the DOM element where you want the glow effect.
	 * The effect automatically listens to pointer events on that element.
	 *
	 * @example
	 * ```tsx
	 * // Simple usage - works seamlessly without explicit typing
	 * <Glow>
	 *   {(glowRef) => <div ref={glowRef} className="card">Hover me!</div>}
	 * </Glow>
	 *
	 * // With explicit typing for best IDE support
	 * <Glow<HTMLDivElement>>
	 *   {(glowRef) => <div ref={glowRef} className="card">Hover me!</div>}
	 * </Glow>
	 * ```
	 *
	 * Advantages of render prop pattern:
	 * - Zero DOM cloning (no subtree duplication)
	 * - Ref attached directly by your component
	 * - Single source of truth for ref attachment
	 * - Full type safety with element ref
	 */
	children: (glowRef: React.Ref<T>) => React.ReactNode
}

/**
 * Headless glow component using render prop pattern with generic typing.
 *
 * Provides a ref to attach to your element. The hook handles:
 * - Cursor position tracking within element bounds
 * - CSS variable injection (--glow-x, --glow-y)
 * - Accessibility (respects prefers-reduced-motion)
 * - Automatic cleanup on unmount
 * - Full type safety via generic type parameter
 *
 * Generic type parameter:
 * @template T - The specific HTML element type. Defaults to HTMLElement.
 *               For better type inference, use `<Glow<HTMLDivElement>>` when needed.
 *
 * Alternative: Use `useGlow()` hook directly for more control and flexibility.
 *
 * @see useGlow for hook-first API
 *
 * @example
 * ```tsx
 * <Glow>
 *   {(glowRef) => (
 *     <div
 *       ref={glowRef}
 *       style={{
 *         background: `radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 50%), rgb(236 72 153 / 0.5) 0%, transparent 40%)`
 *       }}
 *       className="rounded-lg p-6"
 *     >
 *       Hover me!
 *     </div>
 *   )}
 * </Glow>
 * ```
 */
export function Glow<T extends HTMLElement = HTMLDivElement>({
	children,
}: Props<T>) {
	// Internal hook manages hover listening and CSS variable updates
	// Generic typing ensures ref is properly typed for the specific element
	const { glowRef } = useGlow<T>()

	// Pass the tracking ref directly to the render prop
	// Type safety: glowRef is properly typed as RefObject<T>
	return <>{children(glowRef)}</>
}
