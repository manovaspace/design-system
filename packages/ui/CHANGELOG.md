# @manovaspace/ui

## 1.26.1

### Patch Changes

- 8f67b45: Avoid stacking `shadow-[var(--shadow-sm)]` onto `Button` variants that already define their own shadow or border (`outline`, `secondary`, `solid`, `brand`), and use `text-destructive-foreground` on `Button` `destructive` for dark-mode contrast safety. Document localized string expectations on `EntityFilterBar` fallback labels.
- 2e7a1b9: Default `NavMobileSheet` to logical `side="start"` so navigation drawers open from the start edge in both RTL (`fa`) and LTR (`en`) layouts, and expose an optional `side` prop (`"start" | "end" | "left" | "right"`).
- 2c08759: Add `exact?: boolean` to `NavItemConfig` and `NavSubsection` and `defaultOpen?: boolean` to `NavItemConfig` in `NavTree`. Prevent parent routes like `/workspace` from over-matching nested routes when `exact` is set, preserve exact query-string matching for tab-based subsections, and match `/` with query or hash strings.

## 1.26.0

### Minor Changes

- 5153863: Add semantic status variants (`success`, `warning`, `danger`, `neutral`) to `Badge` using `--status-*` tokens and replace hardcoded `text-white` on `Badge` `destructive` with `text-destructive-foreground`. Wire `Alert` `success` to `--status-success` to match `warning` and `destructive`. Soften `FilterPillBar` active pills from solid primary to a tonal fill (`bg-primary/12`, `border-primary/60`, `text-foreground`).
- 14f1325: Add `titleAs` (`"h1" | "span" | "div"`, default `"h1"`) to `ShellHeader` so consoles with page-level headings avoid duplicate `<h1>` landmarks, and document the bordered `default` variant with an `Avatar` + `DropdownMenu` account menu story. Refine `NavTree` active indicator from `border-s-4 bg-primary/15` to `border-s-2 bg-primary/10`, add `focus-visible:ring-inset`, and bump numeric badge text from `10px` to `text-xs`.

## 1.25.1

### Patch Changes

- 0104a0c: Add top safe-area inset padding to `ProgressiveDialog` mobile header and `overscroll-contain` to its scroll body.

## 1.25.0

### Minor Changes

- 6d2b29c: Extend `ResponsiveSheet` with `headerStart`, `headerActions`, `stickySubheader`, `headingRef`, `bodyRef`, and `tabIndex={-1}` on the title; add `warning` variant to `Alert`; and add `size` and `tone` props plus reduced-motion support to `Progress`.

## 1.24.0

### Minor Changes

- 11b0477: Add experimental selection and action controls (`SelectablePill`, `SelectableImageTile`, `ColorSwatchPicker`, `FilePickerTrigger`, `ActionTile`) to `@manovaspace/ui/experimental`.

### Patch Changes

- cc07bb4: Enforce a 44 px minimum touch target below `lg` (`max-lg:min-h-11` / `max-lg:min-w-11`) on `fieldControlVariants` default size and `Button` `default`, `sm`, `lg`, `icon`, `icon-sm`, and `icon-lg` sizes while keeping desktop heights unchanged.

## 1.23.0

### Minor Changes

- e6abf13: Add `trigger="button"`, `valueLabel`, and `size="default" | "touch"` support to `ComboboxAsync`.
- a59237e: Add `ConfirmProvider`, `useConfirm()`, `variant="warning"`, `icon` slot, and opener focus restoration to `ConfirmDialog`.
- 7be9ac5: Add experimental `ResponsiveSheet` and rebuild `EditFieldSheet` on `ResponsiveSheet` and `SheetActions` using CSS `md` breakpoints.
- 303e758: Consume Material 3 state-layer opacity tokens (`--md-sys-state-*-opacity`) via `.ui-state-layer` across interactive controls and deprecate `*-hover` colour tokens.

### Patch Changes

