// Renders stackoverflow.svg from the Stack Exchange API so the profile README
// doesn't depend on a third-party image service. The card is drawn as a Windows 95
// "not responding" dialog; the numbers are live.
import { writeFile } from "node:fs/promises";

const USER_ID = process.env.SO_USER_ID ?? "9698583";
const OUT = process.env.SO_CARD_OUT ?? "stackoverflow.svg";
const API = `https://api.stackexchange.com/2.3/users/${USER_ID}`;

async function api(path, params = {}) {
  const url = new URL(API + path);
  url.search = new URLSearchParams({ site: "stackoverflow", ...params });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  const body = await res.json();
  if (body.error_id) throw new Error(`${url} -> ${body.error_name}: ${body.error_message}`);
  return body;
}

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const [{ items: [user] }, answers] = await Promise.all([
  api("", {}),
  api("/answers", { filter: "total" }),
]);
if (!user) throw new Error(`No Stack Overflow user ${USER_ID}`);

const { gold, silver, bronze } = user.badge_counts;
const reputation = user.reputation.toLocaleString("en-US");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="198" viewBox="0 0 380 198" role="img" aria-labelledby="title">
  <title id="title">Stack Overflow is not responding. At least ${escape(user.display_name)} got some points out of it: ${reputation} reputation, ${answers.total} answers, ${gold} gold, ${silver} silver and ${bronze} bronze badges.</title>
  <defs>
    <linearGradient id="bar"><stop stop-color="#000080"/><stop offset="1" stop-color="#1084d0"/></linearGradient>
    <radialGradient id="error" cx=".35" cy=".3" r=".8"><stop stop-color="#ff6a5c"/><stop offset=".55" stop-color="#e01b1b"/><stop offset="1" stop-color="#a80000"/></radialGradient>
  </defs>
  <style>
    text { font-family: "MS Sans Serif", Tahoma, Geneva, Verdana, "DejaVu Sans", sans-serif; font-size: 13px; fill: #000; }
    .title { font-weight: 700; fill: #fff; }
    .button { text-anchor: middle; }
    .label { font-size: 11px; fill: #595959; }
    .value { font-size: 17px; font-weight: 700; }
    .rep { fill: #c2560a; }
    .light, .shade, .dark, .face { fill: none; shape-rendering: crispEdges; }
    .light { stroke: #fff; } .shade { stroke: #808080; } .dark { stroke: #000; } .face { stroke: #dfdfdf; }
  </style>
  <rect width="380" height="198" fill="#c0c0c0"/>
  <path class="face" d="M.5 197V.5H379"/>
  <path class="light" d="M1.5 196V1.5H378"/>
  <path class="shade" d="M1 196.5h377.5V1"/>
  <path class="dark" d="M0 197.5h379.5V0"/>
  <rect x="4" y="4" width="372" height="24" fill="url(#bar)"/>
  <g transform="translate(9 7) scale(.46)" fill="none" stroke-width="4">
    <path d="M4 26v12h28V26" stroke="#fff"/>
    <path d="M10 32h16M10.5 26.5l15.5 2M12 20l14.5 6M15 13.5l12.5 10M20.5 7l9 12.5M28 2.5l3 15.5" stroke="#ff9a3c"/>
  </g>
  <text class="title" x="31" y="21">stackoverflow.exe</text>
  <g transform="translate(355 8)">
    <rect width="17" height="16" fill="#c0c0c0"/>
    <path class="light" d="M.5 15V.5H16"/>
    <path class="shade" d="M1 14.5h14.5V1"/>
    <path class="dark" d="M0 15.5h16.5V0"/>
    <path d="M5 4l7 7M12 4l-7 7" stroke="#000" stroke-width="1.8"/>
  </g>
  <circle cx="39.5" cy="63.5" r="17" fill="#8a8a8a"/>
  <circle cx="38" cy="62" r="17" fill="url(#error)"/>
  <path d="M31.5 55.5l13 13M44.5 55.5l-13 13" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <text x="70" y="58">Stack Overflow is not responding.</text>
  <text x="70" y="76">At least I got some points out of it:</text>
  <g transform="translate(20 94)">
    <rect width="340" height="56" fill="#fff"/>
    <path class="shade" d="M.5 55V.5H339"/>
    <path class="dark" d="M1.5 54V1.5H338"/>
    <path class="face" d="M1 54.5h337.5V1"/>
    <path class="light" d="M0 55.5h339.5V0"/>
    <path class="face" d="M108.5 11v34M194.5 11v34"/>
    <text class="label" x="16" y="22">Reputation</text>
    <text class="value rep" x="16" y="43">${reputation}</text>
    <text class="label" x="124" y="22">Answers</text>
    <text class="value" x="124" y="43">${answers.total}</text>
    <text class="label" x="210" y="22">Badges</text>
    <text class="value" x="210" y="43"><tspan fill="#e0a800">●</tspan><tspan dx="3">${gold}</tspan><tspan dx="7" fill="#8c8f94">●</tspan><tspan dx="3">${silver}</tspan><tspan dx="7" fill="#b5723a">●</tspan><tspan dx="3">${bronze}</tspan></text>
  </g>
  <g transform="translate(272 159)">
    <path class="light" d="M1.5 26V1.5H86"/>
    <path class="shade" d="M2 26.5h84.5V2"/>
    <rect class="dark" x="0.5" y="0.5" width="87" height="27"/>
    <rect class="dark" x="5.5" y="5.5" width="77" height="17" stroke-dasharray="1 1"/>
    <text class="button" x="44" y="18">OK :(</text>
  </g>
</svg>
`;

await writeFile(OUT, svg);
console.log(`Wrote ${OUT}: ${user.reputation} rep, ${answers.total} answers, ${gold}/${silver}/${bronze} badges`);
