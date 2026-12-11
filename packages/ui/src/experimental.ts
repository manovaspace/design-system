/**
 * Experimental API — outside the 1.0 semver promise.
 *
 * Anything exported here may change, move or disappear in any minor release.
 * Promote an export to the stable root entry only after it has a consumer and
 * a reviewed contract.
 */
export {
  Collapsible,
  CollapsibleContent,
  type CollapsibleContentProps,
  CollapsibleTrigger,
} from "./collapsible.js";
export {
  ActionTile,
  type ActionTileProps,
} from "./composed/action-tile.js";
export {
  ColorSwatchPicker,
  type ColorSwatchPickerOption,
  type ColorSwatchPickerProps,
} from "./composed/color-swatch-picker.js";
export {
  type ConfirmFn,
  type ConfirmOptions,
  ConfirmProvider,
  type ConfirmProviderProps,
  useConfirm,
} from "./composed/confirm-dialog.js";
export {
  CopyableMoney,
  CopyableMoneyLine,
  type CopyableMoneyLineProps,
  type CopyableMoneyProps,
} from "./composed/copyable-money.js";
export {
  DatePicker,
  type DatePickerProps,
} from "./composed/date-picker.js";
export {
  DateTimePicker,
  type DateTimePickerProps,
} from "./composed/date-time-picker.js";
export {
  FieldDescription,
  FieldGroup,
} from "./composed/field-feedback.js";
export {
  FilePickerTrigger,
  type FilePickerTriggerProps,
} from "./composed/file-picker-trigger.js";
export {
  HintTooltip,
  type HintTooltipProps,
} from "./composed/hint-tooltip.js";
export {
  DetailPage,
  type DetailPageLinkProps,
  type DetailPageProps,
  DetailPageSection,
  type DetailPageSectionProps,
  FormSheet,
  type FormSheetAction,
  type FormSheetProps,
  ListPage,
  type ListPageAddAction,
  type ListPageClearAll,
  type ListPageFilterChip,
  type ListPageFilters,
  type ListPageInset,
  type ListPageName,
  type ListPageProps,
  type ListPageSearch,
  type ListPageSort,
  type ListPageSortOption,
  type ListPageVariant,
  type ListPageWidth,
  SummaryPage,
  type SummaryPageProps,
} from "./composed/page-templates/index.js";
export {
  PermissionGate,
  type PermissionGateMode,
  type PermissionGateProps,
} from "./composed/permission-gate.js";
export {
  type PhoneAction,
  PhoneNumber,
  type PhoneNumberLabels,
  type PhoneNumberProps,
  type PhoneNumberVariant,
  phoneNumberPresets,
} from "./composed/phone-number.js";
export {
  PickerTrigger,
  type PickerTriggerProps,
} from "./composed/picker-trigger.js";
export {
  ResponsiveSheet,
  type ResponsiveSheetPresentation,
  type ResponsiveSheetProps,
} from "./composed/responsive-sheet.js";
export {
  SelectableImageTile,
  type SelectableImageTileProps,
} from "./composed/selectable-image-tile.js";
export {
  SelectablePill,
  type SelectablePillProps,
} from "./composed/selectable-pill.js";
export {
  WheelDatePicker,
  type WheelDatePickerProps,
} from "./composed/wheel-date-picker.js";
export {
  WheelDateTimePicker,
  type WheelDateTimePickerProps,
} from "./composed/wheel-date-time-picker.js";
export {
  WorkspaceSwitcher,
  type WorkspaceSwitcherItem,
  type WorkspaceSwitcherLabels,
  type WorkspaceSwitcherProps,
} from "./composed/workspace-switcher.js";
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "./form.js";
export { toLocaleDigits } from "./lib/locale-digits.js";
export {
  type FormatPersianDateOptions,
  formatLocaleInteger,
  formatLocaleRelativeTime,
  formatPersianDate,
} from "./lib/locale-format.js";
export {
  formatPhoneE164,
  formatPhoneSmsHref,
  formatPhoneTelHref,
  isValidIranMobile,
  normalizeIranMobile,
  normalizeIranMobileInput,
  normalizePhoneDigits,
  persianizePhoneDigits,
} from "./lib/phone.js";
export {
  applyDocumentLocale,
  LocalePreferenceProvider,
  type LocalePreferenceProviderProps,
  resolveLocaleDir,
  type TextDirection,
  useLocalePreference,
} from "./locale-preference.js";
export {
  MobileTopBar,
  type MobileTopBarProps,
} from "./mobile-top-bar.js";
export {
  Collapse,
  type CollapseProps,
  MenuMorphGlyph,
  type MenuMorphGlyphProps,
} from "./motion/index.js";
export {
  PageShell,
  type PageShellProps,
  pageShellContentVariants,
} from "./page-shell.js";
export { Progress, type ProgressProps } from "./progress.js";
export {
  ScrollArea,
  type ScrollAreaProps,
  ScrollBar,
} from "./scroll-area.js";
export { Slider } from "./slider.js";
export { Switch, type SwitchProps } from "./switch.js";
export { Textarea, type TextareaProps } from "./textarea.js";
export { Toggle, toggleVariants } from "./toggle.js";
export { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";
export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip.js";
export {
  WhatsNew,
  type WhatsNewItem,
  type WhatsNewManifest,
  type WhatsNewProps,
} from "./whats-new.js";
