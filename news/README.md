# Aurum News

I wanted to check cybersecurity headlines from [my Homepage dashboard](../homepage/README.md) without turning it into a reading list. I gave the dashboard one rotating headline. Selecting the headline opens that story. Selecting **News** opens the full reader with my topic filter intact.

The reader brings together ten sources across security reporting, technology discussions, podcasts and video. I can search by keyword, narrow the results by source, save an item in the current browser or play an episode. Story pages show excerpts or episode notes and link back to the publisher.

## Keeping a weekly podcast in a busy feed

A discussion site can publish dozens of links between podcast episodes. A single limit on the whole archive would push older episodes out. I keep up to 60 items **per source**, then sort the combined list by publication date. The dashboard takes only the latest 30 items, so I use the full reader to catch up on quieter feeds.

A Python service checks RSS, RDF and Atom feeds every 15 minutes. The dashboard checks the shared snapshot once a minute while the tab is visible. If a publisher times out, the reader keeps its previous entries and marks the source as stale. That distinction matters when I’m trying to tell a quiet news day from a failed refresh.

## Two ways to handle the same story

In the reader, I want to compare coverage. Repeated links collapse into one entry, while two publishers covering the same incident keep separate entries.

For the morning briefing, I want one explanation of the incident with links to the reporting. I configured a separate cloud task to check the same ten public sources, group related reports from the past day and flag gaps in coverage. The schedule is active and designed to run with my workstation off. At the time of this write-up, I had yet to verify the first delivery. The trade-off is that I have to update the source list in two places.

## What I checked

Eight offline reader tests cover feed formats, link and media checks, text cleanup, resource limits and recovery from a simulated timeout. Browser checks on the private dashboard covered three screen widths, headline controls, topic selection and opening an episode from the strip.

I chose the sources and how the dashboard, reader and briefing should work together. I used Codex for implementation and testing and Claude Code for peer review. This write-up documents the private deployment. The [public demo](../README.md#run-the-demo) covers the dashboards without the news features.
