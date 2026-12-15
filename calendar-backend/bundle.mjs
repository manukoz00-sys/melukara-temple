import {build} from 'vite';
await build({
  configFile:false,publicDir:false,ssr:{noExternal:true},
  build:{ssr:'calendar-backend/index.mjs',outDir:'dist-calendar',minify:true,emptyOutDir:true,
    rolldownOptions:{external:['pg-native'],output:{entryFileNames:'index.mjs'}}}
});
