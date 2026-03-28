import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  lint: {
    options: {
      typeAware: false,
    },
  },
  fmt: {
    sortImports: {},
    sortPackageJson: true,
  },
});
