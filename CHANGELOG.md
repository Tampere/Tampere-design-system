# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Releases before 1.0.0 bumped the minor version for breaking changes; from 1.0.0 on, a breaking change bumps the major version.

## [Unreleased]

### Fixed

- **`AppHeader`'s menu closes when keyboard focus leaves it.** It used to stay open and cover the focused element ([#262](https://github.com/Tampere/Tampere-design-system/issues/262)).
- **Clicking a field or button outside `AppHeader`'s open menu keeps focus on it.** Focus used to jump to the menu button ([#296](https://github.com/Tampere/Tampere-design-system/issues/296)).
- **`Breadcrumbs` wraps between items when the trail doesn't fit.** Labels used to run together and overflow narrow containers. Each separator now stays beside its label ([#208](https://github.com/Tampere/Tampere-design-system/issues/208)).
- **`Tabs` with `scrollable` scrolls inside a flex item or grid column** instead of overflowing the page. Its scroll buttons also keep their full size ([#214](https://github.com/Tampere/Tampere-design-system/issues/214)).
- **`Typography` breaks a word that is wider than its container**, so a long Finnish compound no longer overflows a narrow text column. Text that is itself a flex or grid item can still overflow ([#184](https://github.com/Tampere/Tampere-design-system/issues/184)).
- **TypeScript projects that compile to CommonJS with `moduleResolution: "node16"` can import `@tampere/treds`.** They used to get error TS1479 ([#253](https://github.com/Tampere/Tampere-design-system/issues/253)).
- **Screen readers no longer meet decorative icons as unnamed images** in `TextField`'s search icon ([#193](https://github.com/Tampere/Tampere-design-system/issues/193)), `NavigationLink` ([#209](https://github.com/Tampere/Tampere-design-system/issues/209)), and `Badge`, `Chip`, `IconButton` and `LabeledIconButton` ([#267](https://github.com/Tampere/Tampere-design-system/issues/267)). An `aria-label` on the icon you pass is now ignored too, and so is any text in an icon slot, such as a count. Put the meaning in the component's visible text or its own label. An `IconButton` without `aria-label` or `aria-labelledby` still gets its name from its content, and so does a `NavigationLink` that has only icons.
- **`LabeledIconButton`'s `inverted` variant has a white focus ring**, like `IconButton`'s. The dark ring was hard to see on dark backgrounds ([#201](https://github.com/Tampere/Tampere-design-system/issues/201)).
- **Screen readers announce `Linkbox`'s eyebrow and description** as the link's description. They used to get only the title ([#264](https://github.com/Tampere/Tampere-design-system/issues/264)).
- **`Card` and `Linkbox` render the eyebrow after the title in the DOM**, so screen readers read the title first. It still appears above the title ([#266](https://github.com/Tampere/Tampere-design-system/issues/266)).
- **`Card` with `mediaPlacement="left"` stacks when the card is narrower than 768px**, as `Linkbox` already does. It now always fills its container's width, so a container sized by its content (such as a flex item without a width) needs a width of its own ([#120](https://github.com/Tampere/Tampere-design-system/issues/120)).
- **Visual: `TextField`, `SearchField`, `Select`, `DateField` and `TimeField` keep their width when the clear button appears or disappears.** Space for the button is now always reserved, so an empty field cuts off a long placeholder about 30px earlier, and is about 30px wider where its width comes from its content ([#292](https://github.com/Tampere/Tampere-design-system/issues/292)).
- **`DateField`'s calendar days are named like "perjantai 16. lokakuuta 2026"** for screen readers, instead of "16 lokakuu 2026". Update tests that find a day by its name ([#227](https://github.com/Tampere/Tampere-design-system/issues/227)).
- **In a very narrow `SearchField`, `DateField` or `TimeField` the input no longer covers the button beside it** ([#292](https://github.com/Tampere/Tampere-design-system/issues/292)).
- **Text fields no longer shift their text by a pixel or grow by 2px when focused.** The focus border looks the same ([#292](https://github.com/Tampere/Tampere-design-system/issues/292)).
- **`AppHeader`'s logo link says where it goes.** Screen readers now read it as "Tampere, siirry palvelun etusivulle" instead of "Tampere". Update tests that find the link by its name ([#265](https://github.com/Tampere/Tampere-design-system/issues/265)).
- **A click on a checkbox, button, link or other control inside a selectable `TableRow` no longer toggles the row's selection**, so a checkbox in the row can change it without toggling twice. Clicking elsewhere on the row still toggles it. Give every selectable row a checkbox or button that changes the selection itself, because a click on the row works only with a mouse. If your row's checkbox relied on the row's `onSelectedChange`, give it an `onChange` of its own ([#221](https://github.com/Tampere/Tampere-design-system/issues/221)).
- **Visual: `CalendarIcon`, `HomeIcon`, `LoginIcon` and `ReadspeakerIcon` are now square like the other icons.** At their default size they rendered up to 3px too short or 1px too tall. `CalendarIcon` was also 2px too short in `DateField`, and `AppHeader`'s login icon is now drawn slightly larger. `EditIcon` and `LogoutIcon` are no longer cut off at the edges ([#256](https://github.com/Tampere/Tampere-design-system/issues/256)).
- **Visual: `Pagination` with five items fits a 320px wide screen.** The 20px gap between the previous-page arrow and the first page number is gone on all screen sizes ([#217](https://github.com/Tampere/Tampere-design-system/issues/217)).
- **`Pagination`'s `nav` landmark has an accessible name**, "Sivutus" by default. Override it with `aria-label`, e.g. when a page has several ([#218](https://github.com/Tampere/Tampere-design-system/issues/218)).
- **`Pagination` keeps focus on the arrow when it reaches the first or last page.** Focus used to fall to the top of the page. The unavailable arrow now has `aria-disabled="true"` instead of `disabled`, so update tests and styles that rely on `disabled` ([#218](https://github.com/Tampere/Tampere-design-system/issues/218)).
- **Screen readers skip `Pagination`'s ellipses** and no longer count them as list items ([#218](https://github.com/Tampere/Tampere-design-system/issues/218)).

## [1.0.2] - 2026-12-22

### Upgrade notes

- **Visual: `TextLink` is now only as wide as its text** (`width: fit-content`). A link you style as `display: block`, or render through `renderLink`, no longer fills its container's width ([#165](https://github.com/Tampere/Tampere-design-system/issues/165)).
- **Every export is now a client reference.** Server Components can render TREDS components, but can't read the token and style exports (`vars`, `primitives`, `brand`, `breakpoint`, `themeVariables`, `getTheme`, `visuallyHidden`) or pass functions such as the `renderLink` and `renderRoot` props or a Breadcrumbs item's `linkComponent`; do those in a `'use client'` file of your own ([#177](https://github.com/Tampere/Tampere-design-system/issues/177)).
- Vite and Rollup builds now log the harmless "Module level directives cause errors when bundled" warning for `@tampere/treds` too, as they already do for Mantine's files ([#177](https://github.com/Tampere/Tampere-design-system/issues/177)).
- **`Select`'s and `SearchField`'s inputs now have `role="combobox"`.** Update tests that query them with `getByRole('textbox')` to use `getByRole('combobox')` ([#194](https://github.com/Tampere/Tampere-design-system/issues/194)).
- **`Select`'s chevron button is no longer in the tab order.** Tab goes from the input to the clear button and out of the field; keyboard users open the list with Arrow Down ([#270](https://github.com/Tampere/Tampere-design-system/issues/270)).
- **`Select` now renders a visually hidden `role="status"` element next to the field.** It announces `noResultsMessage`. Check `:last-child` styles and tests that use `getByRole('status')` ([#270](https://github.com/Tampere/Tampere-design-system/issues/270)).
- **Visual: a removable `Chip` keeps its label on one line.** A long label no longer spills out of the pill, but can make the chip wider than its container ([#156](https://github.com/Tampere/Tampere-design-system/issues/156)).

### Fixed

- **A `TextLink` in a flex or grid column no longer stretches to the column's width**, so its focus ring and click target end at the text, e.g. in `Card` ([#165](https://github.com/Tampere/Tampere-design-system/issues/165)).
- **`Select` passes `aria-label`, `aria-labelledby` and `aria-describedby` to its input.** They were dropped, so a `Select` without `inputLabel` had no accessible name. As in `DateField`, `aria-label` and `aria-labelledby` apply only when there is no `inputLabel` ([#195](https://github.com/Tampere/Tampere-design-system/issues/195)).
- **`TextField` keeps a consumer's `aria-describedby`.** It was dropped, or replaced by the field's own helper and error text links; now both are announced ([#195](https://github.com/Tampere/Tampere-design-system/issues/195)).
- **`Select`'s and `TextField`'s icon buttons have an accessible name by default.** Without the label props they get Finnish defaults: "Tyhjennä valinta", "Näytä vaihtoehdot" and "Piilota vaihtoehdot" in `Select`, "Tyhjennä kenttä" in `TextField` ([#192](https://github.com/Tampere/Tampere-design-system/issues/192)).
- **Pressing the clear button in `TextField`, `Select` or `SearchField` keeps focus in the field.** Focus used to fall to the top of the page ([#191](https://github.com/Tampere/Tampere-design-system/issues/191)).
- **Importing `@tampere/treds` from a React Server Component (e.g. the Next.js App Router) no longer fails** with `createContext is not a function`. Both bundles now start with `'use client'` ([#177](https://github.com/Tampere/Tampere-design-system/issues/177)).
- **`Select` and `SearchField` follow the ARIA combobox pattern.** The input has `role="combobox"`, `aria-autocomplete="list"` and an `aria-expanded` that tells screen readers whether the option list is open ([#194](https://github.com/Tampere/Tampere-design-system/issues/194)).
- **Pressing `Select`'s chevron moves focus to the input**, so the arrow keys browse the options it opened ([#270](https://github.com/Tampere/Tampere-design-system/issues/270)).
- **`Select` announces `noResultsMessage` to screen readers** when a search matches nothing ([#270](https://github.com/Tampere/Tampere-design-system/issues/270)).
- **`Select`'s option list closes when keyboard focus leaves the field.** Before, it stayed open until a click elsewhere ([#288](https://github.com/Tampere/Tampere-design-system/issues/288)).
- **`TextField`, `Select` and `SearchField` shrink to a narrow container** instead of overflowing it, e.g. when a `Select` value adds the clear button, or a `SearchField` shares a row in `AppHeader`'s multi-row layout at 320px ([#187](https://github.com/Tampere/Tampere-design-system/issues/187)).
- **`Select` with a value no longer reserves extra space for its two icons.** The text now stops `input.spacing.horizontalSpacing` short of the clear button, 10px closer than before ([#244](https://github.com/Tampere/Tampere-design-system/issues/244)).
- **`Select`'s dropdown, borders included, is at most `select.dropDownMaxHeight` tall.** The cap was on the inner list, so padding and border made it about 10px taller ([#244](https://github.com/Tampere/Tampere-design-system/issues/244)).
- **`TextField` reserves no right padding for a `rightSection` that renders nothing**, such as `{show && <Icon />}` ([#244](https://github.com/Tampere/Tampere-design-system/issues/244)).
- **`Select`'s clear button and highlighted option follow a controlled `value`.** They reacted only to the user's own choices, so a prefilled `Select` had no clear button, and resetting `value` left the old option highlighted ([#289](https://github.com/Tampere/Tampere-design-system/issues/289)).
- **`Breadcrumbs` with `isMobile` shows no back link when `items` has only one page.** It used to link to the current page itself ([#206](https://github.com/Tampere/Tampere-design-system/issues/206)).

## [1.0.1] - 2026-11-27

### Upgrade notes

- **`Breadcrumbs`: the last item now renders as plain text, not a link.** It is the current page and is marked with `aria-current="page"`; its `href` and `linkComponent` are no longer used ([#207](https://github.com/Tampere/Tampere-design-system/issues/207)).
- **The CommonJS bundle is now `dist/index.cjs`** (was `dist/index.cjs.js`). `require('@tampere/treds')` resolves it through `exports`; only code importing `dist/index.cjs.js` by path needs to change ([#233](https://github.com/Tampere/Tampere-design-system/issues/233)).

### Deprecated

- `TextField`'s and `TextArea`'s `label` and `description` props, in favour of `inputLabel` and `helperText`. They work again as fallbacks (see Fixed) and will be removed in 2.0 ([#178](https://github.com/Tampere/Tampere-design-system/issues/178)).

### Fixed

- **`require('@tampere/treds')` works.** `exports.require` pointed at `dist/index.cjs`, a file the build didn't produce, so CommonJS consumers failed with "Cannot find module" ([#233](https://github.com/Tampere/Tampere-design-system/issues/233)).
- **webpack 5 can build an app that imports the package.** The ESM bundle imported three `dayjs` subpaths without the `.js` extension, which webpack 5 can't resolve from a `"type": "module"` package ([#252](https://github.com/Tampere/Tampere-design-system/issues/252)).
- **`TextField` and `TextArea` render `label` and `description`** when `inputLabel` and `helperText` aren't set; they were silently dropped, leaving a field that used them without a label. `defaultValue` now pre-fills the field instead of being ignored ([#178](https://github.com/Tampere/Tampere-design-system/issues/178), [#200](https://github.com/Tampere/Tampere-design-system/issues/200)).
- **An uncontrolled `RadioButton` shows its selection.** The checked icon now follows the native input, so clicks, arrow keys and form reset show up without a controlled `checked` prop ([#198](https://github.com/Tampere/Tampere-design-system/issues/198)).
- **`Checkbox` and `RadioButton` inside a disabled `<fieldset>` look disabled.** The disabled style follows the native `:disabled` state, not only the `disabled` prop ([#199](https://github.com/Tampere/Tampere-design-system/issues/199)). A disabled `RadioButton` with `error` now looks disabled rather than error-red, matching `Checkbox` ([#137](https://github.com/Tampere/Tampere-design-system/issues/137)).
- **`error` on `Checkbox` and `RadioButton` sets `aria-invalid`**, unless the control is disabled; an `aria-invalid` you pass still wins ([#197](https://github.com/Tampere/Tampere-design-system/issues/197)).
- **`Breadcrumbs`:** the `nav` is named "Murupolku" by default (override with `ariaLabel`) and the `›` separators are hidden from screen readers ([#207](https://github.com/Tampere/Tampere-design-system/issues/207)); `className` is applied in the desktop layout too, not only with `isMobile` ([#181](https://github.com/Tampere/Tampere-design-system/issues/181)); with `isMobile` and more than five items, the back link points to the parent page instead of an earlier level ([#206](https://github.com/Tampere/Tampere-design-system/issues/206)); and an empty `items` array no longer throws with `isMobile`.
- A `Checkbox` label that wraps grows its row instead of overlapping the next checkbox, with the box aligned to the first line ([#196](https://github.com/Tampere/Tampere-design-system/issues/196)).
- A controlled `RadioButton` with an `onClick` but no `onChange` no longer logs React's "checked prop without an onChange handler" warning ([#139](https://github.com/Tampere/Tampere-design-system/issues/139)).

## [1.0.0] - 2026-09-29

### Upgrade notes

- **New required peer dependency: `@mantine/dropzone`.** `Dropzone` wraps it and is exported from the package entry, so it is loaded for every consumer, not only those rendering a `Dropzone` — install it alongside the upgrade: `npm install @tampere/treds @mantine/dropzone` ([#71](https://github.com/Tampere/Tampere-design-system/issues/71)).
- **Breaking: the `vars.breakpoint.<bp>.appHeader.search.maxWidth` token was removed.** Nothing in 0.9.0 consumed it, so this only affects code referencing the token directly ([#58](https://github.com/Tampere/Tampere-design-system/issues/58)).
- **Visual: `LabeledIconButton` labels and `md`-size `NavigationLink` labels are now semi-bold** (600), per Figma. Both previously rendered at regular weight; `sm`-size `NavigationLink` is unchanged ([#58](https://github.com/Tampere/Tampere-design-system/issues/58)).
- **Visual: a default-variant `IconButton`'s icon now has its own rest colour** (`iconButton.states.default`, `#3e3e45`) instead of inheriting the surrounding text colour. Affects every `IconButton` in the library — e.g. `Chip`'s remove button, `Modal`'s close button, `Pagination`, `TextField`'s clear button and `DateField`'s calendar navigation — where the icon previously took the ambient colour, typically `text.primary` (`#2d2d32`) ([#60](https://github.com/Tampere/Tampere-design-system/issues/60)).
- **Visual: `TextArea`'s label is now semi-bold** (600), matching every other field label; it previously rendered at regular weight ([#169](https://github.com/Tampere/Tampere-design-system/issues/169)).

### Added

- **`Fieldset`** — groups related inputs under a native `<fieldset>`/`<legend>`. `legend` (required), `showRequiredMarker` (decorative `*`), `helperText`/`error` (shown together, wired via `aria-describedby`), `withBorder` (default `false`). `fieldsetSelectionGroup` is a class name for laying out `Checkbox`/`RadioButton` items inside it. Exports `Fieldset`, `FieldsetProps`, `fieldsetSelectionGroup` ([#50](https://github.com/Tampere/Tampere-design-system/issues/50)).
- **`TimeField`** — time entry over a native `<input type="time">`, giving `"HH:mm"` values (controlled or uncontrolled). `min`/`max` and `stepMinutes` (in minutes, not the native seconds) are validated with overridable Finnish messages (`outOfRangeError`, `stepMismatchError`, `invalidTimeError`); a consumer `error` takes precedence. Includes a clock picker trigger (`pickerButtonLabel`, required) and a clear button (`clearButtonLabel`). Exports `TimeField`, `TimeFieldProps`, `TimeFieldClassNames` ([#53](https://github.com/Tampere/Tampere-design-system/issues/53)).
- **`SkipLink`** — visually hidden until keyboard focus, then a fixed pill near the top of the viewport. Activating it moves focus to the target, making the target focusable if it isn't already. `href` defaults to `'#main-content'`, `children` to Finnish copy. Exports `SkipLink`, `SkipLinkProps` ([#144](https://github.com/Tampere/Tampere-design-system/issues/144)).
- **`AppHeader`** — the site header, in `'single-row'` (default) and `'multi-row'` layouts; `multi-row` adds a dedicated `search` row and `secondaryNavigation`. Primary navigation is inline from 1440px and otherwise moves into a non-modal menu, as does the language switcher below 1024px. Also takes a `login` slot (`href`, `onClick` or `renderRoot`), `actions` (inline `LabeledIconButton`s, or `NavigationLink`s inside the menu) and language switching by `onClick` or `href`. Exports `AppHeader`, `AppHeaderProps`, `AppHeaderBaseProps`, `AppHeaderActionProps`, `AppHeaderLanguage`, `AppHeaderLoginProps`, `AppHeaderNavigationItem` ([#58](https://github.com/Tampere/Tampere-design-system/issues/58)).
- **`Badge`** — a non-interactive status/category label, taking over `Chip`'s former read-only role. Neutral (optional `icon`, `inverted`) or `status` `info`/`success`/`warning`/`error` with an optional built-in `showIcon`. `statusLabel` announces the status to assistive tech when the label text doesn't state it (`true` uses Finnish defaults). Exports `Badge`, `BadgeProps`, `BadgeStatus` ([#72](https://github.com/Tampere/Tampere-design-system/issues/72), [#159](https://github.com/Tampere/Tampere-design-system/issues/159)).
- **`FileInput`** and **`Dropzone`** — file-selection controls sharing one validation layer: `FileInput` is a picker button fused to a status display, `Dropzone` a bordered drop area. Both take `accept`, `maxSize`, `maxFiles`, `multiple`, controlled or uncontrolled `value`/`defaultValue`, `onChange` and `onReject`. Files are checked for type, then size, then remaining capacity; an already-selected file is skipped silently. A rejection shows one Finnish message in the error slot, replaceable via `rejectionMessage`; a consumer `error` takes precedence. Exports `FileInput`, `FileInputProps`, `Dropzone`, `DropzoneProps`, and the shared types `FileSelectionProps`, `FileRejection`, `FileRejectionReason` ([#54](https://github.com/Tampere/Tampere-design-system/issues/54), [#71](https://github.com/Tampere/Tampere-design-system/issues/71)).
- **`FileList`** — the selected-files list behind both controls above, exported for custom layouts. Stateless: `files`, `onRemove(index)`, `removeLabel`, `disabled`, and `onEmptied` for returning focus when the last file is removed. Exports `FileList`, `FileListProps` ([#54](https://github.com/Tampere/Tampere-design-system/issues/54), [#71](https://github.com/Tampere/Tampere-design-system/issues/71)).
- **`Footer`** — the site footer. `variant="dense"` shows the copyright and legal links only; the default variant adds the coat of arms and a back-to-top link, plus a brand row, optional `socialLinks` and link `columns` when `columns` is given. Legal links render in a fixed order, with `accessibilityStatement` required. Social links support Facebook, Instagram, X, LinkedIn, Bluesky, YouTube and TikTok, with a derived accessible name overridable via `label`. Exports `Footer`, `FooterProps`, `FooterLink`, `FooterSocialLink`, `FooterSocialService` ([#60](https://github.com/Tampere/Tampere-design-system/issues/60)).
- **`Tabs`** — tabbed content, composed from `Tabs`, `TabsList`, `TabsTab` and `TabsPanel`, controlled (`value`/`onChange`) or uncontrolled (`defaultValue`). `align` places the tab group `left` (default), `center` or `right` on a full-width rule. With `scrollable`, overflowing tabs scroll horizontally between chevron buttons, and the active tab is kept in view; the buttons' accessible names default to Finnish (`scrollLeftLabel`/`scrollRightLabel`). Keyboard behaviour follows Mantine's (`loop`, `activateTabWithKeyboard`, both default `true`), and panels stay mounted unless `keepMounted={false}`. `TabsList` accepts `aria-label`/`aria-labelledby` for naming the tab list. Exports `Tabs`, `TabsList`, `TabsTab`, `TabsPanel`, `TabsProps`, `TabsAlign`, `TabsListProps`, `TabsTabProps`, `TabsPanelProps` ([#62](https://github.com/Tampere/Tampere-design-system/issues/62)).
- `NavigationLink` gains `startIcon`/`endIcon`. `renderLink` now receives the derived `aria-current` value as a second argument — existing one-argument callbacks still compile. New `NavigationLinkRenderLink` type export ([#58](https://github.com/Tampere/Tampere-design-system/issues/58)).
- `LabeledIconButton` gains a `renderRoot` prop for rendering its root as another element, e.g. a router link ([#58](https://github.com/Tampere/Tampere-design-system/issues/58)).
- `TextField` now forwards `ref` to its `<input>` ([#53](https://github.com/Tampere/Tampere-design-system/issues/53)).
- New `visuallyHidden` style export, the screen-reader-only clipping class ([#144](https://github.com/Tampere/Tampere-design-system/issues/144)).
- New `AiIcon` and `ErrorIcon` exports ([#72](https://github.com/Tampere/Tampere-design-system/issues/72)).
- New tokens on `vars` backing the components above: `appHeader.logo`/`rowGap`/`language.selectedFontWeight`/`siteName.verticalOffset`, `appHeaderMenu`, `badge`, `dropzone`, `fileList`, `skipLink.zIndex`, `tabs`, `labeledIconButton.label.fontWeight`, `navigationLink.icon`/`navigationLink.label.mediumFontWeight`, `forms.fieldset.fieldGroupSpacing`/`requiredIndicatorGap`/`selectionItemsSpacing`, a top-level `minTouchTarget`, and the primitive `colors.neutral.warm['700']`. `footer` gains `columnGap`, `brandRowGap`, `bottomBar`, `legalLinks`, `socialLinksGap`, `contentMaxWidth`, `columnItemGap`, `navigationMinWidth`, `coatOfArmsHeight`, `wordmark`, `socialLinksMinWidth` and `padding.verticalDense`.
- `package.json` now declares `"license": "EUPL-1.2"`, and the README clarifies that the licence covers the source code only: City of Tampere branding assets (name, logo, coat of arms, wave pattern) are excluded ([#167](https://github.com/Tampere/Tampere-design-system/issues/167)).

### Changed

- **Two previously unconsumed token groups take their final values** now that their components exist, affecting only code referencing them directly: `forms.fieldset.spacing` goes from a flat 8px to 16px (`lg` and up) / 12px (`md` and below) ([#50](https://github.com/Tampere/Tampere-design-system/issues/50)); `footer.spacing` and `footer.padding.*` move from fixed primitives to the responsive spacing scale, and `footer.columnMinWidth` from the per-breakpoint navigation width to a fixed 250px ([#60](https://github.com/Tampere/Tampere-design-system/issues/60)).

### Fixed

- **A selected `NavigationLink` now sets `aria-current="page"`** on its default `<a>`; `isSelected` previously changed only the styling. With `renderLink`, apply the new second argument yourself ([#145](https://github.com/Tampere/Tampere-design-system/issues/145)).
- **An `inverted` `IconButton` is visible at rest and has a visible focus ring.** Its icon previously inherited the surrounding (usually dark) text colour until hovered, and its dark focus outline fell below 3:1 contrast on a coloured background; it now uses `focusRingInverted`. An `IconButton` rendered as a link also no longer takes the browser's link blue ([#60](https://github.com/Tampere/Tampere-design-system/issues/60)).
- `TextField` with `showClearButton` and a pre-filled controlled `value` now shows the clear button immediately, instead of only after the user typed ([#53](https://github.com/Tampere/Tampere-design-system/issues/53)).

## [0.9.0] - 2026-09-10

### Upgrade notes

- **Breaking: `Button`'s `variant` prop renamed `filled`/`outlined`/`text` → `primary`/`secondary`/`tertiary`**, to name the variants by intent rather than visual treatment ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).

  | Old                  | New                   |
  | -------------------- | --------------------- |
  | `variant="filled"`   | `variant="primary"`   |
  | `variant="outlined"` | `variant="secondary"` |
  | `variant="text"`     | `variant="tertiary"`  |

- **Breaking: `vars.theme.cornerRadius` changed shape from a single value to `{ sharp, rounded }`.** Feeds `Button`'s new `radius` prop (see below). If you referenced `vars.theme.cornerRadius` directly (uncommon — most consumers only use component props), update to `vars.theme.cornerRadius.sharp` for the previous value ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- **Breaking: `SearchField` takes a new required `searchButtonLabel` prop.** The search trigger is an icon-only button, and its accessible name previously fell back to the field's own `aria-label={inputLabel}` — which mislabelled the button as the field, and left it with no accessible name at all whenever `inputLabel` (itself optional) was also omitted, an axe-critical `button-name` violation. Pass `searchButtonLabel="..."` explicitly ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- **Breaking: `SearchField`'s `searchButtonProps` no longer accepts `iconOnly`, `aria-label`, or `aria-labelledby`** (its type is now `Omit<ButtonProps, 'iconOnly' | 'aria-label' | 'aria-labelledby'>`). Those three are reasserted by the component so the guaranteed accessible name can't be overridden through the back door — `aria-labelledby` included, since it outranks `aria-label` when computing an accessible name. If you named the button via `searchButtonProps={{ 'aria-label': '...' }}` — the only way to do it in 0.8.0 — move that value to `searchButtonLabel`; it is otherwise stripped at runtime ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- **Breaking: `ButtonProps` is now a union type rather than an interface**, to make `aria-label` conditionally required on `iconOnly` (see below). `interface MyProps extends ButtonProps` no longer compiles, since a union can't be extended — use `type MyProps = ButtonProps & { ... }` instead ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- **Breaking: the `vars.theme.components.card.padding` token was removed**, superseded by `paper.padding`'s three-step scale (`small`/`medium`/`large`) now that `Card` builds on `Paper`. `card.spacing` also changes from `spacing.sm` to `spacing.md`. Only affects code referencing these tokens directly ([#57](https://github.com/Tampere/Tampere-design-system/issues/57), [#74](https://github.com/Tampere/Tampere-design-system/issues/74)).
- **Visual: every `Button` gets wider horizontal padding.** Figma splits button padding across two spacing tokens rather than using one on both axes, so horizontal padding moves from `spacing.sm` to `spacing.md` — 16px → 24px at `lg`/`xl`/`xxl`, 12px → 16px at `xs`/`sm`/`md`. Buttons grow and tight layouts may reflow — worth a quick visual check ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- **Visual: `Button` labels are now semi-bold.** The label picks up a dedicated `button.fontWeight` token (600, matching Figma's Subheader weight); previously the button declared no weight and inherited the ambient one ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- **Visual: a disabled `Button`'s label is darker** on all three variants — Figma's `text/disabled` (`#686872`) instead of the border's `Common/Disabled` (`#c9c9ce`). `secondary`'s disabled _border_ colour is unchanged ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- **Visual: `SearchField`'s and `DateField`'s trigger buttons are now uniform squares.** Both adopt `Button`'s new `iconOnly` treatment — a fixed `controlHeight` square with even padding — instead of a `fit-content` button with wide horizontal padding ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).

### Added

- **`TextLink`** — a standalone text link, sized across the full `Typography` scale (`h1`–`caption`) so it can be styled inline or as a heading-sized clickable element. Supports `openExternal` (adds an external-link icon and opens in a new tab), `visited` link coloring, and a `renderLink` render-prop for router integration. Exports `TextLink`, `TextLinkProps`, `TextLinkSize` ([#49](https://github.com/Tampere/Tampere-design-system/issues/49)).
- **`Chip`** — a compact filter/selection or removable tag control. `checked`/`onChange` for the filter role (optionally with a leading icon or a custom `selectedIcon`), or `onRemove`/`removeLabel` for a dismissible tag — never both, enforced by the prop type. Exports `Chip`, `ChipProps` ([#51](https://github.com/Tampere/Tampere-design-system/issues/51)).
- **`Paper`** — a base surface container (background, border, shadow, corner radius, padding), the building block behind `Card`/`Linkbox` below and a candidate base for other surfaces going forward. `background` accepts `default`/`turquoise`/`blue`/`pink`. Exports `Paper`, `PaperProps` ([#74](https://github.com/Tampere/Tampere-design-system/issues/74)).
- **`Card`** — a content tile built on `Paper`: `title` (required), optional `eyebrow`/`media`/`actions`/free-form `children`, plus `size` and `background`. `media` is a slot; `mediaPlacement` (`'top'` or `'left'`, default `'top'`) positions it, cropped to fill its frame. No built-in click behavior — see `Linkbox` for a whole-card link — though the root element is polymorphic via `component`. Exports `Card`, `CardProps` ([#57](https://github.com/Tampere/Tampere-design-system/issues/57)).
- **`Linkbox`** — a card-shaped single-destination link (`href` and `title` required, optional `eyebrow`/`description`/`media`, `external` for a new-tab link with an external-icon swap). Composes `Paper` directly with `component="a"` (or a custom router component via the polymorphic `component` prop). Exports `Linkbox`, `LinkboxProps` ([#75](https://github.com/Tampere/Tampere-design-system/issues/75)).
- `Button` gains a `radius?: 'sharp' | 'pill'` prop (default `'sharp'`, non-breaking) for a fully rounded pill shape, and an `iconOnly?: boolean` prop for uniform padding with no label — `aria-label` becomes a required, compiler-enforced field when `iconOnly` is set. Note that `radius="pill"` is a deliberate no-op on `variant="tertiary"`, whose only border is a straight bottom rule that rounding would bow into an arc ([#73](https://github.com/Tampere/Tampere-design-system/issues/73)).
- `Select`'s `options` prop now also accepts a grouped shape, `{ group: string; items: string[] }[]`, rendered under group headers similar to native `<optgroup>` — alongside the existing flat `string[]` ([#103](https://github.com/Tampere/Tampere-design-system/issues/103)).
- `Checkbox` now takes an `indeterminate` prop, which takes precedence over `checked` for both the rendered icon and `aria-checked` (`"mixed"`), matching native `input.indeterminate` semantics. Reuses the existing checked-state color tokens — no new tokens ([#118](https://github.com/Tampere/Tampere-design-system/issues/118)).
- New `CheckmarkIcon` export ([#51](https://github.com/Tampere/Tampere-design-system/issues/51)).
- New component tokens on `vars` backing the components above: `paper.padding`/`paper.background`, `card.mediaAspectRatio`/`card.mediaSplit`, `chip.label`/`chip.height`/`chip.tagFill`/`chip.iconSize`, `link.iconSpacing`/`link.iconSize`/`link.iconVerticalOffset`/`link.underlineThickness`/`link.hoverUnderlineThickness`, `select.dropDownMaxHeight`, `button.fontWeight`, and `dropShadowTile` (the shared Card/Accordion drop-shadow spec). `cornerRadius` also gains a `rounded` stop — see Upgrade notes for its reshape.

### Changed

- **A keyboard-focused `Checkbox` or `RadioButton` that is being pressed now paints the pressed fill rather than the focus fill.** Affects unchecked controls only; a checked one's fill already won over both. The `:focus-visible` and `:active` rules tie in specificity, and both components previously declared `:active` first, so focus won. Changed so pressing reads as pressed ([#118](https://github.com/Tampere/Tampere-design-system/issues/118)).
- **A keyboard-focused `Checkbox` or `RadioButton` now keeps its focus fill when hovered**, instead of darkening to the hover fill. Both gain a checked-state `:focus-visible` rule they previously lacked. `states.focus` and `states.default` are currently the same color, so this is only visible on a checked or indeterminate control, where hover previously darkened it ([#118](https://github.com/Tampere/Tampere-design-system/issues/118)).
- **The `states.visited` token is now a darker blue.** Figma's `text/link-visited` (`#5f93c6`) reaches only 3.24:1 against white, failing WCAG AA for normal text, so the token uses the darkest blue brand stop instead. Nothing in 0.8.0 consumed it — `TextLink` is its first consumer — so this only affects code referencing the token directly ([#49](https://github.com/Tampere/Tampere-design-system/issues/49)).
- **A `Checkbox` that is both `disabled` and `error` now renders as disabled rather than as an error.** Previously the error red won for the icon while the label greyed out regardless, rendering the control half-disabled. A control the user cannot interact with should read as inert rather than as something they are being asked to fix. `RadioButton` still resolves this pair the other way; see [#137](https://github.com/Tampere/Tampere-design-system/issues/137) ([#118](https://github.com/Tampere/Tampere-design-system/issues/118)).

### Fixed

- **`Select`'s dropdown list now scrolls internally instead of stretching the page.** It previously rendered every option at full height with no maximum, so a long list expanded the surrounding layout rather than staying self-contained. The list now caps at a new `select.dropDownMaxHeight` token (350px) and scrolls past it ([#102](https://github.com/Tampere/Tampere-design-system/issues/102)).
- **`Checkbox` inside a `<form>` now resyncs with the DOM when the user resets the form**, which it previously never did for any form: an uncontrolled `defaultChecked` Checkbox was left rendering unchecked while still submitting its value, and a controlled one was left contradicting its parent. Resyncing is also correctly ordered against the browser's own value restoration, and a `Checkbox` whose `<form>` mounts after it does is now picked up too ([#118](https://github.com/Tampere/Tampere-design-system/issues/118)).
- `Checkbox` no longer triggers React's "Too many re-renders" limit when used uncontrolled, with no `checked` prop ([#122](https://github.com/Tampere/Tampere-design-system/issues/122)).
- **`Checkbox` now honours a `preventDefault()` veto issued on the native click event**, not only on React's synthetic one. React's synthetic `defaultPrevented` is a copy taken before any handler runs, so a caller vetoing via `e.nativeEvent.preventDefault()` previously had the toggle applied anyway — leaving React state and the DOM permanently split, with the icon checked, the input unchecked, and the field missing from a form submit ([#118](https://github.com/Tampere/Tampere-design-system/issues/118)).
- **A controlled `Checkbox` whose `checked` prop is cleared to `null` now stays controlled and renders unchecked**, rather than hitting the re-render loop above. `null` is coerced on both the initial and the syncing path, so it can never reach the native input as `checked={null}` — which React reads as no `checked` prop at all, silently dropping the input out of controlled mode ([#118](https://github.com/Tampere/Tampere-design-system/issues/118)).
- `Checkbox`'s label now uses the same `typography.p2` body-text style as `RadioButton`'s, instead of inheriting the ambient font ([#123](https://github.com/Tampere/Tampere-design-system/issues/123)).
- `Checkbox` no longer logs React's "provided a `checked` prop to a form field without an `onChange` handler" warning for the controlled `onClick`-only usage the component itself documents. A caller's own `onChange` is still forwarded ([#124](https://github.com/Tampere/Tampere-design-system/issues/124)).

### Internal / tooling

- The type build no longer marks relative Vanilla Extract modules as external, which had left dangling `./**/*.css` imports in `dist/index.d.ts` and silently degraded any type re-exported from a `.css.ts` file to `any`. This affected `TextLinkSize`, new in this release, so no published version ever shipped the broken type ([#131](https://github.com/Tampere/Tampere-design-system/issues/131)).

## [0.8.0] - 2026-08-18

### Upgrade notes

- **Breaking: `IconButton`'s `variant` prop renamed `light`/`dark` → `default`/`inverted`**, matching Figma's own naming and fixing the inverted-from-intuition naming (`variant="light"` rendered a _dark_-surface icon) ([#105](https://github.com/Tampere/Tampere-design-system/issues/105)).

  | Old               | New                  |
  | ----------------- | -------------------- |
  | `variant="light"` | `variant="inverted"` |
  | `variant="dark"`  | `variant="default"`  |

  `LabeledIconButton`'s `variant` prop uses the same `default`/`inverted` naming — no migration needed there, since it was still unreleased.

  Also corrects `IconButton`'s default value: it silently defaulted to the inverted/light-icon variant with no rationale in the code or history, and no internal consumer ever relied on it (every usage in this library passes `variant` explicitly). Both components now default to `variant="default"`. If you render either component without an explicit `variant` and relied on the old (undocumented) light-icon default, pass `variant="inverted"` explicitly.

- **Breaking: `Modal`'s `closeButtonProps` now requires an `'aria-label'`.** Previously optional with no fallback, so a consumer that omitted it shipped a close button with no accessible name — an axe-critical `button-name` violation ([#94](https://github.com/Tampere/Tampere-design-system/issues/94)). Pass `closeButtonProps={{ 'aria-label': '...' }}` explicitly.
- **Breaking: `Pagination`'s `leftButtonLabel`/`rightButtonLabel` are now required.** Same reasoning as `Modal` above — previously optional with no fallback, so omitting them shipped prev/next chevrons with no accessible name ([#95](https://github.com/Tampere/Tampere-design-system/issues/95)).

### Added

- `LabeledIconButton` component — an icon with a text label underneath, sharing `IconButton`'s state-color tokens ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).
- Two new component tokens on `vars`: `iconButton.minTouchTarget` (the 24px WCAG touch-target floor) and `labeledIconButton.spacing` (gap between icon and label) ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).

### Fixed

- `IconButton` now guarantees a 24x24px minimum touch target (WCAG 2.2 AA, SC 2.5.8) at every size ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).
- `IconButton`'s focus-visible state now shows the same background overlay as hover/active, matching the Figma design (previously outline-only) ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).
- Corrected a stale `iconButton` background-overlay token value (`#f1eeeb` → `#f7f7f9`) that didn't match Figma ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).
- `IconButton` and `LabeledIconButton` no longer paint the hover background overlay on a disabled button — a disabled `<button>` still matches CSS `:hover` (a widely-known cross-browser behavior, verified here in this project's Chromium test environment), so a hovered disabled button previously showed the hover state ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).
- `IconButton`/`LabeledIconButton`'s demo stories now pair each variant with a Figma-accurate background (plain for `default`, a dark strip for `inverted`) — the previous `Dark`/`Light` stories had the pairing backwards, which is what led to filing #105 in the first place ([#105](https://github.com/Tampere/Tampere-design-system/issues/105)).
- `IconButton`'s Storybook `Dark` story (now `Inverted`) actually renders the variant it's named after — an explicit prop placed before `{...args}` was previously clobbered by the meta's default args ([#91](https://github.com/Tampere/Tampere-design-system/issues/91)).
- `Modal`'s close button always has an accessible name now, regardless of what the consumer passes ([#94](https://github.com/Tampere/Tampere-design-system/issues/94)).
- `Pagination`'s prev/next chevron buttons always have an accessible name now, regardless of what the consumer passes ([#95](https://github.com/Tampere/Tampere-design-system/issues/95)).
- `LabeledIconButton` no longer lets a consumer's `aria-label`/`aria-labelledby` silently override the visible `label` as the accessible name — TypeScript exempts hyphenated JSX attributes from excess-property checks, so excluding them from the prop type alone didn't stop this at actual call sites; now also stripped at runtime ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).
- `LabeledIconButton` now accepts standard button attributes (`id`, `title`, `onFocus`, `onMouseEnter`, etc.) that were previously typed away entirely ([#90](https://github.com/Tampere/Tampere-design-system/issues/90)).

## [0.7.0] - 2026-08-14

### Upgrade notes

- **Breaking: token API restructured into four tiers.** Closes [#65](https://github.com/Tampere/Tampere-design-system/issues/65). `vars`/`themeVariables` (and the package's other theme exports) now expose `primitives` (raw color/spacing palette), `brand` (brand-mode color stops, e.g. `brand.blue.main`), `theme` (semantic + component tokens — everything that was under `core`/`text`/`components`/`font`/`highlight`/ `focusRing`, except `core`'s `main*` brand stops, which moved to `brand` instead), and `breakpoint` (the responsive per-breakpoint value tables, renamed singular from `breakpoints`). If you styled against raw tokens (uncommon — most consumers only use component props), update paths per the table below. This is a pure rename for anyone consuming tokens via `vars` (the Vanilla Extract CSS variables) — no visual output changes. Consumers who imported the raw `breakpoints`/`getComponents` JS exports directly will also see corrected values, not just renamed paths — see **Fixed** below.

  | Old                               | New                                           |
  | --------------------------------- | --------------------------------------------- |
  | `core.background`                 | `theme.background.default`                    |
  | `core.backgroundDisabled`         | `theme.background.disabled`                   |
  | `core.contrast`                   | `theme.contrast`                              |
  | `core.error`                      | `theme.error`                                 |
  | `core.main*`                      | `brand.blue.main*`                            |
  | `core.focus.*`                    | `theme.focus.*`                               |
  | `core.hover.*`                    | `theme.hover.*`                               |
  | `core.divider`                    | `theme.divider`                               |
  | `core.cornerRadius`               | `theme.cornerRadius`                          |
  | `core.strokeWeight`               | `theme.strokeWeight`                          |
  | `core.dropshadow`                 | `theme.dropShadow`                            |
  | `core.states.*`                   | `theme.states.*`                              |
  | `core.inputStates.*`              | `theme.inputStates.*`                         |
  | `core.selectionStates.*`          | `theme.selectionStates.*`                     |
  | `text.*`                          | `theme.text.*`                                |
  | `font.letterSpacing`              | `theme.font.letterSpacing`                    |
  | `highlight.*`                     | `theme.highlight.*`                           |
  | `focusRing` / `focusRingInverted` | `theme.focusRing` / `theme.focusRingInverted` |
  | `components.*`                    | `theme.components.*`                          |
  | `colors.*`                        | `primitives.colors.*`                         |
  | `spacing[...]`                    | `primitives.spacing[...]`                     |
  | `breakpoints[...]`                | `breakpoint[...]`                             |

- **Breaking: `breakpointsV2`/`getComponentsV2`/`themeVariablesV2`/`ThemeVariablesV2` removed.** The deprecated pre-Figma-realignment `themeVariables_OLD.ts` and its `V2`-suffixed aliases are gone. Use the unsuffixed `breakpoint`/`themeVariables`/`ThemeVariables` exports.
- **Breaking: unsuffixed `breakpoints` export removed, renamed to `breakpoint`.** Update imports of `breakpoints` from `@tampere/treds` to the singular `breakpoint`.
- **Breaking: unsuffixed `getComponents` export removed, replaced by `getTheme`.** `getComponents(bp)` returned per-breakpoint component tokens directly (e.g. `getComponents(bp).button`). `getTheme(bp)` is **not** a drop-in replacement with the same shape — it returns the full `theme` tier for that breakpoint, with the same component tokens now nested one level deeper, under `.components` (e.g. `getTheme(bp).components.button`). Update call sites to add the `.components` segment.

### Added

- `getTheme(bp)`, returning the full `theme` tier of tokens for a given breakpoint. Throws a clear error if `bp` is not a valid breakpoint key.
- `Theme` type, describing the shape returned by `getTheme(bp)`.
- `Primitives`, `Brand`, `Breakpoint`, `BreakpointKey`, and `BreakpointValues` types, describing the `primitives`, `brand`, and `breakpoint` token tiers.

### Fixed

- The package's raw `themeVariables`/`ThemeVariables`, `breakpoints` (now `breakpoint`), and `getComponents` (now `getTheme`) JS exports (unsuffixed) now return the corrected, current token values instead of the stale pre-#85 values (opaque grey dropshadow, 5% hover overlay, non-variable fonts, missing `inputStates`, a missing `xxl` breakpoint tier, and wrong `xl` logo/search-width values). Previously `src/theme/index.ts` re-exported all of these from the deprecated `themeVariables_OLD.ts`, so consumers importing any raw JS export (rather than the Vanilla Extract `vars` CSS variables) still saw pre-fix values even after 0.6.0 corrected the rendered output. Closes [#92](https://github.com/Tampere/Tampere-design-system/issues/92).

### Internal / tooling

- Fixed `.husky/pre-push`'s main-branch guard, which used bash `[[ ]]` syntax under `/bin/sh` and silently failed to block anything (#98).

## [0.6.0] - 2026-08-12

**Storybook:** https://tampere.github.io/Tampere-design-system/

### Upgrade notes

- **Visual: Accordion item shadow changed.** The drop shadow under each `Accordion` item is now Figma's semi-transparent black (was an opaque grey). Worth a quick visual check if you have snapshot tests.
- **Visual: DateField calendar popover shadow changed.** Same opaque-grey-to-semi-transparent-black correction as `Accordion`, applied to the calendar popover's drop shadow.
- **Visual: IconButton `size="sm"` icons are slightly larger.** The rendered icon grows from 16px to 18px to match Figma.
- **Visual: IconButton `size="lg"` is now square.** Because the button's root has no explicit width/height (it sizes to its content), correcting the icon from 24×28 to 24×24 also shrinks the rendered button box to match. This affects `Pagination`'s chevron buttons and `Modal`'s close button — worth a quick visual check.
- **Visual: IconButton contrast-disabled icons are slightly darker.** The disabled icon color moves one shade darker (neutral/300 → neutral/400) to match Figma.
- **Visual: SearchField's search trigger icon now shrinks at narrow breakpoints** instead of staying a fixed size, matching the control's responsive sizing.
- **Breaking: `TableRow` selection is now a controlled prop.** See the **Breaking:** entries under `### Changed` below for the migration.
- **Breaking: the `red` color palette's internal structure changed** for consumers of the raw `colors`/`themeVariablesV2` palette. See the **Breaking:** entries under `### Changed` below — semantic token consumers are unaffected.

### Added

- `IconButton` now supports `size="xs"`, matching the extra-small variant already available on other controls.
- `TableRow` now sets `aria-selected` to reflect its `selected` state, for assistive technology (#48).

### Fixed

- Token values corrected to match Figma: dropshadow (was a solid grey, now Figma's semi-transparent black), icon xs/sm sizes (12/16px → 16/18px), IconButton contrast-disabled color (neutral/300 → neutral/400), hover overlay contrast opacity (5% → 10%). The red color palette's internal structure was also cleaned up to match Figma's 3-step scale — no visible color change, since the correct value was already reachable under a differently-named key (see the **Breaking:** entry under `### Changed` below for raw-palette consumers) (#85). Note: these corrections apply to the library's live CSS/rendered output; the package's raw `themeVariables` JS export still returns the pre-fix values pending [#92](https://github.com/Tampere/Tampere-design-system/issues/92).
- `SearchField`'s search trigger icon now scales with the responsive control size instead of staying a fixed 24px (#82).
- Pagination's "next page" chevron now renders the actual right-pointing icon instead of a rotated left-pointing one (no visible change) (#45).
- IconButton's `size="lg"` icon is now square (24×24, was 24×28) to match Figma; since the button's root is content-sized, this also shrinks the rendered button box, affecting `Pagination`'s chevron buttons and `Modal`'s close button (#93, #45).

### Changed

- **Breaking:** `TableRow` selection is now a controlled prop (`selected`/`onSelectedChange`) instead of an internal DOM `classList` mutation. Consumers relying on the previous click-to-toggle-automatically behavior must now manage selection state themselves (#48).

  ```diff
  - <TableRow onClick={handleClick}>
  + <TableRow selected={isSelected} onSelectedChange={setIsSelected}>
      <TableCell>...</TableCell>
    </TableRow>
  ```

- **Breaking: the `red` color palette's internal structure changed.** `colors.red` (exposed via `vars.colors` and the raw `themeVariablesV2` export) now has 3 steps instead of 4, matching Figma. `red['400']` was removed, and the value it held (`#ae1e20`) now lives under `red['300']` instead of the old, non-Figma `red['300']` (`#da2321`). This only affects consumers who referenced the raw `colors` palette directly instead of the semantic `core.error`/`core.states.error` tokens, which resolve to the same corrected color as before (#85).

## [0.5.0] - 2026-08-06

**Storybook:** https://tampere.github.io/Tampere-design-system/

### Upgrade notes

- **New required peer dependencies.** Update your install: `npm install @tampere/treds@0.5.0 @mantine/dates dayjs`
- **Visual: form-control borders and label weight changed.** `TextField`, `TextArea`, and `Select` now render a neutral gray resting border (was incorrectly blue) with a blue border only on focus/hover, and field labels are now Semi-Bold (matching Figma; previously an unstyled default weight). Worth a quick visual check if you have snapshot tests or tightly styled forms.

### Added

- **`DateField`** — date input built on `TextField` + a portalled Mantine `Calendar`, Finnish-localized. Controlled/uncontrolled, `min`/`max`, clear button, single-digit Finnish entry (`1.8.2025`), full keyboard navigation including crossing month boundaries with the arrow keys, WCAG 2.1 AA. Customizable labels incl. `yearLabel`/`monthLabel`; distinct invalid vs. out-of-range errors. Exports `DateField`, `DateFieldProps`, `DateFieldClassNames` (#52, #83).
- `Button` now forwards refs to its underlying element.
- `TextField` `helperText` now accepts `React.ReactNode` (was `string`).

### Fixed

- `TextField`/`TextArea`/`Select` resting border color corrected to the neutral gray Figma specifies (was reusing the brand-blue interactive color at rest); focus border now explicitly renders blue at 3px instead of relying on that same bug for its color.
- Error color (border and text) corrected to Figma's darker red — was a shade too bright.

## [0.4.0] - 2026-08-03

**Storybook:** https://tampere.github.io/Tampere-design-system/

Bundles everything merged since `v0.3.1`.

### Upgrade notes

- **Breaking — font packages changed.** Update your install: `npm install @tampere/treds@0.4.0 @fontsource-variable/montserrat @fontsource-variable/open-sans` then `npm uninstall @fontsource/montserrat @fontsource/open-sans`.
- **Control heights changed.** Buttons, text inputs, and selects now share one responsive height token with `box-sizing: border-box`. Tight or custom-aligned layouts may shift by a few pixels at some breakpoints — worth a quick visual check on dense forms.

### Changed

- **BREAKING:** Migrated typography to variable fonts. The peer dependencies `@fontsource/montserrat` and `@fontsource/open-sans` are replaced by `@fontsource-variable/montserrat` and `@fontsource-variable/open-sans` (#86). Font families are now `"Montserrat Variable"` (headings) and `"Open Sans Variable"` (body); `ThemeProvider` imports the variable font CSS from the `@fontsource-variable/*` packages, which stay external in the published bundle and are resolved by the consumer's build. Replaces the nine discrete `@fontsource/*` per-weight CSS imports with one variable-axis import per family.
- Consistent responsive control height across buttons/inputs/selects via a new `controlHeight` token with `border-box` sizing (#79, #80).
- Internal: `LoadingIndicators` folder renamed to `LoadingSpinner` — the public `LoadingSpinner` export is unchanged, so no consumer action is required.

### Fixed

- Select chevron rotation and toggle behavior (#78).
- Missing font family in the theme (#68).
- Restored missing `RadioButton` export and corrected the `Modal` index export (#64).
- Added the missing `ArrowDownIcon` export (#77).

### Internal / tooling

- Conventional Commits config and git push hooks (#67).
- `.npmrc` template (#66).
- Issue templates.
