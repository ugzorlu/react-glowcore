/**
 * TypeScript declarations for CSS module imports.
 * Allows importing .css files in TypeScript without type errors.
 */

declare module "*.css" {
	const content: string
	export default content
}
