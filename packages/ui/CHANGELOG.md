# @sijil/ui

## 0.2.17

### Patch Changes

- Type local times directly in TimePicker or open the wheels with the clock button. Keep the field border stable and use contrasting colors for the selected day period.

## 0.2.16

### Patch Changes

- Constrain time wheels, keyboard input and day periods to the configured schedule. Use isMinuteAllowed to skip breaks and gaps between shifts.

## 0.2.15

### Patch Changes

- Replace time step buttons with cyclic hour and minute wheels. Drag, swipe, scroll or tap an adjacent value, or select the center to type. Fast flicks glide to a stop and respect reduced motion.

## 0.2.14

### Patch Changes

- Add TimePicker for controlled HH:mm values, localized digits, minute editing, inclusive hours and keyboard navigation.

## 0.2.13

### Patch Changes

- Give chart tooltips the same background and text colors as regular tooltips. Secondary labels and icons use a muted version of the tooltip text color, and applications can still override the surface colors.

## 0.2.12

### Patch Changes

- Give tooltips a dark primary background in light mode and a white background in dark and dark-blue modes. Apps can override the background, arrow, and text colors with `--tooltip` and `--tooltip-foreground`.

## 0.2.11

### Patch Changes

- Rework the `attendance-action` Button variant to use the `leave-btn`, `leave-btn-request` and `leave-btn-edit` classes (styles in `leave-button.css`). It tints with its `.leave-cell` row, turns solid on hover and keyboard focus, keeps a dimmed disabled look, and collapses to a 44px icon button at 600px viewport width or less while keeping its accessible name.

## 0.2.10

### Patch Changes

- Add a `attendance-action` Button variant for the Request and Edit actions in the attendance table. Colors follow `type="success"` and `type="warning"`. It tints with its table row, turns solid on hover and keyboard focus, and collapses to a 44px icon button inside a narrow `.att` container while keeping its accessible name.
- `FlexTable` sort arrows now come from `SortableFlexTableHead` instead of the table itself.

## 0.2.9

### Patch Changes

- Restyle `FlexTable`: an inset rounded header strip inside a rounded card, a sticky header, rounded row hover, and arrow indicators. Sorting cycles ascending, descending, then the original order, keeps empty values last, and slides rows to their new places. Columns can opt in to end alignment with `meta: { numeric: true }`. `SortableFlexTableHead` renders only its label inside `FlexTable`. `variant` no longer changes the presentation.
- Add an `align` option to `SelectionPopover` so the trigger can sit on the end side.

## 0.2.8

### Patch Changes

- Table headers: background now sits on the header cells with rounded outer corners (logical, RTL-safe), the header row no longer shows the row hover tint, and only sortable cells have their own hover. `FlexTable variant="plain"` keeps a transparent, unrounded header.

## 0.2.7

### Patch Changes

- Restyle date fields as muted triggers with a day / month / year value, and add a track SegmentedControl variant for full-width duration bars.
- Use the hover background on menus, selects, and command items, and drop the tint hover from inputs, text fields, and textareas.
- Drop decorative borders from the calendar picker, sidebar, navigation menus, and chart tooltip heading. Tighten the selection popover and the column filter header.

## 0.2.6

### Patch Changes

- Add a TextField whose label sits on the top edge, with an optional required mark and an error tight under the field.

## 0.2.5

### Patch Changes

- Give tint and inverse buttons their own hover colors in light, dark, and colored themes, and keep the label color steady.

## 0.2.4

### Patch Changes

- Add an xl control size and tint and inverse button variants. The xl size is 3rem, and the new buttons use the language-button hover and shimmer.

## 0.2.3

### Patch Changes

- Add a flat CollapsibleCard variant that keeps the card surface and leaves the trigger on the same background.

## 0.2.2

### Patch Changes

- Updated dependencies
  - @sijil/theme@0.2.2

## 0.2.1

### Patch Changes

- Set Cairo and an 18px root size as the Sijil defaults. Make the app header background transparent with no shadow.
- Updated dependencies
  - @sijil/theme@0.2.1

## 0.2.0

### Minor Changes

- Add raised surface variants for month navigation and tabs. Add a plain FlexTable presentation and an option to hide the unsorted indicator while keeping keyboard sorting.
  
  Add bordered status badges and bordered semantic buttons with the original attendance sheet colors, outlines, and hover treatment. Add a full-width button option for table actions.
- Share the borderless chart tooltip surface between built-in and custom chart tooltips.
- Add a toolbar button variant that keeps calendar actions aligned with the adjacent controls.
- Add a day, month and year picker for period navigation, single and paired date fields, and a record navigator with direct position entry.
- Add shared date-period and selection popovers. Support action-based pagination, record navigation callbacks, chart overlays, and application-managed theme storage.
- Add an inline multi-select variant for editing lists of tagged values in table cells.
- Support static chart legends, controls embedded in mobile settings rows, and direct access to the ScrollArea element through a ref.
- Add screen frames, toolbars, sections, and responsive grids. Screen headers can accept page actions while preserving existing title and badge layouts.
- Extract the shared CSS tokens and Tailwind v4 overrides into @sijil/theme. The existing @sijil/ui component exports and CSS imports remain available.

### Patch Changes

- Give header buttons a shared hover shimmer. Preview the destination palette on the theme toggle.
- Restore the original default surfaces for tabs, period navigation, and segmented settings. Match the calendar toolbar buttons to the neighboring control groups.
  
  Restore the dark muted surface and dark-blue hover colors from the original Sijil palette.
- Restore the Sijil dark theme's status colors and card surface from the original palette.
- Match the sidebar, navigation flyout, team switcher, and user menu to the HR shell, including selected indicators and sidebar colors.
- Add themed separator colors and a complete shadow scale. Apply separator colors to app headers and menu dividers.
- Updated dependencies
  - @sijil/theme@0.2.0
