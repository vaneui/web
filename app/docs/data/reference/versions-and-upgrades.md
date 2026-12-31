The version number of `@vaneui/ui` tells you how careful to be with an update. This page says what each part of the number means, what happens to names that change and how to update.

## What patch, minor and major mean

A version has three numbers, such as `1.19.0`.

| Release | Which number changes | What it holds | What to do |
|---------|----------------------|---------------|------------|
| Patch | The third: `1.19.0` to `1.19.1` | Fixes | Check its notes for an **Upgrading** list, then update |
| Minor | The second: `1.19.0` to `1.20.0` | New props and components | Read its notes, then look over your screens |
| Major | The first: `1.x` to `2.0.0` | A change to an existing prop name, default or rendered element | Read the upgrade notes before you update |

A minor release can also change how components look, such as a color or a corner radius. The **Changed** list in its notes says what, and an **Upgrading** list says what you may need to do.

## Update to a new release

1. Read the [Changelog](/docs/reference/changelog) from your version up to the new one.
2. Install the new version, such as `npm install @vaneui/ui@latest`.
3. Run your type check and tests.
4. Open your main screens in light and dark, at desktop and phone width.

To stay on fixes only, set the version range in `package.json` with a tilde, such as `~1.20.0`. The caret that `npm install` writes by default also takes new minor releases.

## How long an old name keeps working

When a prop is renamed, the old name keeps working until the next major release. During that time:

- It gives the same result as the new name, on a component and in a `ThemeProvider`.
- TypeScript and your editor mark it as `@deprecated`.
- If you pass both names, the new one wins.

So you can rename at your own pace. Update to the newest release first, because an older one may not know the new names. Then write the new names in new code, and change old ones before the next major release.

## Old prop names and their new names

Older code may use the old names below. `desktopHide` is now `laptopHide` because it hides below 1280px: on a laptop and smaller screens, not on a desktop. The other `desktop*` props are renamed the same way.

| Old name | New name | Where |
|----------|----------|-------|
| `tag` | `as` | Every component that takes an element |
| `startSection` | `prefix` | `Input`, `Field`, `Select` |
| `endSection` | `suffix` | `Input`, `Field` |
| `popup` | `content` | `PopupTrigger` |
| `desktopHide` | `laptopHide` | Every component that took `desktopHide` |
| `desktopShow` | `laptopShow` | Every component that took `desktopShow` |
| `desktopStack` | `laptopStack` | Every component that took `desktopStack` |
| `desktopWFull` | `laptopWFull` | Every component that took `desktopWFull` |
| `flexNoWrap` | `flexNowrap` | Every component that took `flexNoWrap` |
| `radiogroup`, `type="radiogroup"` | `radioGroup`, `type="radioGroup"` | `Field` |

For tools such as a lint rule or a script, `@vaneui/ui` exports `DeprecatedKeys`, which maps each old on/off prop to its new name.

In code, the change is only the name:

```tsx
<Row laptopStack>
  <Card as="article">Plan</Card>
  <Card as="article">Usage</Card>
</Row>
```

## Where the release notes are

The [Changelog](/docs/reference/changelog) lists every release, newest first, with what was added, changed and fixed. Each minor version has its own page, and you can link to a single release.

What is planned is on the [Roadmap](/docs/reference/roadmap). A planned component arrives in a minor release. To report something that broke in an update, see [Contributing and support](/docs/reference/roadmap#contributing-and-support).