- 984f00d: Ensure `AmountInput` `size="touch"` reaches at least 44 px on the focusable `<input>` and avoid `Number` exponent notation for huge values in digits mode and quick chips.
- c9f67aa: Unwrap CommonJS default exports for `react-multi-date-picker` and `react-date-object` so `DatePicker`, `DateTimePicker`, and `WheelDate*` components work under Node-style ESM interop.
- 767d3b7: Add block padding to text-only `.ui-row` items without a leading slot and add a localizable `closeLabel` prop to `DialogContent` and `DialogFooter`.
- b13f092: Fix accessibility defects surfaced by Storybook axe checks (`--color-destructive-foreground`, non-heading `AlertTitle`, `Slider` thumb ARIA label forwarding, and `aria-disabled` on addon wrappers).
- bf4679a: Add `@manovaspace/tokens/runtime` subpath without `@material/material-color-utilities` and switch `TokenProvider` and `ThemeColorSync` to use it so client bundles exclude the HCT pipeline.
- 86e3fee: Ensure `EntityPagination` buttons meet the 44 px touch target below `md` and give `SegmentedControl` `size="lg"` a 44 px option height with full-width stretching.
- Updated dependencies [303e758]
- Updated dependencies [bf4679a]
  - @manovaspace/tokens@2.2.0

## 1.22.1

### Patch Changes

- c9ff607: Add product tone tokens (`brand-dark`, `brand-soft`, `line-strong`, `faint`, `danger-ink`) with Tailwind mappings, explicit `--input` 3:1 contrast checks, and `@layer tokens` output for static token CSS.
- Updated dependencies [c9ff607]
  - @manovaspace/tokens@2.1.0

## 1.22.0

### Minor Changes

- d0111f5: Add typed `gutter` and `bleed` props on `RowList`, `gutter` on `Row`, `offset` on `FloatingActionButton`, and `stickyTop` on `EntityBrowser` to replace CSS custom-property arbitrary classes.

## 1.21.0

### Minor Changes

- ac63367: Add optional `retryLabel` and `onRetry` to `EntityListQueryState` with a 44 px (`size="touch"`) retry button in both table and mobile error states.
- a100eab: Add `interactive` prop on `TableRow` and `TableRowAction` button/link primitive for accessible full-row table actions without consumer overrides.

## 1.20.0

### Minor Changes

- 4002f13: Add experimental `WheelDateTimePicker` (`@manovaspace/ui/experimental`) for Jalali calendar date + 24-hour time selection in `Asia/Tehran` (UTC ISO-8601 instant in/out, `defaultToNow`, `امروز`/`دیروز` quick actions preserving time, `clearable`, and `fa`/`en` locale support).

## 1.19.1

### Patch Changes

- 146a2af: Fix public `Button` applying `shadow-[var(--shadow-sm)]` to every variant. The `ghost` and `link` variants now render flat (no drop shadow), consistent with the design system. The `variant` prop is now forwarded to the underlying primitive so the shadow is conditioned on the variant.

## 1.19.0

### Minor Changes

- 24ffa50: Add logical `start`/`end` side docking to `SheetContent` (`side="start"|"end"`), base `scroll-margin-block-start` sticky-header focus clearance, and `@media (forced-colors: active)` fallback rules in `@manovaspace/ui/styles.css`.
  
  Fix forced-colors focus: kit controls use `outline-hidden` instead of `outline-none` (Tailwind v4 `outline-none` has no forced-colors fallback), and the forced-colors `:focus-visible` outline rule now sits outside `@layer base` so it is not overridden by utilities. `--sticky-header-offset` is defined in `styles.css` (default `3.5rem`); `--entity-browser-sticky-top` now defaults to it.
- 4090142: Extend `AmountInput` with arbitrary-precision string-digits mode, caret-preserving thousands grouping across edits, single-keystroke Backspace/Delete across grouping marks (`٬` / `,`), and raw ASCII digit clipboard copy.
  
  String-digits mode requires the explicit `mode="digits"` prop. `AmountInputProps` is now a union: `mode` alone selects the mode, so a string `value` or `defaultValue` without `mode="digits"` is a type error, and `onValueChange` is only accepted in digits mode. Digits mode takes `value?: string`, `defaultValue?: string` and `onValueChange?: (digits: string) => void`.
  
  In digits mode, `onChange` receives a number only when the digits are a safe integer (`Number.isSafeInteger`), and `null` when cleared. For larger amounts `onChange` is not called; read `onValueChange` instead.
