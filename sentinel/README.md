# Aurum Sentinel

I run Wazuh to collect security events from my homelab. Its own dashboard has far more detail than I want on a screen I glance at, so I built a page that answers one question first. Do I need to do something?

![Aurum Sentinel demo](../sentinel.png)

## Reading the status

- **Act now** means a machine stopped reporting or a critical alert arrived in the last 24 hours.
- **Review** means a high alert, or five or more failed logins from one address.
- **All clear** means neither.

Known vulnerabilities have their own panel and don't change the status. My first scan listed hundreds of them. If they counted, the page would show a warning every day and I would stop looking at it.

## Keeping the live version private

The demo here is only the page and invented data. My live version runs on the Wazuh server and stays on my home network.

- A small Python service reads summaries from Wazuh. The browser never talks to Wazuh or receives its password.
- The service uses its own read-only account. The installer checks that the account can't write, read other data or see account settings, and stops if it can.
- The page needs a login, and repeated wrong passwords lock that address out for a while.
- Log text can come from an attacker, so the page only ever shows it as plain text. I tested this with an alert that contained a script.

## Try the demo

Open `index.html` in a browser. Nothing to install, and it makes no network requests. Machine names and package names are examples, and the addresses come from ranges reserved for documentation.

You can switch the trend between 24 hours and 7 days, view it as a table, filter the alerts and pause the motion.

The sphere in this demo is drawn in code by `sphere.js`. My private version uses different artwork.

## What I checked

The service and page were tested against a stand-in for Wazuh, covering sign-in, lockout, an outage and one data source failing. The layout was checked at four widths from phone to 2560 pixels. On the live version I have confirmed that the right machines appear. I'm still comparing its alert and vulnerability totals with Wazuh.

I chose what the page shows and how it should behave. I used Claude Code to help build and test it.
