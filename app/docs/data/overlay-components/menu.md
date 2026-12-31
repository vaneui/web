---
componentKey: menu
propsTables: Menu=menu.popup, MenuItem=menu.item, MenuLabel=menu.label
importPath: 'import { Menu, MenuItem, MenuLabel, Divider } from "@vaneui/ui"'
since: 1.0.0
---

Menu holds actions that apply to one object or view, such as edit, duplicate or share. A button opens a dropdown of `MenuItem`s. To pick a value that a form submits, use [Select](/docs/form-components/select); for navigation that stays visible in a sidebar or header, use [NavLink](/docs/basic-components/navlink).

## Basic usage

Pass the button as the `trigger` prop; the children are the menu's contents. Use a `Button` or an `IconButton`, so a keyboard can open the menu. To open it from an `Avatar`, put the Avatar inside an `IconButton`. The menu works from the keyboard, as listed under [keyboard support](#menu-keyboard-and-screen-reader-support).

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

A Menu's items are `sm` by default, as tall as a Button. Set a size on `Menu` (`<Menu lg>`) to change the frame, the items, the labels and the dividers together. A size on one item wins for that item. `<Menu md>` is therefore not the same as `<Menu>`: its items are taller.

```tsx demo
<Row flexWrap>
  <Menu xs trigger={<Button xs>xs</Button>}>
    <MenuLabel>Actions</MenuLabel>
    <MenuItem>Edit</MenuItem>
    <Divider />
    <MenuItem danger>Delete</MenuItem>
  </Menu>
  <Menu sm trigger={<Button>sm</Button>}>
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

Shape, variant and appearance props on `Menu` style the dropdown, not the button.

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
  <Menu info trigger={<Button>info</Button>}>
    <MenuItem>Edit</MenuItem>
    <MenuItem>Duplicate</MenuItem>
  </Menu>
</Row>
```

## Labels and dividers

Use `MenuLabel` as a heading for a group and `Divider` to separate groups.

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

Put an icon before the text of a `MenuItem`. An icon takes the size of the item.

```tsx demo
<Menu trigger={<Button>File</Button>}>
  <MenuItem><Pencil /> Edit</MenuItem>
  <MenuItem><Copy /> Duplicate</MenuItem>
  <Divider />
  <MenuItem danger><Trash /> Delete</MenuItem>
</Menu>
```

## Destructive item

Mark a destructive action with `danger`, and separate it from safe actions with a `Divider`.

```tsx demo
<Menu trigger={<Button>Manage</Button>}>
  <MenuItem>Rename</MenuItem>
  <MenuItem>Archive</MenuItem>
  <Divider />
  <MenuItem danger>Delete permanently</MenuItem>
</Menu>
```

## Item appearances

An appearance prop on a `MenuItem` colors that one action.

```tsx demo
<Menu trigger={<Button>Review</Button>}>
  <MenuItem success>Approve</MenuItem>
  <MenuItem warning>Request changes</MenuItem>
  <MenuItem danger>Reject</MenuItem>
</Menu>
```

## States

### Disabled items

A `disabled` item cannot be chosen. The arrow keys skip it, and a screen reader reports it as disabled.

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