- 23f8265: Unify form field controls (`Input`, `Textarea`, `SelectTrigger`, `Combobox`, `DatePicker`, `WheelDatePicker`, `AmountInput`, and new experimental `PickerTrigger`) on a shared `fieldControlVariants` recipe with `size="default"` (40 px) / `"touch"` (44 px) and consistent `default` / `invalid` / `disabled` / `readonly` styling. Add `Field` `counter` slot and Field context wiring for composite `SelectTrigger`, plus `aria-invalid` and `aria-describedby` forwarding on `DatePicker` and `WheelDatePicker`.
  
  ### Visual changes
  
  - `Combobox` `md` trigger: 36 px to 40 px (`h-9` to `h-10`). `lg` icon size changed.
  - `DatePicker` and `WheelDatePicker` default trigger: 44 px to 40 px. Pass `size="touch"` for 44 px.
  - `Textarea` and `SelectTrigger` read the field tokens (`--rounded-field`, `--bg-field`, `--border-line-field`, `--shadow-field`) and use a 2 px focus ring instead of 3 px.
  - `Field` renders a wrapper row for hint, error and counter.
  - Read-only inputs get muted styling.
  - `AmountInput` `size` prop is now `"default" | "touch"`. The native numeric `size` attribute is no longer accepted. This matches `Input`.
- 226d250: Implement M3 HCT DTCG 2025.10 token pipeline (`@manovaspace/tokens` v2) and SSR/runtime integration in `@manovaspace/ui`:
  - Migrate `default.json` to DTCG 2025.10 3-tier format (`ref`, `sys`, `comp`, `resolver`, `themes`) while keeping all v1 exports and compatibility bridges intact.
  - Add strict allowlisted `brand.tokens.json` (`parseBrandTokens`, `validateBrandTokens`) and white-label tenant seed (`parseTenantSeed`, `validateTenantSeed`) validators.
  - Derive M3 tonal palettes and scheme roles across light/dark and `standard | medium | high` contrast levels via `@material/material-color-utilities`, enforce a WCAG 2.1 contrast gate (`4.5:1` text / `3:1` UI), emit M3 state layers, `shape`/`density`/`motion` scale tokens, colour-blind-safe `--chart-1..5`, flattened hex email/PDF export (`toFlattenedHexTokens`), canonical `--md-sys-color-*` CSS variables, and backwards-compatible shadcn/kit aliases.
  - Update `OrbitTokensHead`, `TokenProvider`, and `resolveInitialBrandTokens` / `readPublicBrandTokens` (`@manovaspace/ui`) to handle `brand.tokens.json` and tenant `seed.primary` seamlessly.
  - Validate tenant `logo` (https URL without credentials, max 2048 chars, or base64 `data:image/(png|jpeg|webp|svg+xml)` URI with at most 256 KB payload) and reject CSS/HTML control characters in font family stacks.
  - Memoize pipeline results (bounded to 64 entries) and cache the parsed `public/brand.tokens.json` per path and mtime on the server.
  
  ### Migration notes
  - shadcn alias values change from `hsl(H S% L%)` to `var(--md-sys-color-*)`, which resolve to hex. Code that wraps them like `hsl(var(--primary))` or does HSL channel math must switch to `var(--primary)` or `color-mix()`.
  - v1 `OrbitTokensRaw` inputs now resolve through the M3 pipeline, so light colours change too (for example, `background` is no longer pure white).
  - `deriveSemanticDark` and `invertHslLightness` are deprecated; migrate to the M3 dark scheme roles (`brand.tokens.json` or `resolveBrandTokens`).
  - Tenant `logo` values must be absolute `https:` URLs or inline data URIs; relative paths such as `tenants/x/logo.svg` are now rejected.
  
  - `TabsTrigger` inactive text uses `text-muted-foreground` instead of `text-foreground/60`, which fell below 4.5:1 on the new tab-list surface.

