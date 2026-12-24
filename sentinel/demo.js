"use strict";
// Every name, address, package count and alert here is invented. Addresses use ranges reserved for documentation.
window.SENTINEL = { demo: true };
(() => {
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = list => list[Math.floor(random() * list.length)], HOUR = 3600000;
  const hosts = ["atlas", "forge", "harbor", "lantern"], start = Date.now();
  const kinds = [["low", "Failed authentication attempt - admin", "Brute Force"], ["low", "SSH connection closed before authentication - 203.0.113.45", "Brute Force"], ["medium", "File modified - /etc/ssh/sshd_config", "Stored Data Manipulation"],
    ["medium", "World-writable file owned by root - /srv/share/import.sh", "File and Directory Permissions Modification"], ["high", "SSH authorized_keys modified - /home/demo/.ssh/authorized_keys", "Account Manipulation"], ["low", "File created - /etc/cron.d/backup", "Scheduled Task/Job"], ["informational", "Successful user authentication - demo", "Valid Accounts"]];
  const weights = [0, 0, 0, 1, 1, 2, 3, 4, 5, 5, 6, 6];
  const make = (t, n) => { const [level, title, technique] = kinds[pick(weights)]; return { id: `demo-${n}`, time: new Date(t).toISOString(), agent: pick(hosts), level, title, technique, source: null }; };
  const feed = Array.from({ length: 80 }, (_, i) => make(start - i * i * 42000 - 90000, i));
  const wave = (count, step, scale) => Array.from({ length: count }, (_, i) => { const lift = 1 + Math.sin(i / count * 9) * .6; return { time: start - (count - 1 - i) * step, critical: 0, high: random() > .82 ? 1 : 0, medium: Math.round(random() * 3 * scale * lift), low: Math.round((2 + random() * 6) * scale * lift), informational: 0 }; });
  const hours = wave(24, HOUR, 1), week = wave(28, 6 * HOUR, 5), attempts = Array.from({ length: 24 }, (_, i) => ({ time: start - (23 - i) * HOUR, count: i === 15 ? 41 : i === 16 ? 23 : Math.round(random() * 5) }));
  week[11].critical = 1;
  const sum = level => hours.reduce((n, h) => n + h[level], 0);
  let extra = 0;
  window.demoSummary = () => {
    if (Date.now() - start > 14000) { feed.unshift(make(Date.now(), `new-${extra++}`)); feed.pop(); }
    const day = { critical: 0, high: sum("high"), medium: sum("medium"), low: sum("low"), informational: 12 }, agents = {};
    hosts.forEach((h, i) => { const part = n => Math.floor(n / 4) + (i < n % 4 ? 1 : 0); agents[h] = { critical: 0, high: part(day.high), medium: part(day.medium), low: part(day.low) }; });
    return { generated: Date.now(), errors: [], feed: [...feed],
      agents: hosts.map((name, i) => ({ name, status: "active", seen: new Date().toISOString(), ip: `192.0.2.${10 + i}`, os: i % 2 ? "Ubuntu 24.04" : "Debian 13" })),
      findings: { day, agents, trend: { "24h": hours, "7d": week } },
      logins: { total: attempts.reduce((n, a) => n + a.count, 0), hours: attempts, sources: [{ ip: "203.0.113.45", count: 64, hosts: ["harbor"], users: ["admin", "root", "test"] }, { ip: "198.51.100.23", count: 17, hosts: ["atlas", "forge"], users: ["ubuntu"] }, { ip: "192.0.2.80", count: 2, hosts: ["lantern"], users: ["demo"] }] },
      vulnerabilities: { total: 214, unrated: 6, levels: { critical: 3, high: 41, medium: 118, low: 46 },
        agents: { atlas: { critical: 1, high: 12, medium: 40, low: 11 }, forge: { critical: 0, high: 8, medium: 31, low: 14 }, harbor: { critical: 2, high: 15, medium: 27, low: 12 }, lantern: { critical: 0, high: 6, medium: 20, low: 9 } },
        packages: [{ name: "example-kernel", critical: 2, high: 19, total: 88 }, { name: "example-ssl", critical: 1, high: 6, total: 21 }, { name: "example-python", critical: 0, high: 5, total: 17 }, { name: "example-curl", critical: 0, high: 3, total: 9 }] } };
  };
})();
