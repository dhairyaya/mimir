import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ATS_SOURCES } from "../models/Posting.js";

const CONFIG_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../config"
);

const COMPANY_TYPES = ["startup", "mid-size", "mnc"];

function readJson(name, exampleName) {
  const custom = path.join(CONFIG_DIR, name);
  const example = path.join(CONFIG_DIR, exampleName);
  const file = fs.existsSync(custom) ? custom : example;

  if (!fs.existsSync(file)) {
    throw new Error(
      `Radar config missing: add ${custom} or ${example} next to the server.`
    );
  }

  try {
    return { data: JSON.parse(fs.readFileSync(file, "utf8")), file };
  } catch (error) {
    throw new Error(`Invalid radar config ${path.basename(file)}: ${error.message}`);
  }
}

export function validateProfile(profile) {
  if (!profile || typeof profile !== "object") {
    throw new Error("profile config must be a JSON object.");
  }
  for (const key of ["roles", "locations", "skills"]) {
    if (!Array.isArray(profile[key])) {
      throw new Error(`profile.${key} must be an array of strings.`);
    }
  }
  if (profile.graduationYear != null && !Number.isInteger(profile.graduationYear)) {
    throw new Error("profile.graduationYear must be a whole year, for example 2027.");
  }
  if (
    profile.minStipendPerMonth != null &&
    !(typeof profile.minStipendPerMonth === "number" && profile.minStipendPerMonth >= 0)
  ) {
    throw new Error("profile.minStipendPerMonth must be a non-negative number.");
  }
  return profile;
}

export function validateWatchlist(watchlist) {
  if (!watchlist || !Array.isArray(watchlist.companies)) {
    throw new Error("watchlist config must contain a companies array.");
  }
  for (const [index, company] of watchlist.companies.entries()) {
    if (!company?.name || !company?.boardToken) {
      throw new Error(`watchlist.companies[${index}] needs name and boardToken.`);
    }
    if (!ATS_SOURCES.includes(company.ats)) {
      throw new Error(
        `watchlist.companies[${index}].ats must be one of: ${ATS_SOURCES.join(", ")}.`
      );
    }
    if (company.companyType != null && !COMPANY_TYPES.includes(company.companyType)) {
      throw new Error(
        `watchlist.companies[${index}].companyType must be one of: ${COMPANY_TYPES.join(", ")}.`
      );
    }
  }
  return watchlist;
}

export function loadProfile() {
  return validateProfile(readJson("profile.json", "profile.example.json").data);
}

export function loadWatchlist() {
  return validateWatchlist(
    readJson("watchlist.json", "watchlist.example.json").data
  );
}

export function loadRadarConfig() {
  return { profile: loadProfile(), watchlist: loadWatchlist() };
}