### Patch Changes

- 7be6d93: Button disabled styling now lives on each variant instead of the shared base. Filled and outlined variants (`default`, `destructive`, `outline`, `secondary`, `solid`, `brand`) get the neutral `12%` container (`disabled:bg-foreground/12 disabled:border-foreground/12`). `ghost` and `link` keep transparent disabled containers. Shared rules (`38%` content, no shadow, no opacity dimming) stay on the base. Redundant `dark:disabled:*` duplicates are removed because `foreground` is theme-aware.
- 7588378: Include the live Storybook reference URL (`https://ui.manova.space`) in `@manovaspace/ui`'s generated `dist/agents/index.md` header and exclude co-located `*.stories.*` files from bundle outputs.
- Updated dependencies [226d250]
  - @manovaspace/tokens@2.0.0

## 1.18.0

### Minor Changes

- 5aa1d2c: `ListPage` (experimental) closes its gaps so a product can render list pages with props only. New: a clear-all control in the chip row (shown with two or more chips); a `framed` variant with bordered card controls; a numeric active-filter badge with `activeCount` and `formatCount`; arrow-key, Home and End focus movement in the sort sheet, with the selected option focused on open; chip enter and leave motion that respects reduced motion; `width` (`default`, `wide`, `full`) and `inset` (`page`, `shell`) options, with the `--list-page-gutter`, `--list-page-fab-clearance` and `--list-page-bottom-padding` CSS hooks; an `onOpenChange` callback on the filter sheet; and sticky toolbar spacing of 16 px above the search, 12 px below the controls, then a 1 px divider.

## 1.17.0

### Minor Changes

- b9ede72: Add experimental page templates in `@manovaspace/ui/experimental`: `ListPage` (untitled or titled, with search, filters, sort and add), `SummaryPage`, `DetailPage` with `DetailPageSection`, and `FormSheet`. `ProgressiveDialog` now shares the sheet footer: back uses the `secondary` variant, primary is last, both are 44 px, and the footer stays above the on-screen keyboard and inside the safe area. `EntitySearchField` clear button is a 44 px target. `EntityMobileMessage` renders a `div`, so block empty states are valid HTML.
  
  Storybook: viewport presets are phone 390, tablet 768, laptop 1024 and desktop 1440, and `bun run storybook:shots` screenshots the template stories at those widths.
- 0cb5e43: `EntityDataTable` gains `tableFrom` (`"md"` default, or `"lg"`): a wide table can switch from the mobile rows to the table at `lg`, so tablets get the rows.

## 1.16.0

### Minor Changes

- f87f8ec: Add WalletIcon and TruckIcon.

### Patch Changes

- 65b4d5d: Skeleton defaults to a neutral muted surface instead of the accent colour, so brand-coloured accents no longer tint loading placeholders.

## 1.15.0

### Minor Changes

- 224b150: feat(FilterSheet): add a full-screen filter sheet of navigation and toggle rows. Navigation rows open a single-choice, multi-choice or custom sub-page, toggle rows hold a switch, and the footer has reset and apply.

## 1.14.1

### Patch Changes

- ce77c9e: fix(EntitySearchField): remove the extra 6px top gap on the input so the field aligns with the toolbar buttons beside it.

## 1.14.0

### Minor Changes

- e7efa72: feat(EntityBrowser): add `frame` prop ("card" default, "flat" for full-width rows without a card frame).

## 1.13.0

### Minor Changes

- b185011: DatePicker and WheelDatePicker accept `id`, `aria-label` and `aria-labelledby` on the trigger so a form's own label names the field. The WheelDatePicker trigger is now 44px tall like the DatePicker trigger, and the DatePicker trigger fills the width its wrapper is given.

## 1.12.0

### Minor Changes

- 7538def: Combobox gains `trigger="button"` popover mode with a search box, and optional option descriptions.
- 811ff19: Field now generates ids for hint and error and passes id, aria-describedby and aria-invalid to its control.
- 3fe285a: Add opt-in `size="touch"` (44 px tall) for Button, Input, Select trigger and Switch, plus `size="icon-touch"` for Button; defaults are unchanged.

