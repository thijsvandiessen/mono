# @mono/components

Shared React components for the sites in this repo. The package is white label: it ships no colours, fonts or sizes of a client. Every app supplies those as a theme.

## Theming

Component styles only read CSS custom properties. Each app defines them on `:root` in its own theme file, imported from its root layout, along with any `@font-face` rules its fonts need:

- `apps/lundi-bleu/src/app/theme.css`
- `apps/example/src/app/theme.css`
- `apps/vandiessen/src/app/globals.css`

A token that is not defined is empty in the browser, so the styles that read it silently fall back to inherited or transparent values. An app must define every token read by the components it renders.

| Token                              | Used for                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------ |
| `--color-background`               | Page background, and text on primary surfaces (buttons, header, footer)  |
| `--color-primary`                  | Main brand colour: primary buttons, header and footer backgrounds, links |
| `--color-primary-dark`             | Body text, text on light buttons                                         |
| `--color-primary-light`            | Link hover, secondary button background                                  |
| `--color-secondary`                | Accent: tertiary buttons, rules, gradients                               |
| `--color-secondary-light`          | Headings on primary surfaces, button hover                               |
| `--color-light`                    | Subtle backgrounds (submenus, document blocks)                           |
| `--color-grey`                     | Muted text (button suffix on hover)                                      |
| `--typography-sans`                | Body text font stack                                                     |
| `--typography-serif`               | Navigation and display font stack                                        |
| `--max-content-width`              | Width of the main content column                                         |
| `--layout-max-content-width`       | Width of document blocks                                                 |
| `--layout-default-mobile-spacing`  | Vertical spacing between sections on small screens                       |
| `--layout-default-desktop-spacing` | Vertical spacing between sections on wide screens                        |

Text colours must keep WCAG AA contrast (4.5:1, or 3:1 for large text) against the surfaces they are paired with in this table. The axe scans in `e2e/` check the rendered sites.

## Styles

Components own their styles in colocated CSS modules. Nothing in this package styles an element globally. Shared Sass in `src/styles/` (such as the `visually-hidden` mixin) emits no CSS until a module includes it.
