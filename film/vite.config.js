import path from 'path'
export default { assetsInclude: ['**/*.hdr'], root: path.resolve(__dirname), base: './', build: { outDir: '/tmp/film-build', emptyOutDir: true } }
