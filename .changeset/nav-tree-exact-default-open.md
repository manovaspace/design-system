---
"@manovaspace/ui": patch
---

Add `exact?: boolean` to `NavItemConfig` and `NavSubsection` and `defaultOpen?: boolean` to `NavItemConfig` in `NavTree`. Prevent parent routes like `/workspace` from over-matching nested routes when `exact` is set, preserve exact query-string matching for tab-based subsections, and match `/` with query or hash strings.