### Patch Changes

- 499eaed: Day cells in `DatePicker` and `DateTimePicker` are now keyboard selectable with the arrow keys, Home and End, PageUp and PageDown, and Enter or Space, and the selected date is announced to screen readers.
- 0e809ec: Enter no longer commits while an IME composition is active in TagsInput, MultiSelect, Combobox and ComboboxAsync.

## 1.11.0

### Minor Changes

- a333edd: Add experimental `WheelDatePicker`: a Jalali date picker in a bottom sheet with year, month (Persian names) and day scroll columns. Defaults to today in Asia/Tehran; value is Gregorian `YYYY-MM-DD`.

## 1.10.0

### Minor Changes

- 7dbee6e: Add BarList composed primitive for ranked totals

## 1.9.0

### Minor Changes

- a5acfcf: Add `FloatingActionButton`, a mobile-style floating primary action fixed to the bottom inline-end corner of the viewport. It renders as a 56px circle with the `label` as its accessible name, or as a pill with the label visible when `extended` is set. Its bottom offset follows `--fab-bottom-offset`, so consumers can lift it above a bottom navigation bar. `EntityBrowser` also gains a `stickyToolbar` prop that pins the command bar (toolbar and result meta) to the top of the scrolling page, with the top offset set by `--entity-browser-sticky-top` (default `0px`) so products with a fixed header can clear it.

## 1.8.0

### Minor Changes

- b9f4379: Add `DatePicker`, a date-only Jalali or Gregorian picker with `value` as `YYYY-MM-DD`, `minDate`, `maxDate` and a clear action. `DateTimePicker` now accepts `minDate` and `maxDate` to disable days outside a range.

## 1.7.0

### Minor Changes

- cbb66b2: Add `FilterPillBar` for a scrollable row of filter pills under list search, and `InfiniteScrollTrigger` for loading the next page at the end of a list. `EntityBrowser` `title` is now optional for screens whose shell header shows the page title.

## 1.6.0

### Minor Changes

- 6e5f4f5: `Row` gains `pressed` for toggle rows in multi-select lists: `aria-pressed` on the action and the selected look.

## 1.5.0

### Minor Changes

- 9c5401a: Row: list rows keep their `li` in every mode. `asChild` now renders the child inside the `li` as a stretched action, and the new `onPress` and `disabled` props make a row pressable without `role="button"`. Passing a non-listitem `role` warns in development. EntityBrowser: a flush `RowList` inside the browser body is no longer clipped.

## 1.4.0

### Minor Changes

- 5251181: Add RowList/Row and EditFieldSheet

## 1.3.0

### Minor Changes

- 2a4c889: Add VibeFarsi parity components (Combobox, ComboboxAsync, MultiSelect, TagsInput, AmountInput, Pagination, Rating, SegmentedControl, Stepper, Breadcrumb, Field, SearchInput), Persian normalization utilities (foldPersian, amountToWords, shortAmount, graduated digits utilities), and tactile press and brand tokens.

### Patch Changes

- Updated dependencies [2a4c889]
  - @manovaspace/tokens@1.1.0

## 1.2.0

### Minor Changes

- a7a28b9: WorkspaceSwitcher gains `disabled` and `pendingId` for in-flight and locked states.

## 1.1.0

### Minor Changes

- d9c5e67: Add experimental `WorkspaceSwitcher` (RTL-aware workspace listbox with single and empty states) and `PermissionGate` (hide/disable permission boundary) with documentation and component tests.

### Patch Changes

- 225a304: Declare explicit `ReactNode` return types on `LoadingOverlay` and `LoadingStatus` so the public API report is stable.

## 1.0.0

### Major Changes

