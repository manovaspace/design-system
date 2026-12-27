---
"@manovaspace/ui": patch
---

Avoid stacking `shadow-[var(--shadow-sm)]` onto `Button` variants that already define their own shadow or border (`outline`, `secondary`, `solid`, `brand`), and use `text-destructive-foreground` on `Button` `destructive` for dark-mode contrast safety. Document localized string expectations on `EntityFilterBar` fallback labels.
