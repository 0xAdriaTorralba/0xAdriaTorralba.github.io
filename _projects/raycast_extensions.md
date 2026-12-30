---
layout: page
title: Raycast extensions
description: "A collection of Raycast extensions for my own macOS workflow, two of them published in the Raycast Store (Bike Sharing and Hyperduck History), plus merged contributions to other Store extensions: Toggle Menu Bar, Fan Control and eleven widgets."
project_date: "2025 – 2026 — Barcelona, Spain"
importance: 5
sort_date: 2026-12
category: project
tags: [raycast, macos, typescript, tooling]
---

A growing collection of [Raycast](https://www.raycast.com/) extensions I build for my own daily macOS workflow. **Bike Sharing** and **Hyperduck History** are published in the Raycast Store; the others are in development.

## Extensions

- **BarShift** — switches the macOS "Automatically hide and show the menu bar" setting between two configurable modes, or picks any of the four modes from a searchable list. It writes the underlying preferences directly instead of driving System Settings, so it needs no Accessibility or Automation permission, and it shows the current mode in Raycast root search. Its native switching and mode picker are now part of the existing Toggle Menu Bar extension in the official Raycast extensions repository (see [upstream contributions](#upstream-contributions)).
- **Peak Peek** — popular-times ("rush hour") forecasts for saved places, powered by a third-party foot-traffic service: a live busyness overlay, a weekly heatmap and next-hour trend arrows.
- **Bike Sharing** (formerly Pedal for Raycast) — live bikes, e-bikes and free docks at bike-share stations in more than 700 cities, with widgets and a menu-bar count. [Published in the Raycast Store](https://www.raycast.com/0xAdriaTorralba/bike-sharing) on 20 Dec 2026. It has [its own project page](/projects/raycast_bicing/) and grew into the native [Pedal](/projects/bicing_ios/) app.
- **Hyperduck History** — search and reopen the links sent to this Mac with Hyperduck, with a _Recent Links_ widget. [Published in the Raycast Store](https://www.raycast.com/0xAdriaTorralba/hyperduck-history) on 10 Dec 2026 ([#33394](https://github.com/raycast/extensions/pull/33394); widget in [#35000](https://github.com/raycast/extensions/pull/35000)).
- **Timezone Converter** — converts times between timezones using natural language; supports city names, timezone abbreviations and UTC offsets.
- **Say No** — serves a creative excuse to say no.

## Upstream contributions

Merged pull requests to the official [Raycast extensions](https://github.com/raycast/extensions) repository, for extensions published in the Raycast Store by other authors:

- **Toggle Menu Bar** — [Enhance Toggle Menu Bar with native switching and mode selection](https://github.com/raycast/extensions/pull/31391), merged on 10 Nov 2026. It replaces the extension's System Events AppleScript with native controls, adds a **Set Menu Bar Mode** command, and shows the current mode as the command subtitle through a read-only background refresh. Following Raycast's review, it consolidates BarShift into the existing extension and keeps its original author, icon and preference identifiers.
- **Fan Control** — [Toggle Fan Speed command with current state and % of max](https://github.com/raycast/extensions/pull/33193), merged on 6 Nov 2026. A new no-view command switches all fans between macOS control and a full-speed or quiet profile in one keystroke. The command subtitle shows the current state, the target speed and the next state, for example `Auto · 31% → Max`. The fan list also shows each fan's speed as a percentage of its maximum.

### Widgets

Raycast 2.16 added widgets: cards in Root Search. Between 16 and 18 Dec 2026, these widgets were merged into Store extensions by other authors:

- **Fan Control** — [Fans](https://github.com/raycast/extensions/pull/35155): fan speeds as gauges.
- **Toothpick** — [Bluetooth Devices](https://github.com/raycast/extensions/pull/35156).
- **Ethereum Gas Tracker** — [Gas Price](https://github.com/raycast/extensions/pull/35158), and a [fix for the Etherscan API V2](https://github.com/raycast/extensions/pull/35160) so the menu bar shows the gas price again.
- **Hue** — [Rooms and Zones](https://github.com/raycast/extensions/pull/35161).
- **Brew** — [Homebrew](https://github.com/raycast/extensions/pull/35162).
- **Wi-Fi** — [Wi-Fi](https://github.com/raycast/extensions/pull/35163): network name, signal and IP.
- **Display Modes** — [Displays](https://github.com/raycast/extensions/pull/35172): connected displays and their resolutions.
- **Single Disk Eject** — [Mounted Disks](https://github.com/raycast/extensions/pull/35173).
- **Network Drive** — [Network Drives](https://github.com/raycast/extensions/pull/35174): mounted SMB shares.
- **Downloads Manager** — [Latest Downloads](https://github.com/raycast/extensions/pull/35175).
- **Speedtest** — [Last Speed Test](https://github.com/raycast/extensions/pull/35176): download, upload and ping of the newest test.

## Tech stack

| Layer     | Technology                                   |
| --------- | -------------------------------------------- |
| Framework | Raycast Extension API                        |
| Language  | TypeScript, React                            |
| Native    | Objective-C helper for macOS preference APIs |
