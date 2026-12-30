---
layout: post
title: "From 200 to 20,000: My Poker Journey"
date: 2026-10-18
permalink: /blog/wpt-poker-results/
---

## Lessons

1. **3-betting from the blinds.** From the small blind, use a more linear 3-bet range to push the big blind out and isolate the opener. From the big blind, use a more polarized 3-bet range. Call with hands like AJo, ATs, KJ, and KQ to retain their equity. Use hands like K5s and K4s as 3-bet bluffs and fold them to a 4-bet.
2. Lesson from the heavy loss on November 3, 2026: **Do not play small suited hands too often**, to avoid making a small flush that runs into a bigger flush. The emphasis is on limiting how often I play these hands, not avoiding them entirely.

## Reminders

1. Do not move up in stakes too soon. For now, stick to **0.05/0.1/0.2 (0.05)** or **0.1/0.2/0.4 (0.1)**.
2. After a combined total of 5 river suckouts or coolers in a day, stop playing for the rest of the day.

## WPT Results

| Date | Level | Total stack | Daily profit/loss |
| --- | --- | ---: | ---: |
| 2026-12-17 | Opening buy-in | 324.00 | 0.00 |
| 2026-12-17 | 0.05/0.1 (0.5) | 345.03 | +21.03 |
| 2026-12-30 | 0.5/0.1 (0.5) | 341.24 | -3.79 |
{: #wpt-table }

<div class="profit-chart" data-table="wpt-table" data-name="WPT"></div>

## CoinPoker Results

| Date | Level | Total stack | Daily profit/loss |
| --- | --- | ---: | ---: |
| 2026-12-17 | Opening buy-in | 300.00 | 0.00 |
| 2026-12-30 | MTT | 268.21 | -31.79 |
{: #coinpoker-table }

<div class="profit-chart" data-table="coinpoker-table" data-name="CoinPoker"></div>

## Total Net Profit

My net profit was **<span id="prior-profit">-156.03</span>** when I started tracking WPT and CoinPoker separately on December 17, 2026. The chart adds each day’s results from both sites to that starting point. Buy-ins don’t count toward profit.

<div class="profit-chart" id="total-profit" data-name="Combined"></div>

<style>
  body { max-width: 840px; margin: 2rem auto; padding: 0 16px; color: #1e293b; line-height: 1.55; }
  h1, h2 { line-height: 1.2; }
  h2 { margin: 1.6em 0 0.6em; }
  li + li { margin-top: 0.5em; }
  table, .profit-chart { font: 15px/1.4 system-ui, sans-serif; font-variant-numeric: tabular-nums; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th, td { padding: 10px 8px; border-bottom: 1px solid #e2e8f0; }
  th { font-weight: 600; }
  td:first-child { white-space: nowrap; }
  td:nth-child(2) { overflow-wrap: anywhere; }
  .profit-chart { margin: 18px 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
  .profit-chart:empty { display: none; }
  .profit-chart header { display: flex; justify-content: space-between; gap: 8px; padding: 16px 20px 0; font-weight: 600; }
  .profit-chart svg { display: block; width: 100%; }
  @media (max-width: 540px) {
    table { font-size: 13px; }
    th, td { padding: 8px 3px; }
  }
</style>

<script src="/js/poker-profit.js"></script>