- 175d823: # `@manovaspace/ui` 1.0
  
  The stable API is the root entry `@manovaspace/ui` plus the existing subpaths
  (`./icons`, `./icons/solid`, `./icons/brand`, `./motion`, `./loading`,
  `./server`). From 1.0 these are covered by the compatibility promise in
  `RELEASING.md`. Breaking a stable export requires a major release; deprecations
  carry a migration note and at least one month before removal.
  
  `@manovaspace/ui/experimental` is outside the semver promise: anything exported
  there may change or disappear in any minor release.
  
  ## Removed names and replacements
  
  - `normalizeDigits` → `normalizePhoneDigits`
  - `formatPhoneDisplay` → `persianizePhoneDigits`
  - `formatPhoneCopy` → `normalizePhoneDigits`
  - `EntityListStates` → `EntityListBody`
  - `SelectGroupLabel` → `SelectLabel`
  - `SelectIcon` → no replacement; the chevron is built into `SelectTrigger`
  - `SelectList` → render children inside `SelectContent`
  
  ## Experimental exports moved to `@manovaspace/ui/experimental`
  
  These names were previously exported from the root. Import them from
  `@manovaspace/ui/experimental`:
  
  applyDocumentLocale, Collapse, CollapseProps, Collapsible, CollapsibleContent,
  CollapsibleContentProps, CollapsibleTrigger, CopyableMoney, CopyableMoneyLine,
  CopyableMoneyLineProps, CopyableMoneyProps, DateTimePicker, DateTimePickerProps,
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
  DropdownMenuTrigger, FieldDescription, FieldGroup, Form, formatLocaleInteger,
  formatLocaleRelativeTime, formatPersianDate, FormatPersianDateOptions,
  formatPhoneE164, formatPhoneSmsHref, formatPhoneTelHref, FormControl,
  FormDescription, FormField, FormItem, FormLabel, FormMessage, HintTooltip,
  HintTooltipProps, isValidIranMobile, LocalePreferenceProvider,
  LocalePreferenceProviderProps, MenuMorphGlyph, MenuMorphGlyphProps, MobileTopBar,
  MobileTopBarProps, normalizeIranMobile, normalizeIranMobileInput,
  normalizePhoneDigits, PageShell, pageShellContentVariants, PageShellProps,
  persianizeDigits, persianizePhoneDigits, PhoneAction, PhoneNumber,
  PhoneNumberLabels, phoneNumberPresets, PhoneNumberProps, PhoneNumberVariant,
  Progress, resolveLocaleDir, ScrollArea, ScrollAreaProps, ScrollBar, Slider,
  Switch, SwitchProps, Textarea, TextareaProps, TextDirection, Toggle, ToggleGroup,
  ToggleGroupItem, toggleVariants, toLatinDigits, toLocaleDigits, Tooltip,
  TooltipContent, TooltipProvider, TooltipTrigger, useFormField,
  useLocalePreference, WhatsNew, WhatsNewItem, WhatsNewManifest, WhatsNewProps.

### Patch Changes

- Updated dependencies [175d823]
  - @manovaspace/tokens@1.0.0

## 0.12.0

### Minor Changes

- 5c42e0e: Ship `dist/agents/index.md`, a compact agent index generated from the committed API reports at build time. Consumers can read the installed file before writing UI; it is capped at 8 KB and includes every stable export, grouped by source area, with props for the components that fit.

## 0.11.1

### Patch Changes

- 7f38e01: EntityBrowser renders a section so it can live inside PageShell or a custom shell without a duplicate main landmark.

## 0.11.0

### Minor Changes

- 98781c3: `ProgressiveDialog` step bars now carry `data-state` (`done`, `current` or `todo`) on every part. Completed steps render as a neutral mark, only the step being edited keeps the brand colour, and unreached steps stay a light track, so a wizard shows where the operator is instead of every bar reading as complete. `data-filled` and the per-step `parts` split are unchanged.

  `ProgressiveDialog` also accepts `errorAction` (`{ label, onClick, pending? }`) to render a retry inside the error row, inline with the message. The row is `role="alert"`, reports `aria-busy` and disables the action while pending, and stays until the caller clears `error`.

## 0.10.0

### Minor Changes

- 8f30d52: `@manovaspace/ui/motion` re-exports `motion`, `AnimatePresence`, `useScroll` and `useTransform` from framer-motion. Product apps can now build animated and scroll-linked sections without importing framer-motion directly, which the workspace UI-import gate forbids.

## 0.9.0

