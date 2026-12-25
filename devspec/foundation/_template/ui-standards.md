# UI Standards

How this project's screens look and behave, so new screens match the ones users already know. Keep this record only for a project with a UI layer. Record a value because the source shows it or the developer decided it, never because it is common elsewhere.

Give each entry a stable `UI-###` ID that is never renumbered or reused. Mark it **Observed** with its source path, or **Developer-defined** with the directive and its date. Link an accessibility target to its rule in `rules.md` instead of restating the rule here.

## Design Values

Name the value the way the source does, such as a theme key, a style variable, or a resource, so code refers to the name and not to the raw value.

| UI ID | Kind | Name in source | Use it for | Avoid | Origin and evidence |
|---|---|---|---|---|---|

Kind is color, type, spacing, size, shape, elevation, icon, or motion.

## Shared Components

| UI ID | Component | Source | Use it when | Use something else when | Origin and evidence |
|---|---|---|---|---|---|

## Screen States

What a user sees in each state a screen or component can reach.

| UI ID | State | Applies to | Expected presentation and behavior | Origin and evidence |
|---|---|---|---|---|

Consider loading, empty, error, partial data, disabled, focus, success, and no permission. Record only the states the project handles in one agreed way.

## Layout and Input

| UI ID | Topic | Expected behavior | Origin and evidence |
|---|---|---|---|

Topics include supported screen sizes, how content reflows, keyboard and touch use, text length and translation, and reading direction.

## Accessibility Targets

| UI ID | Target | Rule ID in `rules.md` | How it is checked | Origin and evidence |
|---|---|---|---|---|
