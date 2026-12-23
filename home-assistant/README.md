# Aurum Nexus and Aurum Echo

I wanted the same lighting controls at my desk and on my Echo Show 5. On the desktop, I have room to adjust brightness and white temperature while keeping both lamps in view. On the Echo, I wanted to reach the power controls with one tap.

## At my desk

![Full-size dashboard with simulated lighting and weather](../nexus.png)

## On my Echo Show 5

I kept the dials large and moved the finer adjustments into Home Assistant’s built-in dialog. Tapping a dial toggles the lamp. Tapping its name opens the dialog. I tested inline brightness sliders in v1.2 and went back to v1.1 because I preferred the extra space on the smaller display.

![Compact layout at 960 by 480](../echo.png)

I also checked the same controls at 640×360.

![Compact layout at 640 by 360](../echo-small.png)

## How the two views share state

I used the same [custom card](www/aurum/home.js) for both YAML panels. Each panel supplies seven entities — two lamps, their light group, weather and three power sensors. Home Assistant passes state updates through the `hass` setter. The card updates the gauges and disables controls when their entities are unavailable.

A state update can arrive while I’m dragging a slider. To keep the thumb from jumping back under my finger, the card leaves that input alone until I release it. The group presets send brightness and color temperature together. For example, Evening requests 25% brightness at 2700 K.

## Getting the Echo ready for daily use

I used the sideloaded Android Home Assistant Companion app on my modified Echo Show 5. I set up a dedicated account so the Echo could open its own dashboard by default. I enabled full screen and keep-screen-on, then selected Home Assistant as the Android home app. I haven’t tested this setup on a stock Echo.

I limited kiosk mode to the Echo route and left a menu toggle in the upper-right corner. If the card can’t find the expected header, it leaves normal navigation available. I treat kiosk mode as a display preference. Account permissions still determine what someone can control.

## Reproduce safely

Start with the [offline demo](../README.md). For an isolated Home Assistant test instance with simulated entities, follow these steps.

1. Back up existing configuration and matching paths. Copy dashboards and www/aurum under the configuration directory. Replace all seven example entity references in both YAML files. Use lamps supporting the selected color temperatures.
2. Merge [the fragment](merge-into-configuration.yaml) into the existing frontend and lovelace sections. Preserve includes and unrelated keys. Leave the aurum-echo route intact for automatic kiosk behavior.
3. Provide your own example.png poster and example.webm loop in www/aurum if desired. Increment the module query in the fragment after JavaScript changes and the stylesheet query in home.js after CSS changes.
4. Validate configuration before restarting the test instance. Reload and open /aurum-nexus/home and /aurum-echo/home. Check seven readings. Use the upper-right control to restore menus. Set kiosk to false in echo.yaml for persistent normal navigation.
5. In a simulator, try Evening and check for 25% and 2700 K. Test both lamp names, an unavailable entity and menu recovery. The simulation flag changes labels only. A real Home Assistant connection can operate real devices.
6. To roll back, restore the saved configuration and replaced files, validate, restart and remove only newly introduced files.

## What I verified

I used Home Assistant Container 2026.12.2 in an isolated lab with simulated lamps. The production configuration passed validation on Core 2026.12.3. After a restart, the lights took about a minute to reappear. I waited for all seven entities to report before checking the controls. I then rebooted the Echo and confirmed that it opened the dashboard automatically and controlled my lights.

The public browser test checks light commands, preset values, detail requests and menu recovery at both compact sizes. It uses a mock frontend. The [regression tests](../README.md#run-the-regression-tests) cover slider drags, cancelled touches and weather icons. I’ll recheck the kiosk selectors when I upgrade the frontend.

[Development history](CHANGELOG.md)

## Run the Docker lab

From the lab directory on a machine with Docker Compose, run the following in a fresh checkout.

```sh
mkdir -p runtime
docker compose config --quiet
docker compose up -d --wait
```

Open http://127.0.0.1:18124 with a disposable local owner and skip discovery. The internal network holds Home Assistant. A loopback relay carries HTTP and WebSockets. The simulator creates the example entities on first start. Verify the entity IDs in Developer Tools before trying the panels. The card uses the same dashboard YAML as the standalone examples, so the footer can say Home Assistant even with simulated lamps. Stop with `docker compose down`. Keep runtime private and keep the entire lab out of production.

For a disposable test with the image already cached, run `sh check.sh` from lab. It creates an internal network, starts Core against a temporary configuration copy, tests all seven entities, group power, brightness, RGB, Kelvin and five forecast days, then cleans up. My lab test passed with warnings about the custom integration and skipped dependency installation. I also validated the Compose configuration. The disposable test did not exercise the relay.
