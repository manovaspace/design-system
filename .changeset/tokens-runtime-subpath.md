---
"@manovaspace/tokens": minor
"@manovaspace/ui": patch
---

Add `@manovaspace/tokens/runtime` subpath without `@material/material-color-utilities` and switch `TokenProvider` and `ThemeColorSync` to use it so client bundles exclude the HCT pipeline.
