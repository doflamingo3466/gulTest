---
name: "Gul Muhammad Burgundy & Amber"
description: "Swiss modernist design system for Gul Muhammad formal and leather footwear, featuring Midnight Burgundy, Powder White, and Amber Yellow."
---

## Overview

The Gul Muhammad design system merges Swiss modernist grid discipline with bespoke shoemaking heritage. Built on a Powder White canvas (`#FAF7F5`) anchored by deep Midnight Burgundy (`#2A0813` / `#451223`) and punctuated by Amber Yellow (`#F59E0B` / `#92400E`) for brand identity, the interface pairs exposed hairline gridlines with zero-radius photographic frames.

## Colors

The palette pairs a Powder White canvas (`#FAF7F5` / `#FFFFFF`) with deep Midnight Burgundy (`#2A0813` / `#451223`) for primary authority and Amber Yellow (`#F59E0B` / `#92400E`) for brand identity, coupon ribbons, and active highlights.

- **Primary (Midnight Burgundy):** Anchors primary calls to action, active navigation states, dark heritage bands, and the footer.
- **Secondary & Accent (Amber Yellow):** Carries the Gul Muhammad brand identity across coupon ribbons, editorial markers, and active highlights.
- **Surfaces (Powder White):** Clean warm-white surfaces step outward with crisp hairline borders.

```yaml
colors:
  accent: "#F59E0B"
  light:
    primary: "#2A0813"
    on-primary: "#FFFFFF"
    primary-container: "#451223"
    on-primary-container: "#F3C6D3"
    secondary: "#92400E"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDE68A"
    on-secondary-container: "#451A03"
    tertiary: "#231000"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#402200"
    on-tertiary-container: "#B6875A"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF7F5"
    on-background: "#1E1115"
    surface: "#FAF7F5"
    surface-dim: "#E3DAD6"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4EEEC"
    surface-container: "#EDE4E0"
    surface-container-high: "#E6DCD7"
    surface-container-highest: "#DFD3CD"
    on-surface: "#1E1115"
    surface-variant: "#EDE4E0"
    on-surface-variant: "#5C434B"
    outline: "#856B73"
    outline-variant: "#DFD5D0"
    inverse-surface: "#2A0813"
    inverse-on-surface: "#FAF7F5"
    inverse-primary: "#F3C6D3"
  dark:
    primary: "#B2C7F1"
    on-primary: "#1B3053"
    primary-container: "#13294B"
    on-primary-container: "#7D91B9"
    secondary: "#FFAFD3"
    on-secondary: "#620040"
    secondary-container: "#85145A"
    on-secondary-container: "#FF93C8"
    tertiary: "#F1BC8B"
    on-tertiary: "#492904"
    tertiary-container: "#402200"
    on-tertiary-container: "#B6875A"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131410"
    on-background: "#E5E2DC"
    surface: "#131410"
    surface-dim: "#131410"
    surface-bright: "#3A3935"
    surface-container-lowest: "#0E0E0B"
    surface-container-low: "#1C1C18"
    surface-container: "#20201C"
    surface-container-high: "#2A2A26"
    surface-container-highest: "#353531"
    on-surface: "#E5E2DC"
    surface-variant: "#44474E"
    on-surface-variant: "#C4C6CF"
    outline: "#8E9099"
    outline-variant: "#44474E"
    inverse-surface: "#E5E2DC"
    inverse-on-surface: "#31302D"
    inverse-primary: "#4B5F84"
```

## Typography

A clean Swiss modernist hierarchy pairs **Wix Madefor Display** for crisp geometric display headlines with **Instrument Sans** for neo-grotesque body copy and navigation, and **Red Hat Mono** for shoe SKUs, UK/EU sizing specs, and tabular prices. Every display and headline level above `32px` defines a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1.0px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.6px
  display-md-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.4px
  headline-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.4px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.6px
  label-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

Desktop layouts (`1280px`) use a fixed-max-width `1280px` editorial grid with `32px` page margins and `24px` column gutters across 12 columns. Mobile layouts (`390px`) collapse to a single-column or 2-column product grid with `16px` page margins and `12px` gutters. A strict `4px`/`8px` base rhythm governs internal component padding separately from generous `64px`–`96px` vertical section spacing.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`surface` → `surface-container-low` → `surface-container`) and crisp `1px` hairline `outline-variant` borders rather than heavy drop shadows. Sticky headers remain flat with a `1px` bottom border and solid ivory background (no backdrop blur). Modals and slide-over bags use subtle, low-opacity ambient shadows only when floating above page content.

## Shapes

Photographic product cards, editorial banners, and primary/secondary rectangular buttons use sharp `0px` (`none`) corners to reinforce a tailored, bespoke lookbook aesthetic. Interactive filter pills and shoe-size selector chips use `9999px` (`full`) pill corners to clearly distinguish clickable selection controls from structural frames.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 0px
  md: 4px
  lg: 8px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp, restrained, and tactile. Hover states on buttons, product cards, and navigation links transition color and subtle image scale (`1.03`) within `150ms`–`250ms` with zero bounce. Nothing loops or animates decoratively, and all transitions respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Quietly authoritative, craft-focused, and heritage-proud—never flashy or generic. Emphasize full-grain calfskin, Goodyear welting, cork footbeds, and hand-burnished patinas.
- **Capitalisation:** Title Case for primary display headlines and product names (e.g., *The Lahore Wholecut Oxford*); Sentence case for descriptions and editorial stories; Uppercase tracked labels for eyebrows and utility links.
- **Button and action labels:** Clear verb-first or destination-specific labels (*Explore Men's Formal*, *Add to Bag*, *View Craftsmanship*).
- **Numbers & Sizing:** Always include currency (`$285.00` or `$195`) and explicit UK/EU/US sizing in `tabular-nums` monospace.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
