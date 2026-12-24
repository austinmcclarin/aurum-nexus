# Aurum Nexus

I built Aurum Nexus for two places where I use my homelab every day. At my desk, I want to see how my servers are running and get to the service I need. On my Echo Show 5, I usually just want to turn a light on or off.

I started with a custom dashboard for Homepage. Once I had the layout working across my monitors, I carried the same gauge design over to Home Assistant. The biggest difference between the two projects ended up being how much information I wanted on the screen.

## Monitoring my homelab

![Homepage showing a simulated service outage and a gap in CPU history](homepage.png)

One of the most important decisions I made was how to display missing data. If a monitor stops reporting, I want to know that I’ve lost visibility. Calling that an outage could send me looking for a problem on a healthy server.

In this example, Demo 3 has a failed health check. The gaps in the CPU graphs mean something different. There was no usable sample at those points.

[How I built the Homepage dashboard](homepage/README.md) · [Development history](homepage/CHANGELOG.md)

## Following cybersecurity news

I added a headline strip to my private Homepage dashboard. I can pause on a story, open the original reporting from the reader or switch to a podcast. The [Aurum News project notes](news/README.md) explain how I handle delayed feeds and set up the morning briefing to run independently of my workstation. The news features run only in my private setup.

## Watching for security problems

![Aurum Sentinel with four example machines, a Review status and a spike in failed logins](sentinel.png)

I brought Wazuh back to my homelab and wanted one screen that tells me whether something needs my attention. Aurum Sentinel puts a single status in the center, with failed logins, vulnerabilities and live alerts around it. Everything in this demo is made up.

[How I built Aurum Sentinel](sentinel/README.md)

## Controlling lights from my Echo Show 5

![Compact Home Assistant panel with one simulated lamp on](echo.png)

I tried putting brightness sliders directly on the Echo. They worked in the lab, but I preferred the simpler layout. I went back to a dial for power and a separate tap on the lamp name for brightness and color. My final test was to reboot the Echo and make sure it opened the dashboard on its own and still controlled my lights.

[Home Assistant and Echo setup](home-assistant/README.md) · [Development history](home-assistant/CHANGELOG.md)

## Run the demo

I replaced my service names, devices and readings with examples so you can run the dashboards without access to my network. The screenshots above come from that demo. I left out my original wallpaper, animations and deployment scripts.

Use Node.js 20 or later in a clean checkout. On Linux, Chromium needs its system libraries and a working browser sandbox.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node demo.mjs
```

If you already have a Chromium-based browser, set `BROWSER_PATH` to its executable and skip the browser download.

The test intercepts requests, fixes the clock and writes four PNGs into the repository root. Look for a pass for each view — `homepage`, `nexus`, `echo` and `echo-small`. Failed assertions or page errors stop the run. The demo records requests for Home Assistant dialogs and uses a placeholder for the menu icon. To test with Home Assistant itself, use the [Docker lab](home-assistant/README.md#run-the-docker-lab). Aurum Sentinel has its own demo. Open `sentinel/index.html` in a browser.

### Run the regression tests

With the same setup, run `node test.mjs`. It checks the lighting sliders, weather icons and backup capacity without changing the screenshots.

## Project notes

I chose the layouts, reviewed the iterations and tested the dashboards in my homelab. I used OpenAI Codex to help implement the interfaces, write tests and document the work. Adam Lee fixed the lighting sliders, weather icons and backup capacity check, and added the regression tests, with help from Claude Code. I used Claude Code to help build and test Aurum Sentinel. The version numbers in the changelogs refer to my local builds and test packages.
