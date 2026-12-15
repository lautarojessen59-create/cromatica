// Phaser is served as a global (dist/vendor/phaser.min.js) so the bundle stays
// small and the same build works offline. This shim lets the source files use
// normal `import Phaser from 'phaser'`.
export default globalThis.Phaser
