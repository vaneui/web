---
componentKey: menu
propsTables: Menu=menu.popup, MenuItem=menu.item, MenuLabel=menu.label
importPath: 'import { Menu } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/menu/Menu.tsx
since: 0.9.0
---

Menu holds actions that apply to one object or view, such as edit, duplicate or share. The dropdown is a Popup with `role="menu"`, each MenuItem is a `<button>` with `role="menuitem"` by default, and the trigger gets `aria-haspopup="menu"` and `aria-expanded`. To pick a value that a form submits, use [Select](/docs/form-components/select); for navigation that stays visible in a sidebar or header, use [NavLink](/docs/basic-components/navlink).

## Basic usage

A dropdown menu triggered by a button. Pass the trigger as a React element via the `trigger` prop; children are the menu contents. Includes full keyboard navigation (Arrow keys, Enter, Escape, Tab) and focus management with a keyboard-visible outline on each item. Focus returns to the trigger when the menu closes, unless it has moved on to another control (a press outside, or an item's action that focuses a field). `Tab` and `Shift+Tab` close an open menu and move focus to the control after the trigger (or the one before it), from a submenu too. Escape closes only the topmost layer: a submenu before its parent menu, and a menu inside a `Modal` before the dialog. Moving the pointer to another item closes a submenu that is open.

The popup takes its accessible name from the trigger through `aria-labelledby`, and a trigger without an `id` gets a generated one. An `aria-label` or `aria-labelledby` you set on the menu is kept. The item focused last is the menu's one tab stop, and hovering an item focuses it. These need `@vaneui/ui` 1.6.0 or later.

The trigger should be a button: a `Button`, an `IconButton`, a `NavLink` without `href`, or a `MenuItem` for a submenu. ARIA allows `aria-haspopup` and `aria-expanded` on none of a `Badge`, an `Avatar`, a `Card` or a text field, so a trigger that renders one of those gets only `aria-controls`, and a development warning names it. A keyboard cannot reach such a trigger either: put the `Avatar` or `Badge` inside an `IconButton` or a `Button`. This needs `@vaneui/ui` 1.13.2 or later; before it, every trigger got both attributes.

```tsx demo
<Menu trigger={<Button>Actions</Button>}>
  <MenuItem>Edit</MenuItem>
  <MenuItem>Duplicate</MenuItem>
  <MenuItem>Share</MenuItem>
</Menu>
```

## Menu, Select, NavLink or Buttons: choosing the right one

A Menu holds actions on one object or view that do not need to stay in sight: rename, duplicate, share, delete.

- A value a form submits is a [Select](/docs/form-components/select).
- Navigation that stays in view in a sidebar or header is a [NavLink](/docs/basic-components/navlink). A phone header that folds its links into a menu button is the exception, covered in [the current page in a navigation menu](#the-current-page-in-a-navigation-menu).
- Two or three actions used often are [Buttons](/docs/basic-components/button) in a [Row](/docs/layout-components/row): a menu hides them behind an extra click.
- A panel with fields, text or a preview is a [Popup](/docs/overlay-components/popup).

## Anatomy

A Menu pairs a trigger with a dropdown that holds labels, items and dividers.

```anatomy
menu
```

## Sizes

Set a size on `Menu` (e.g. `<Menu lg>`) and the dropdown popup, every `MenuItem`, `MenuLabel`, and nested `Divider` scale together automatically. No need to repeat the size on every child. A `MenuItem` is as tall as a `Button` of its size (24, 32, 36, 40 and 48px from `xs` to `xl`) with the same text size, a `MenuLabel` takes the same text size, the popup frame adjusts its inner padding, and dividers match. Individual children can still override with their own size prop. At every size the text of a `MenuItem` and a `MenuLabel` is centered by the height of its capital letters, in the `<span class="vane-text-run">` that [How Button centers its label](/docs/basic-components/button#how-button-centers-its-label) explains.

```tsx demo
<Row flexWrap>
  <Menu xs trigger={<Button xs>xs</Button>}>
    <MenuLabel>Actions</MenuLabel>
    <MenuItem>Edit</MenuItem>
    <Divider />
    <MenuItem danger>Delete</MenuItem>
  </Menu>
  <Menu sm trigger={<Button sm>sm</Button>}>
    <MenuLabel>Actions</MenuLabel>
    <MenuItem>Edit</MenuItem>
    <Divider />
    <MenuItem danger>Delete</MenuItem>
  </Menu>
  <Menu md trigger={<Button md>md</Button>}>
    <MenuLabel>Actions</MenuLabel>
    <MenuItem>Edit</MenuItem>
    <Divider />
    <MenuItem danger>Delete</MenuItem>
  </Menu>
  <Menu lg trigger={<Button lg>lg</Button>}>
    <MenuLabel>Actions</MenuLabel>
    <MenuItem>Edit</MenuItem>
    <Divider />
    <MenuItem danger>Delete</MenuItem>
  </Menu>
  <Menu xl trigger={<Button xl>xl</Button>}>
    <MenuLabel>Actions</MenuLabel>
    <MenuItem>Edit</MenuItem>
    <Divider />
    <MenuItem danger>Delete</MenuItem>
  </Menu>
</Row>
```

## Appearances, variants and shapes

The props you set on `Menu` reach the dropdown frame, so the popup takes the shape, variant and appearance rather than the trigger.

```tsx demo
<Row flexWrap>
  <Menu trigger={<Button>squircle, the default</Button>}>
    <MenuItem>Edit</MenuItem>
    <MenuItem>Duplicate</MenuItem>
  </Menu>
  <Menu sharp trigger={<Button>sharp</Button>}>
    <MenuItem>Edit</MenuItem>
    <MenuItem>Duplicate</MenuItem>
  </Menu>
  <Menu filled secondary trigger={<Button>filled secondary</Button>}>
    <MenuItem>Edit</MenuItem>
    <MenuItem>Duplicate</MenuItem>
  </Menu>
  <Menu border info trigger={<Button>info border</Button>}>
    <MenuItem>Edit</MenuItem>
    <MenuItem>Duplicate</MenuItem>
  </Menu>
</Row>
```

## Labels and dividers

Use `MenuLabel` for section headings and `Divider` for visual separators between groups. `Divider` automatically picks up the Menu's size via the menu-divider sub-theme.

```tsx demo
<Menu trigger={<Button>Account</Button>}>
  <MenuLabel>Account</MenuLabel>
  <MenuItem>Profile</MenuItem>
  <MenuItem>Settings</MenuItem>
  <Divider />
  <MenuLabel>Workspace</MenuLabel>
  <MenuItem>Members</MenuItem>
  <MenuItem>Billing</MenuItem>
  <Divider />
  <MenuItem>Sign out</MenuItem>
</Menu>
```

## Items with icons

Place SVG icons directly inside `MenuItem`. They are automatically flex-aligned and pointer-events-disabled so clicks pass through to the item.

```tsx demo
<Menu trigger={<Button>File</Button>}>
  <MenuItem><Pencil size={14} /> Edit</MenuItem>
  <MenuItem><Copy size={14} /> Duplicate</MenuItem>
  <Divider />
  <MenuItem danger><Trash size={14} /> Delete</MenuItem>
</Menu>
```

## Destructive item

Use the `danger` appearance prop on a `MenuItem` to flag a destructive action. Combine with a `Divider` to visually separate it from safe actions.

```tsx demo
<Menu trigger={<Button>Manage</Button>}>
  <MenuItem>Rename</MenuItem>
  <MenuItem>Archive</MenuItem>
  <Divider />
  <MenuItem danger>Delete permanently</MenuItem>
</Menu>
```

## Item appearances

Any appearance prop works on `MenuItem` for semantic coloring of individual actions.

```tsx demo
<Menu trigger={<Button>Review</Button>}>
  <MenuItem success>Approve</MenuItem>
  <MenuItem warning>Request changes</MenuItem>
  <MenuItem danger>Reject</MenuItem>
</Menu>
```

## States

### Disabled items

Set `disabled` on a `MenuItem` to prevent interaction. Disabled items are skipped during keyboard navigation and announced via `aria-disabled`.

```tsx demo
<Menu trigger={<Button>Edit</Button>}>
  <MenuItem>Undo</MenuItem>
  <MenuItem disabled>Redo</MenuItem>
  <Divider />
  <MenuItem>Cut</MenuItem>
  <MenuItem>Copy</MenuItem>
  <MenuItem disabled>Paste</MenuItem>
</Menu>
```

## Items as links

Pass `href` to render a `MenuItem` as an anchor tag. For client-side navigation in a Next.js app, also pass `as={Link}`.

```tsx demo
<Menu trigger={<Button>Navigate</Button>}>
  <MenuItem href="/settings">Settings</MenuItem>
  <MenuItem href="/profile">Profile</MenuItem>
  <Divider />
  <MenuItem href="https://github.com" target="_blank">GitHub</MenuItem>
</Menu>
```

## The current page in a navigation menu

A navigation menu, such as the links a phone header folds into a menu button, marks the page it is on with `aria-current="page"` on its `MenuItem`. The item takes the tint and the semibold weight of an active `NavLink`, and assistive technology announces it as the current page. The look needs `@vaneui/ui` 1.13.0 or later.

```tsx demo
<Menu trigger={<Button>Menu</Button>}>
  <MenuItem href="#pricing">Pricing</MenuItem>
  <MenuItem href="#changelog" aria-current="page">Changelog</MenuItem>
</Menu>
```

## Selected items

A `MenuItem` with `aria-selected="true"` takes the hover fill, the same rule NavLink follows, so an item stays highlighted while the pointer and focus are elsewhere. The rule needs `@vaneui/ui` 1.4.5 or later.

MenuItem renders `role="menuitem"` by default, and ARIA defines no selected state for a menu item, so assistive technology may ignore `aria-selected` there. Treat the fill as a visual highlight only. For a list of options with one selected, such as search results under a search box, use NavLink with `role="option"` inside a `role="listbox"` container, where `aria-selected` is announced.

## Checkable items

A `MenuItem` keeps a `role` you pass, so `role="menuitemcheckbox"` or `role="menuitemradio"` with `aria-checked` makes a checkable item, and assistive technology announces the checked state. Keep your own state, show the mark yourself, and set `closeMenuOnClick={false}` to keep the menu open while the user toggles. This needs `@vaneui/ui` 1.5.0 or later.

```tsx demo
const [grid, setGrid] = useState(true);
const [density, setDensity] = useState('comfortable');
const mark = (on: boolean) => <Check size={14} style={{ visibility: on ? 'visible' : 'hidden' }} />;

return (
  <Menu trigger={<Button>View</Button>}>
    <MenuItem role="menuitemcheckbox" aria-checked={grid} closeMenuOnClick={false} onClick={() => setGrid(!grid)}>
      {mark(grid)} Show grid
    </MenuItem>
    <Divider />
    <MenuItem role="menuitemradio" aria-checked={density === 'comfortable'} closeMenuOnClick={false} onClick={() => setDensity('comfortable')}>
      {mark(density === 'comfortable')} Comfortable
    </MenuItem>
    <MenuItem role="menuitemradio" aria-checked={density === 'compact'} closeMenuOnClick={false} onClick={() => setDensity('compact')}>
      {mark(density === 'compact')} Compact
    </MenuItem>
  </Menu>
);
```

## Controlled state

Pass `open` and `onOpenChange` to drive the menu from outside state. Useful when you need to open the menu programmatically or react to its state.

```tsx demo
const [open, setOpen] = useState(false);

return (
  <Menu
    open={open}
    onOpenChange={setOpen}
    trigger={<Button>Menu ({open ? "open" : "closed"})</Button>}
  >
    <MenuItem onClick={() => console.log("Edit")}>Edit</MenuItem>
    <MenuItem closeMenuOnClick={false}>Stay open on click</MenuItem>
    <MenuItem>Close on click (default)</MenuItem>
  </Menu>
);
```

## Tooltip on the trigger

To label an icon-only trigger, wrap it in a [Tooltip](/docs/overlay-components/tooltip) and pass the Tooltip as the `trigger`. The menu's ref, click handler and `aria-haspopup` and `aria-expanded` attributes go to the button inside, so the menu opens on click and anchors to it, while the tooltip shows on hover and focus. This needs `@vaneui/ui` 1.5.0 or later. A Tooltip wrapped around the whole `Menu` works the same way: it moves onto the trigger (1.13.2 or later; before, it landed on the dropdown and never showed).

```tsx demo
<Menu trigger={
  <Tooltip content="Options">
    <IconButton aria-label="Options"><Settings /></IconButton>
  </Tooltip>
}>
  <MenuItem>Edit</MenuItem>
  <MenuItem>Duplicate</MenuItem>
  <Divider />
  <MenuItem danger>Delete</MenuItem>
</Menu>
```

## Menus with more items than fit on screen

A menu that is taller than the space on screen scrolls inside its popup. Add `clampHeight` to cap the scrolling area at a maximum height that follows the menu's size. Scrolling needs `@vaneui/ui` 1.6.0 or later: before that, the last items ran off the screen.

From 1.8.6 a menu taller than the room on both sides of its trigger takes the roomier side and scrolls inside itself, placed by the browser, the same as any [Popup](/docs/overlay-components/popup#popups-taller-than-the-room). The `--popup-scroll-max-height` variable earlier releases wrote is gone. Browsers without anchor positioning (before Safari 26 and Firefox 147) get a small script that places the menu on open, on scroll and resize, and when it changes size. Menu dropdowns fade their scrolling edges by default (`scrollFade`, 1.8.6 or later, in browsers with scroll-driven animations).

From `@vaneui/ui` 1.13.0 a Menu keeps the width of its longest item, up to half the screen, and opens past the other edge of its trigger, or above it, when the room on its own side is narrower or shorter. That needs `calc-size()` (Chrome 129); in other browsers the menu keeps at least the size's minimum width (`--popup-min-w`, 8rem at `md`) and opens past the other edge of its trigger when its own side is narrower.

```tsx demo
<Menu clampHeight trigger={<Button>City</Button>}>
  {['Honolulu', 'Anchorage', 'Los Angeles', 'Denver', 'Chicago', 'New York', 'Halifax', 'London', 'Berlin', 'Athens', 'Dubai', 'Karachi', 'Dhaka', 'Bangkok', 'Shanghai', 'Tokyo', 'Sydney', 'Auckland'].map((city) => (
    <MenuItem key={city}>{city}</MenuItem>
  ))}
</Menu>
```

## Top layer

From `@vaneui/ui` 1.8.6, an open Menu dropdown sits in the browser's top layer, as a manual popover, so a sticky header or a widget with a higher `z-index` no longer covers it. A menu opened from a dialog sits above the dialog. Browsers without the popover API (before Chrome 114, Firefox 125 and Safari 17) stack by `z-index`. See [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking).

## Advanced props

Menu supports additional configuration for fine-tuning behavior:

| Prop | Default | Description |
|------|---------|-------------|
| `open` |   | Controlled open state |
| `defaultOpen` | `false` | Initial open state (uncontrolled) |
| `onOpenChange` |   | Called when open state changes |
| `onClose` |   | Called when the menu closes |
| `closeOnItemClick` | `true` | Close menu when any item is clicked |
| `loop` | `true` | Loop keyboard navigation from last to first |
| `disabled` | `false` | Prevent menu from opening |
| `transitionDuration` | `150` | Animation duration in ms |

`MenuItem` also accepts:

| Prop | Default | Description |
|------|---------|-------------|
| `closeMenuOnClick` | inherits | Override the menu-level `closeOnItemClick` for this item |
| `href` |   | Render as anchor tag |
| `disabled` | `false` | Prevent interaction |
| `focusVisible` | `true` | Render a keyboard focus-visible outline |
| `noFocusVisible` |   | Disable the keyboard focus-visible outline |

## Menu do and don't

**Do:** start each item with a verb in sentence case, and put a destructive item last after a `Divider`, because readers scan the first word and a separated item is harder to hit by mistake.

```tsx demo
<Menu trigger={<Button>Manage file</Button>}>
  <MenuItem>Rename file</MenuItem>
  <MenuItem>Move to folder</MenuItem>
  <Divider />
  <MenuItem danger>Delete file</MenuItem>
</Menu>
```

**Don't:** mix Title Case nouns and lead with the destructive item, because the label no longer says what happens and the first item is the one a stray `Enter` picks.

```tsx
<Menu trigger={<Button>Options</Button>}>
  <MenuItem danger>Delete File</MenuItem>
  <MenuItem>File Name</MenuItem>
  <MenuItem>Folder</MenuItem>
</Menu>
```

**Do:** let an item that deletes data or needs more input open a [Modal](/docs/overlay-components/modal) that names the action, because the menu closes as soon as the item runs. **Don't:** delete permanently from the item itself, since one stray click does it.

**Do:** give an icon-only trigger an `aria-label` that names what the menu is for ("Actions for invoice 1042"), because the trigger is all a screen reader hears before it opens. **Don't:** leave a bare icon with no name.

## Menu keyboard and screen reader support

The dropdown is a Popup with `role="menu"` and `aria-orientation="vertical"`, named after its trigger. Each `MenuItem` is a `<button>` (an `<a>` with `href`) with `role="menuitem"`, and `MenuLabel` has `role="presentation"`. Only one item is a tab stop at a time.

| Key | Action |
|-----|--------|
| `Enter`, `Space` on the trigger | Opens the menu on its first item |
| `ArrowDown`, `ArrowUp` on the trigger | Opens the menu on its first or last item |
| `ArrowDown`, `ArrowUp` | Next or previous item, looping (`loop`) |
| `Home`, `End` | First or last item |
| A letter | Next item whose label starts with the letters typed |
| `Enter`, `Space` on an item | Runs it and closes the menu, unless `closeMenuOnClick={false}` |
| `ArrowRight`, `ArrowLeft` | Opens a submenu from its item, or closes it back to that item |
| `Escape` | Closes the topmost level and returns focus to its trigger |
| `Tab` | Closes the menu |

- **Focus.** Opening the menu focuses an item, and hovering an item focuses it. When the menu closes while focus was inside it or lost, focus goes back to the trigger.
- **What VaneUI adds.** `aria-haspopup="menu"`, `aria-expanded` and `aria-controls` on a button trigger, and `aria-disabled` on a disabled item, which the arrow keys and typeahead skip.
- **What you add.** A name for an icon-only trigger, `aria-current="page"` on the current item of a navigation menu, and `role="menuitemcheckbox"` or `role="menuitemradio"` with `aria-checked` for a checkable item.

[Accessibility](/docs/foundations/accessibility) covers focus and triggers across the library.

## Frequently asked questions

### How do I add a submenu?

Nest a `Menu` inside a Menu and give it a `MenuItem` as its `trigger`, as in `<Menu trigger={<MenuItem>Share</MenuItem>}>`. The submenu opens on hover, on click and with `ArrowRight`, and `ArrowLeft` or `Escape` closes only that level. It opens on the inline end of its item (the right) and flips when there is no room. On a right-to-left page, from `@vaneui/ui` 1.14.0, it opens on the left, `ArrowLeft` opens it and `ArrowRight` closes it. A `place*` prop on the submenu still wins. Picking an item in it closes every level.

### Why doesn't my own trigger component open the Menu?

Menu clones the `trigger` element and passes it a `ref`, `onClick`, `onKeyDown`, `aria-haspopup`, `aria-expanded` and `aria-controls`. A component that does not hand the ref to its DOM element and spread the other props onto it drops them, so the click never reaches the Menu and the popup has nothing to anchor to. Forward the ref and spread the rest of the props onto the button.

### Why do my Menu theme defaults have no effect?

Menu has a theme node for each part: `menu.popup` for the dropdown, `menu.item` for `MenuItem`, `menu.label` for `MenuLabel` and `menu.divider` for a `Divider` inside it. A flat `menu: { md: true }` matches no node and does nothing, and a development build warns about it. Use the nested form, for example `themeDefaults={{ menu: { item: { md: true } } }}`.
