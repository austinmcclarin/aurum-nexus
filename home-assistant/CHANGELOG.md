# How I settled on the Echo layout

On December 20, 2026, I tested three local packages. I kept **v1.1** on my Echo Show 5.

## v1 — Two dashboards, one card

I packaged the full-size and compact panels with a shared card, theme and configuration fragment. I used simulated lights to test individual controls and group presets before connecting the dashboards to my home.

## v1.1 — Kiosk mode

I wanted the controls to use the full display without losing access to Home Assistant navigation. I added a menu toggle in the upper-right corner and limited the kiosk behavior to the Echo route. The browser checks covered 960×480 and 640×360.

## v1.2 — Slider experiment

I tried inline brightness sliders for the individual lamps and the group. They worked with simulated lights. On the smaller screen, I preferred having more room for the power controls, so I retired this build in the lab.

## Back to v1.1

I restored the compact layout and kept brightness and color in the native lamp dialog. After deployment, I rebooted the physical Echo, confirmed that it opened Aurum Echo automatically and used it to control my lights.
