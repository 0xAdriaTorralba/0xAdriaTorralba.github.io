---
layout: page
title: Bike Sharing for Raycast
description: "Raycast extension with live bikes, e-bikes and free docks at bike-share stations in more than 700 cities, with favorite groups, widgets and a menu-bar count. Published in the Raycast Store."
project_date: "2025 – 2026 — Barcelona, Spain"
importance: 6
sort_date: 2025-10
category: project
tags: [raycast, macos, typescript, tooling]
---

**Bike Sharing** is a [Raycast](https://www.raycast.com/) extension that shows live bikes, e-bikes and free docks at bike-share stations in more than 700 cities, with data from the public [CityBikes API](https://api.citybik.es/v2/). It started as _Pedal for Raycast_, the starting point of the native [Pedal](/projects/bicing_ios/) app for iPhone and Apple Watch, and it is part of my [Raycast extensions](/projects/raycast_extensions/) collection.

- Raycast Store: [Bike Sharing](https://www.raycast.com/0xAdriaTorralba/bike-sharing).
- Published on 20 Dec 2026 ([raycast/extensions#35467](https://github.com/raycast/extensions/pull/35467)).

## Features

- **Search Stations** — choose a network, then search its stations. Each row shows a ring icon that fills with the available bikes, the distance, and the regular bikes, e-bikes and free docks in aligned columns. Sort by name, distance, bikes or free docks.
- **Detail panel** — a street map of the station, its occupancy, the distance, its favorite groups and the age of the data.
- **Favorite groups** — organise stations into groups, give stations custom names, and open any station in Apple Maps or Google Maps.
- **Location** — typed by hand, or read with [CoreLocationCLI](https://github.com/fulldecent/corelocationcli) when it is installed. The location stays on the Mac.
- **Widgets** — _Favorite Stations_ (list) and _Available Bikes_ (gauges) for one favorite group.
- **Favorite Bikes in Menu Bar** — the total bikes of a favorite group, updated every 5 minutes.
- **Distance units** — kilometers or miles. Stations that the network reports as closed show as offline.

## Keyboard shortcuts

| Shortcut | Action               |
| -------- | -------------------- |
| `⇧⌘N`    | Change network       |
| `⇧⌘D`    | Show or hide details |
| `⌘F`     | Favorite groups      |
| `⌘L`     | Use current location |
| `⌘E`     | Rename station       |
| `⇧⌘E`    | Remove custom name   |
| `⌘R`     | Refresh              |

## Tech stack

| Layer     | Technology                                 |
| --------- | ------------------------------------------ |
| Framework | Raycast Extension API (widgets, menu bar)  |
| Language  | TypeScript, React                          |
| API       | [CityBikes API](https://api.citybik.es/v2) |
| Storage   | Raycast LocalStorage                       |