Pass `href` to make a `MenuItem` a link. For client-side navigation in a Next.js app, also pass `as={Link}`. In a Server Component, pass the link from a small client file, as [client-side links with next/link](/docs/getting-started/nextjs#client-side-links-with-next-link) shows.

```tsx demo
<Menu trigger={<Button>Navigate</Button>}>
  <MenuItem href="/settings">Settings</MenuItem>
  <MenuItem href="/profile">Profile</MenuItem>
  <Divider />
  <MenuItem href="https://github.com" target="_blank">GitHub</MenuItem>
</Menu>
```

## The current page in a navigation menu

A navigation menu, such as the links a phone header folds into a menu button, marks the current page with `aria-current="page"`. The item is highlighted like an active `NavLink`, and a screen reader announces it as the current page.

```tsx demo
<Menu trigger={<Button>Menu</Button>}>
  <MenuItem href="#pricing">Pricing</MenuItem>
  <MenuItem href="#changelog" aria-current="page">Changelog</MenuItem>
</Menu>
```

## Selected items

A `MenuItem` with `aria-selected="true"` stays highlighted while the pointer and focus are elsewhere. Treat this as a visual highlight only: screen readers may ignore `aria-selected` on a menu item. For a list of options with one selected, such as search results, use [NavLink](/docs/basic-components/navlink#selected-options-in-a-listbox) with `role="option"` inside a `role="listbox"` container, where screen readers announce the selection.

## Checkable items

Give a `MenuItem` `role="menuitemcheckbox"` or `role="menuitemradio"` with `aria-checked`, and a screen reader announces whether it is checked. Keep the state yourself, show the mark yourself, and set `closeMenuOnClick={false}` so the menu stays open.

```tsx demo
const [grid, setGrid] = useState(true);
const [density, setDensity] = useState('comfortable');
const mark = (on: boolean) => <Check style={{ visibility: on ? 'visible' : 'hidden' }} />;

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

Pass `open` and `onOpenChange` to open or close the menu from your code, or to react when it changes.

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

To show the name of an icon-only button, wrap it in a [Tooltip](/docs/overlay-components/tooltip) and pass the Tooltip as the `trigger`. Keep the `aria-label` on the button. A click opens the menu, and hover or focus shows the tooltip.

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

A menu taller than the room on both sides of its button opens on the side with more room and scrolls inside itself. Its edges fade where more items are scrolled away. Add `clampHeight` to give a long menu a lower maximum height, which grows with the menu's size.

A menu is as wide as its longest item. When there is no room below or beside its button, it opens on the other side. [Browser support](/docs/reference/browser-support) lists what older browsers do differently.

```tsx demo
<Menu clampHeight trigger={<Button>City</Button>}>
  {['Honolulu', 'Anchorage', 'Los Angeles', 'Denver', 'Chicago', 'New York', 'Halifax', 'London', 'Berlin', 'Athens', 'Dubai', 'Karachi', 'Dhaka', 'Bangkok', 'Shanghai', 'Tokyo', 'Sydney', 'Auckland'].map((city) => (
    <MenuItem key={city}>{city}</MenuItem>
  ))}
</Menu>
```

## Top layer

An open menu sits above everything on the page, so a sticky header does not cover it. A menu opened from a dialog sits above the dialog. See [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking).

## Other props

`Menu` takes these besides the on/off props:

| Prop | Default | Description |
|------|---------|-------------|
| `trigger` |   | The button that opens the menu. Required |
| `open` |   | Whether the menu is open |
| `defaultOpen` | `false` | Open at first, when you do not pass `open` |
| `onOpenChange` |   | Called with the new open state |
| `onClose` |   | Called when the menu closes |
| `closeOnItemClick` | `true` | Close the menu when an item is clicked |
| `loop` | `true` | Arrow keys go from the last item back to the first |
| `disabled` | `false` | Keep the menu from opening |
| `transitionDuration` | `150` | Animation length in ms |

`MenuItem` also takes:

| Prop | Default | Description |
|------|---------|-------------|
| `closeMenuOnClick` | the menu's `closeOnItemClick` | Whether this item closes the menu |
| `href` |   | Make the item a link |
| `disabled` | `false` | Keep the item from being chosen |
| `focusVisible` | `true` | Show an outline on keyboard focus |
| `noFocusVisible` |   | Leave the browser's own focus ring instead |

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

The dropdown has `role="menu"` and takes its name from its button. Each `MenuItem` is a `<button>` (an `<a>` with `href`) with `role="menuitem"`, and `MenuLabel` has `role="presentation"`. Only one item is a tab stop at a time.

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

- **Focus.** Opening the menu focuses an item, and so does hovering one. When the menu closes, focus returns to the button, unless it has already moved to another control.
- **Closing levels.** `Tab` and `Shift+Tab` move on to the control after or before the button, from a submenu too. `Escape` closes a submenu before its parent menu, and a menu inside a `Modal` before the dialog. Moving the pointer to another item closes an open submenu.
- **What VaneUI adds.** `aria-haspopup="menu"`, `aria-expanded` and `aria-controls` on a button trigger, and `aria-disabled` on a disabled item. ARIA does not allow the first two on a `Badge`, `Avatar`, `Card` or text field. A trigger of that kind gets only `aria-controls`, and a development warning names it. An `aria-label` you set on the menu replaces the name from the button.
- **What you add.** A name for an icon-only trigger, `aria-current="page"` on the current item of a navigation menu, and `role="menuitemcheckbox"` or `role="menuitemradio"` with `aria-checked` for a checkable item.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### How do I add a submenu?

Put a `Menu` inside a Menu and give it a `MenuItem` as its `trigger`, as in `<Menu trigger={<MenuItem>Share</MenuItem>}>`. The submenu opens on hover, on click and with `ArrowRight`; `ArrowLeft` or `Escape` closes only that level. It opens to the right of its item, or on the other side when there is no room. On a right-to-left page the sides and arrow keys are mirrored. A `place*` prop on the submenu still wins.

### Why doesn't my own trigger component open the Menu?

Menu passes its `trigger` a `ref`, `onClick`, `onKeyDown`, `aria-haspopup`, `aria-expanded` and `aria-controls`. A component that drops them never receives the click, and the dropdown has nothing to sit beside. Forward the ref and spread the rest of the props onto the button.

### Why do my Menu theme defaults have no effect?

Menu has a theme node for each part: `menu.popup` for the dropdown, `menu.item` for `MenuItem`, `menu.label` for `MenuLabel` and `menu.divider` for a `Divider` inside it. A flat `menu: { md: true }` matches no node and does nothing, and a development build warns about it. Use the nested form, for example `themeDefaults={{ menu: { item: { md: true } } }}`.
