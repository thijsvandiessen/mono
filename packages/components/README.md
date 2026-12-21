# @mono/components

Shared React components for the sites in this repo. The package is white label: it ships no colours, fonts or sizes of a client. Every app supplies those as a theme.

## Theming

Component styles only read CSS custom properties. Each app sets their values in the `theme` of its root `site.config.ts` (see `SiteThemeInput` in `@mono/site-config`); `Body` renders them with `themeToCss`, together with the `@font-face` rules of the theme's fonts.

| Token                              | Theme key                 | Used for                                                                                                           |
| ---------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `--color-background`               | `colors.background`       | Page background, and text on primary surfaces (buttons, header, footer)                                            |
| `--color-primary`                  | `colors.primary`          | Main brand colour: primary buttons, header and footer backgrounds, links                                           |
| `--color-primary-dark`             | `colors.primaryDark`      | Body text, text on light buttons                                                                                   |
| `--color-primary-light`            | `colors.primaryLight`     | Secondary button and image placeholder backgrounds (never text: hovered links use `primaryDark` with an underline) |
| `--color-secondary`                | `colors.secondary`        | Accent: tertiary buttons, rules, gradients                                                                         |
| `--color-secondary-light`          | `colors.secondaryLight`   | Headings on primary surfaces, button hover                                                                         |
| `--color-light`                    | `colors.light`            | Subtle backgrounds (submenus, document blocks)                                                                     |
| `--color-grey`                     | `colors.grey`             | Muted text (button suffix on hover)                                                                                |
| `--typography-sans`                | `fonts.sans`              | Body text font stack                                                                                               |
| `--typography-serif`               | `fonts.serif`             | Navigation and display font stack                                                                                  |
| `--max-content-width`              | `layout.contentWidth`     | Width of the main content column                                                                                   |
| `--layout-max-content-width`       | `layout.wideContentWidth` | Width of document blocks                                                                                           |
| `--layout-default-mobile-spacing`  | `layout.spacingMobile`    | Vertical spacing between sections on small screens                                                                 |
| `--layout-default-desktop-spacing` | `layout.spacingDesktop`   | Vertical spacing between sections on wide screens                                                                  |
| `--text-size`                      | `text.size`               | Body text size                                                                                                     |
| `--text-line-height`               | `text.lineHeight`         | Body text line height                                                                                              |
| `--surface-radius`                 | `surface.radius`          | Corners of cards, images and videos (default `8px`)                                                                |
| `--surface-radius-large`           | `surface.radiusLarge`     | Corners of document blocks (default `16px`)                                                                        |
| `--surface-shadow`                 | `surface.shadow`          | Shadow under raised cards on the concert page                                                                      |
| `--motion-duration`                | `motion.duration`         | Duration of short transitions such as hover colours (default `0.2s`)                                               |

Every token is registered with `@property`, with the site's value as its initial value, and is also set on `:root` for browsers without `@property`. Any scope can override a token, for example a section with `--color-background: …`. Colours, the radii and the duration are typed (`<color>`, `<length>`, `<time>`): an override of the wrong type falls back to the site's value instead of breaking every rule that reads it. An `@property` initial value can't depend on the element or on other properties, so a radius in `rem` or `em` is registered untyped, and a token whose value uses `var()` is only set on `:root`.

Text colours must keep WCAG AA contrast (4.5:1) on the surfaces the components put them on. `contrastPairs` in `@mono/site-config` lists every such pair, and `defineSiteConfig` rejects a theme that misses one, unless the site names it in `theme.acceptedContrastIssues` as a deliberate exception. Keep `contrastPairs` in step when a component pairs tokens differently. The axe scans in `e2e/` check the rendered sites as well.

## Styles

Components own their styles in colocated CSS modules. Nothing in this package styles an element globally. Shared Sass in `src/styles/` (such as the `visually-hidden` mixin) emits no CSS until a module includes it.
