The `@vaneui/ui` roadmap lists what is planned, in rough order and with no dates. Plans change. The [Changelog](/docs/reference/changelog) is the record of what shipped.

## Planned components

- **Tabs:** switch between views in the same place.
- **Drawer:** a panel that opens from a screen edge, for filters, details or navigation.
- **Toast:** a short message that reports a result without stopping the reader's work.
- **Pagination:** move through a long list or table one page at a time.
- **Combobox:** pick from many options by typing to filter them.
- **Date picker:** choose a date from a calendar.

## Planned additions to current components

- **[Alert](/docs/basic-components/alert) title and close button:** a heading for the message and a way to dismiss it, without building either by hand.
- **Required mark on [Field](/docs/form-components/field):** show in the label that a value must be filled in.

## Recently shipped

- **[Maximum width props](/docs/reference/common-props#maximum-width),** [padding on one side](/docs/reference/common-props#padding) and [Grid columns for a tablet or a phone](/docs/layout-components/grid#columns-for-a-tablet-or-a-phone): [1.21.0](/docs/reference/changelog#id-1-21-0).
- **Focus rings that show at once** and filled headings and text that paint their background: [1.20.0](/docs/reference/changelog#id-1-20-0).
- **Tinted [Alert](/docs/basic-components/alert),** so a message no longer looks like one more Card: [1.19.0](/docs/reference/changelog/1-19#id-1-19-0).
- **Amber warning and layered [elevation](/docs/foundations/elevation),** with one scale of grays and more in `tokens.json`: [1.18.0](/docs/reference/changelog/1-18#id-1-18-0).
- **Clearer prop names** such as `as`, `prefix` and `suffix`, with the old names still working: [1.17.0](/docs/reference/changelog/1-17#id-1-17-0).
- **One scale** for padding, corners, control sizes and hover colors: [1.16.0](/docs/reference/changelog/1-16#id-1-16-0).
- **Color tokens for your own elements, `data-theme="system"` and `tokens.json`:** [1.15.0](/docs/reference/changelog/1-15#id-1-15-0).
- [**Accordion**](/docs/layout-components/accordion): [1.8.6](/docs/reference/changelog/1-8#id-1-8-6).
- [**Avatar**](/docs/basic-components/avatar), [**Breadcrumb**](/docs/basic-components/breadcrumb), [**SegmentedControl**](/docs/form-components/segmented-control) and [**Skeleton**](/docs/basic-components/skeleton): [1.8.0](/docs/reference/changelog/1-8#id-1-8-0).

## How version numbers work

A planned component arrives in a minor version, which adds props and components. [Versions and Upgrades](/docs/reference/versions-and-upgrades) explains patch, minor and major releases and how to update.

## Contributing and support

VaneUI is developed in the open on GitHub, at [vaneui/vaneui](https://github.com/vaneui/vaneui). Questions, bug reports and requests all go to its [issues](https://github.com/vaneui/vaneui/issues). Search the open ones first, and add your case to an issue that already covers it.

### Ask a question

Say what you want to build and what you have tried. A few lines of code show more than a description.

### Report a bug

Include the version of `@vaneui/ui`, the browser and its version, whether the problem shows in light, dark or both, and the smallest code that shows it. Say what you expected to see. A screenshot helps for anything visual. [Browser Support](/docs/reference/browser-support) tells you whether an older browser is expected to look different.

### Request a component or a prop

A proposal needs:

- What you are building, and who uses it.
- What you tried with the current components and what is missing.
- A short example of the code you would like to write.

To change code yourself, read the [contributing guide](https://github.com/vaneui/vaneui/blob/main/CONTRIBUTING.md) first.

## Design tool kit

A kit of components for design tools is not planned for now. The [design tokens file](/docs/getting-started/for-designers#import-the-tokens) is the way to bring VaneUI values into a design tool.