### Minor Changes

- 947d6ba: `ProgressiveDialog` gains `progress="segments"` (one bar per step) and per-step `parts`, so a wizard can show several pieces inside one step such as one page per item. `focusKey` returns focus and scroll to the content when a step pages through several pieces.

  `Progress` now sizes its indicator instead of translating it, so it fills from the inline start and reads correctly in RTL. LTR rendering is unchanged.

## 0.8.0

### Minor Changes

- 5dfacc8: Add the Adaptive Shell and composed form/data components: `NavTree`, `NavRail`, `NavMobileSheet`, `ShellHeader`, `HoldToConfirmButton`, `CardNumber`, `DirectionProvider`, `Collapse`, `MenuMorphGlyph`, `DateTimePicker`, plus `formatToman`, `formatLocaleInteger`, and relative-time and Persian date formatting helpers.
- 88939f5: Add `ProgressiveDialog`, a multi-step dialog shell: a desktop dialog at md and up and a full-screen sheet below. It shows the step list and progress, moves focus to each step's content, announces errors, and blocks dismissal while the primary action is pending. Product code supplies the step content, copy and close handling.

  Fix `Progress` so its `value` reaches the progressbar, which previously reported no `aria-valuenow`.

## 0.7.0

### Minor Changes

- 0835b1c: Add the Adaptive Shell and composed form/data components: `NavTree`, `NavRail`, `NavMobileSheet`, `ShellHeader`, `HoldToConfirmButton`, `CardNumber`, `DirectionProvider`, `Collapse`, `MenuMorphGlyph`, `DateTimePicker`, plus `formatToman`, `formatLocaleInteger`, and relative-time and Persian date formatting helpers.

## 0.6.0

### Minor Changes

- cb52031: Add `fullScreen` option to `EntityFilterBar` mobile filters sheet

## 0.5.0

### Minor Changes

- 13c3cc5: Add solid button variant with border and enhance secondary styling.

## 0.4.0

### Minor Changes

- 1451626: Add a shared Jalali/Gregorian date-time picker with an ISO instant contract.

## 0.3.0

### Minor Changes

- 52a220d: Add AlertDialog and Toast (Toaster + imperative toast()) overlays.
- Add reusable `ConfirmDialog`, `Alert`, and `EmptyState` components for
  localized confirmation and feedback flows.
- 52a220d: Add Form (react-hook-form), Sheet, Table, Tooltip, and Popover public wrappers with Storybook stories.
- 52a220d: Add MobileBottomTabBar, MobileTopBar, and LocalePreferenceProvider for phone-first app chrome.

### Patch Changes

- 52a220d: Use @manovaspace/build shared tsup config helpers.
- Updated dependencies [52a220d]
- Updated dependencies [52a220d]
  - @manovaspace/tokens@0.1.3

## 0.2.2

### Patch Changes

- Update npm homepage URLs to unified docs site at manovaspace.github.io/docs.
- Updated dependencies
  - @manovaspace/tokens@0.1.2

## 0.2.1

### Patch Changes

- Update repository and homepage URLs after split to manovaspace/design-system.
- Updated dependencies
  - @manovaspace/tokens@0.1.1

## 0.2.0

### Minor Changes

- 5c5fae6: Add `Avatar`, `AvatarImage`, and `AvatarFallback` primitives with size variants.
- 00c39aa: Add generic loading toolkit: Skeleton, Spinner, LoadingScreen, LoadingOverlay, LoadingStatus, and timing hooks (`@manovaspace/ui/loading`).
- 433ef5d: Add optional `WhatsNew` dialog for in-app release announcements from a `releases.json` manifest.

## 0.1.0

### Minor Changes

- 8fea439: Initial beta release of Orbit frontend toolkit packages.
- cf09e94: Migrate @manovaspace/ui from Base UI to Radix/shadcn primitives, Lucide + react-icons, Framer Motion helpers, and new @orbit/markdown package. Strengthen token CSS sync tests.

### Patch Changes

- Updated dependencies [8fea439]
- Updated dependencies [cf09e94]
  - @manovaspace/tokens@0.1.0
