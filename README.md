## React Glowcore

React Glowcore is a headless, zero-clone, lightweight React primitive that applies a cursor-following glow effect to a single child element, activated only on hover.

It is designed for production use: tiny, dependency-free, fully customizable via CSS custom properties, and accessible by default. Unlike many alternatives, Glowcore never clones DOM nodes — you attach a single ref and the effect is applied with minimal runtime cost.

Key files

- [src/core/useGlow.ts](src/core/useGlow.ts) — Core hook and behavior
- [src/components/Glow.tsx](src/components/Glow.tsx) — Headless render-prop component wrapper
- [src/utils/glowConfig.ts](src/utils/glowConfig.ts) — Style helpers and presets
- [src/styles/glow.css](src/styles/glow.css) — Optional CSS with sensible defaults

Features

- Headless: no visual opinion, you control markup and styling
- Zero DOM cloning: single ref attach — no subtree duplication
- Tiny runtime: direct DOM mutations for 60fps-safe position updates
- Flexible API: `useGlow()` hook + `Glow` render-prop component
- Programmatic theming: `generateGlowStyles()` and `createGlowStyleFactory()`
- Accessibility: respects `prefers-reduced-motion` and disables on touch when appropriate

Why Glowcore is different

- Zero-clone design: Many glow/hover libraries clone or wrap children (which can break refs, context, and event semantics). Glowcore exposes a single ref you attach to your element — no cloning, no surprises.
- Performance-focused: position updates use direct element style mutation (no React state) for smooth 60fps tracking.
- Headless & tiny: minimal CSS is provided as an optional import — you get full control without forced markup or heavy frameworks.

Installation

Install from npm/yarn/pnpm:

```bash
npm install react-glowcore
# or
yarn add react-glowcore
# or
pnpm add react-glowcore
```

Usage

There are two main ways to use Glowcore: the `useGlow()` hook (recommended) and the `Glow` component wrapper.

1. Hook-first (recommended)

```tsx
import React from "react"
import { useGlow } from "react-glowcore"
import "react-glowcore/styles" // optional CSS defaults

function Card() {
	const { glowRef } = useGlow<HTMLDivElement>({
		displayMode: "border",
		style: { color: "blue", padding: "4px" },
	})

	return (
		<div
			ref={glowRef}
			className="glow rounded-lg p-6"
			style={{
				background: `radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 50%), rgb(236 72 153 / 0.5) 0%, transparent 40%)`,
			}}
		>
			Hover me!
		</div>
	)
}
```

2. Render-prop `Glow` component

```tsx
import React from "react"
import { Glow } from "react-glowcore"
import "react-glowcore/styles"

function Example() {
	return (
		<Glow>
			{(glowRef) => (
				<div ref={glowRef} className="glow card">
					Hover me!
				</div>
			)}
		</Glow>
	)
}
```

API Reference

- `useGlow<T extends HTMLElement = HTMLDivElement>(options?: GlowOptions)`
    - Returns: `{ glowRef: React.Ref<T> }` — attach `glowRef` to the element you want tracked.
    - `GlowOptions` (see [src/core/useGlow.ts](src/core/useGlow.ts)):
        - `disabled?: boolean` — disable the effect (defaults to false).
        - `displayMode?: 'border' | 'fill'` — visual mode; `border` shows glow only on edges, `fill` fills the interior as well.
        - `style?: { color?: string, padding?: string | number, blurRadius?: string | number }` — inline CSS variable overrides applied to the element.

- `Glow` component
    - Headless render-prop wrapper around `useGlow()`.
    - Children must be a function that receives the `glowRef` and returns a single element.

Style utilities

See [src/utils/glowConfig.ts](src/utils/glowConfig.ts) for typed helpers:

- `generateGlowStyles(config)` — returns an object of CSS custom properties you can pass to `style={}`.
- `createGlowStyleFactory(baseConfig)` — returns a factory function to reuse theme defaults.
- `GlowColors`, `GlowPaddings`, `GlowBlurRadii` — preset maps for quick themes.

Example — reusable factory

```tsx
import { createGlowStyleFactory } from "react-glowcore"

const cardGlow = createGlowStyleFactory({ color: "blue", padding: "default" })

// Use in JSX
//<div className="glow card" style={cardGlow()}>Card</div>
```

CSS integration

Glowcore ships optional CSS in [src/styles/glow.css](src/styles/glow.css). Import it to get sensible defaults and the pseudo-element glow layer.

```ts
import "react-glowcore/styles"
// or
import "react-glowcore/styles/glow.css"
```

CSS Custom Properties

You can control the visuals via CSS variables (applied to the target element):

- `--glow-color` — glow color (default: rgb(236 72 153 / 1))
- `--glow-padding` — border thickness (default: 2px)
- `--glow-blur-radius` — radial fade distance (default: 80%)
- `--glow-x`, `--glow-y` — pixel coordinates of the pointer (set by the hook)
- `--glow-display-mode` — `'border'` or `'fill'` (set by the hook)

Accessibility & behavior

- Respects `prefers-reduced-motion`: transitions and hover opacity are reduced.
- Hook disables itself early for touch-first devices to avoid noisy tracking on touch.
- Optionally set `disabled: true` via `useGlow()` to turn off behavior.

Implementation notes

- The hook updates `--glow-x`/`--glow-y` via direct DOM style mutation for high-performance pointer tracking. This avoids React re-renders while keeping the API ergonomic.
- The library is headless: you decide how to render the gradient (e.g., background, overlay) or use the provided pseudo-element in `glow.css`.

Comparison to other solutions

- No DOM cloning: Many libraries clone children to inject wrappers or overlays. Cloning can break refs, React context, or event ordering. Glowcore provides a single ref you attach directly.
- Minimal API surface: `useGlow()` + optional `Glow` wrapper and a small set of styling utilities.
- Lightweight: No external runtime dependencies, tiny bundle impact, and minimal CSS.

Browser support

Modern evergreen browsers are supported. The CSS uses CSS custom properties, masks, and radial gradients — fallbacks are straightforward (e.g., omit mask, use background styles).

Contributing

Contributions are welcome. Please open issues or PRs. Keep changes small and focused. Test cross-browser visuals when adjusting CSS.

License

This project is released under the terms in the repository `LICENSE` file.
