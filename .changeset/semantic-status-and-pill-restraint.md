---
"@manovaspace/ui": minor
---

Add semantic status variants (`success`, `warning`, `danger`, `neutral`) to `Badge` using `--status-*` tokens and replace hardcoded `text-white` on `Badge` `destructive` with `text-destructive-foreground`. Wire `Alert` `success` to `--status-success` to match `warning` and `destructive`. Soften `FilterPillBar` active pills from solid primary to a tonal fill (`bg-primary/12`, `border-primary/60`, `text-foreground`).
