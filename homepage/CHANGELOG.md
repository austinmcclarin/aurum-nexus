# How my Homepage dashboard evolved

I kept local design snapshots, release packages and test reports as I worked. These are the milestones I can trace back to those files.

## V4.2 — Settling on the layout

After several V3 and V4 layouts, I settled on six menus and a responsive view that gave me room for telemetry on an ultrawide monitor. I checked that maximizing the browser and snapping it to half the screen switched layouts without a reload. At this point the gauges still used placeholders.

## V5.1–V5.6 — Connecting the data

I added compute snapshots in V5.1, storage in V5.2, DNS in V5.3.1 and service health in V5.5. By V5.6, changes to the display and the snapshot writer shipped together. That gave me a matching pair to test and roll back.

## V6.2 — Meridian Motion

I chose Meridian Motion from four design concepts and kept the V5.6 telemetry checks. During the V6.2.1 review, I compared the files served by Homepage with the release package. The installation stayed on V6.2.

## V6.3 — Investigating alerts

I added the Incident Center in Phase 2 so I could investigate warnings from the dashboard. Phase 3 explored a separate authenticated collector for NAS alerts. I based Phase 4 on Phase 2 and kept manual review in TrueNAS. I also added Cinematic, Balanced and Static motion settings.

## V6.4 — WAN monitoring

I gave WAN readings their own feed. The V6.4.1 validation kit let me compare motion settings and sample container resource use. Those measurements were specific to my setup.

## V6.5 — Usage windows

I added remaining usage and reset times for two Codex windows. A workstation timer supplies aggregate readings. Each window expires independently so an old percentage disappears when its window resets.
