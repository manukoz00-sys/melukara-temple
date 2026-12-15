import {build} from 'vite';
await build({
  configFile:false,publicDir:false,ssr:{noExternal:true},
  build:{ssr:'gallery-backend/index.mjs',outDir:'dist-gallery',minify:true,emptyOutDir:true,
    rolldownOptions:{external:['pg-native'],output:{entryFileNames:'index.mjs'}}}
});
