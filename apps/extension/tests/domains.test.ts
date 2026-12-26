/// <reference types="bun" />
import { expect, test } from "bun:test";
import { groupDomains, registrableDomain } from "../lib/domains";

test("registrable domains handle ccTLD second levels", () => {
  expect(registrableDomain("cdn.shop.example.com")).toBe("example.com");
  expect(registrableDomain("www.bbc.co.uk")).toBe("bbc.co.uk");
  expect(registrableDomain("127.0.0.1")).toBe("127.0.0.1");
});

test("groups requests into first and third parties with their techs", () => {
  const report = groupDomains(
    "https://www.example.com/",
    [
      { url: "https://static.example.com/app.js", type: "script", bytes: 10 },
      {
        url: "https://www.googletagmanager.com/gtm.js",
        type: "script",
        bytes: 2048,
      },
      {
        url: "https://www.google-analytics.com/g/collect",
        type: "beacon",
        bytes: 0,
      },
    ],
    // Already in the timing buffer, so not counted twice.
    ["https://www.googletagmanager.com/gtm.js"],
    new Map([["www.googletagmanager.com", ["Google Tag Manager"]]]),
  );
  expect(report.firstParty?.requests).toBe(1);
  expect(report.thirdParties.map((g) => g.domain)).toEqual([
    "google-analytics.com",
    "googletagmanager.com",
  ]);
  const gtm = report.thirdParties[1];
  expect(gtm?.techs).toEqual(["Google Tag Manager"]);
  expect(gtm?.types).toEqual({ JS: 1 });
});
