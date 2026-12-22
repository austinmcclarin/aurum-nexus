# Aurum Nexus for Homepage

I run Homepage in Docker as the starting point for my homelab. I wanted to see the health of my systems without opening a separate monitoring page, especially when I was already trying to figure out why a service was unavailable.

I kept the six menus I use to launch services and added the Incident Center to the health header. I can open it with the keyboard, inspect a warning and press Escape to return to the same control.

![Offline dashboard with invented data](../homepage.png)

## How data reaches the screen

```mermaid
flowchart LR
  Collectors --> Snapshots[Read-only JSON snapshots]
  Widgets[Homepage widget proxy] --> Pollers
  Snapshots --> Pollers
  Pollers --> Checks[Validate identity, time and units]
  Checks --> Gauges
  Checks --> Incidents[Incident Center]
  DOM[Homepage service links] --> Menus
```

I kept Homepage as the source of my service links. The script waits for the React interface and a matching stylesheet, then mounts my dashboard alongside it in a shadow root. That gives the gauges their own styles without changing the elements React manages.

One problem I had to account for was Homepage loading the script more than once. The script reuses the existing dashboard when it can. When Homepage replaces the underlying view, the dashboard stops its old timers and requests before mounting again.

## How I decide whether to trust a reading

I gave each feed its own update interval. CPU usage changes quickly, while a backup capacity reading can wait. I also check the age of each reading between polls so a failed request can’t leave an old value looking current indefinitely.

| Visible interval | Inputs | Failure handling |
| --- | --- | --- |
| 5 s | Compute snapshot | Drop duplicate samples and break traces at gaps |
| 15 s | DNS snapshot, WAN status, AdGuard totals, Kuma monitors and heartbeats | Validate monitor identity and expire old heartbeats after 180 s |
| 30 s | Backup storage snapshot and TrueNAS pools, dataset and alerts | Cross-check capacity math and keep pool health separate |
| 60 s | Aggregate Codex windows | Expire each window at reset and hide stale readings |

I kept the animation controls separate from polling. I can pause the motion and still see fresh readings. When I switch tabs, polling stops until I return.

TrueNAS is a good example of where I chose to keep a manual check. If one alert clears and another appears, the count can stay the same. I review the details in TrueNAS. The temporary label in the dashboard only records that I reviewed the count in that tab.

## Reproduce and inspect

1. Run the [offline demo](../README.md). The fixture models Homepage markup and same-origin responses. Locate Demo 3 in red, 21% CPU on NODEA and 25% backup use. The missing point in each trace is deliberate.
2. In [fixture.mjs](fixture.mjs), change the backup percentage to 30 while leaving the byte counts unchanged. Rerun and inspect the missing backup value. Restore 25 afterwards. An inconsistent reading should never become a healthy zero.
3. For a separate test instance, use the paired [script](config/custom.js) and [stylesheet](config/custom.css) in the Homepage config directory. Match the six group names in the fixture. Supply your own snapshot endpoints and widget mappings using the sample payloads. The fixture itself runs only in the demo. Keep secrets server-side and restrict snapshot access to the intended audience.
4. Supply your own example.svg, example.webp, example.webm and optional example.mp4 under the public images path. Restore the previous CSS and JS together to revert.

## What I tested

My V6.5 development run recorded 29 passing test groups. These included removing and remounting the interface, hiding the tab and expiring old readings. With the dashboard visible, the test recorded 41 frontend requests in a simulated minute. That figure describes the test workload. It doesn’t measure server performance.

The public smoke test checks that the dashboard mounts and displays the expected CPU reading. It uses synthetic responses throughout. Earlier integration tests modeled Homepage 2.7.0, so I would recheck the page selectors after an upgrade. My next improvement would be to move the node, datastore and monitor mappings out of the script and validate them in a separate configuration file.

[Development history](CHANGELOG.md)
