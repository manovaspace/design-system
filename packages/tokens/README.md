# @manovaspace/tokens

Design tokens, semantic CSS variables, and font assets for applications using the manovaspace design system.

```bash
bun add @manovaspace/tokens
```

Also works with npm and yarn.

**Documentation:** [manovaspace.github.io/docs/design-system/packages/tokens](https://manovaspace.github.io/docs/design-system/packages/tokens/)

**Source:** [manovaspace/design-system](https://github.com/manovaspace/design-system/tree/main/packages/tokens)

## Overriding tokens

Static token stylesheets (`tokens.css`, `semantic.css`, `colors.css`, `spacing.css`, `typography.css`, `radii-shadows.css`) are emitted inside `@layer tokens`. Unlayered `:root` / `.dark` rules in your app CSS or injected via `applyTokens()` override them without selector doubling.

## License

MIT
