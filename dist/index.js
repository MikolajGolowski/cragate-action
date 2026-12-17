"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/action/src/main.ts
var main_exports = {};
__export(main_exports, {
  runAction: () => runAction
});
module.exports = __toCommonJS(main_exports);
var import_node_fs2 = __toESM(require("node:fs"), 1);
var import_node_path2 = __toESM(require("node:path"), 1);
var import_node_process = __toESM(require("node:process"), 1);

// core/types.ts
var ParseError = class extends Error {
  code;
  constructor(message, code = "PARSE_ERROR") {
    super(message);
    this.name = "ParseError";
    this.code = code;
  }
};
var CRAGATE_VERSION = "1.0.0";
var RDG_ARTIFACT_BANNER_MD = "> **Scope & Legal Notice (German RDG \xA7 2 / EU AI Act Art. 50):** Generated deterministically by CRAGate (techrelis Sp. z o.o., mikolaj@techrelis.com) without generative AI. This artifact is a technical documentation draft mapped to Reg. (EU) 2024/2847 and BSI TR-03183-2 v2.1.0. It is not legal advice and not a Notified Body conformity assessment. Verify and sign every [MANUAL-ATTESTATION REQUIRED] item before placing a product on the EU market.";
var RDG_ARTIFACT_BANNER_PLAIN = "Scope & Legal Notice (German RDG \xA7 2 / EU AI Act Art. 50): Generated deterministically by CRAGate (techrelis Sp. z o.o., mikolaj@techrelis.com) without generative AI. This artifact is a technical documentation draft mapped to Reg. (EU) 2024/2847 and BSI TR-03183-2 v2.1.0. It is not legal advice and not a Notified Body conformity assessment. Verify and sign every [MANUAL-ATTESTATION REQUIRED] item before placing a product on the EU market.";
var RDG_PR_SUMMARY_FOOTER = "Deterministic engineering check mapped to Reg. (EU) 2024/2847 and BSI TR-03183-2 v2.1.0 (no generative AI; EU AI Act Art. 50). Not legal advice under German RDG \xA7 2 and not a Notified Body conformity assessment. Operated by techrelis Sp. z o.o. (mikolaj@techrelis.com).";

// core/parsers.ts
function buildPurl(ecosystem, name, version) {
  const cleanVer = encodeURIComponent(version.replace(/^v/, ""));
  if (ecosystem === "npm") {
    if (name.startsWith("@") && name.includes("/")) {
      const [scope, pkg] = name.split("/", 2);
      return `pkg:npm/${encodeURIComponent(scope)}/${encodeURIComponent(pkg)}@${cleanVer}`;
    }
    return `pkg:npm/${encodeURIComponent(name)}@${cleanVer}`;
  }
  if (ecosystem === "pypi") {
    const normalized = name.toLowerCase().replace(/[-_.]+/g, "-");
    return `pkg:pypi/${encodeURIComponent(normalized)}@${cleanVer}`;
  }
  if (ecosystem === "cargo") {
    return `pkg:cargo/${encodeURIComponent(name)}@${cleanVer}`;
  }
  if (ecosystem === "golang") {
    return `pkg:golang/${name}@v${version.replace(/^v/, "")}`;
  }
  return `pkg:generic/${encodeURIComponent(name)}@${cleanVer}`;
}
function parseIntegrityToHash(integrity) {
  if (!integrity || typeof integrity !== "string") return void 0;
  const trimmed = integrity.trim();
  const match = trimmed.match(/^(sha512|sha384|sha256|sha1)-(.+)$/i);
  if (!match) return void 0;
  const algMap = {
    sha512: "SHA-512",
    sha384: "SHA-384",
    sha256: "SHA-256",
    sha1: "SHA-1"
  };
  return [{ alg: algMap[match[1].toLowerCase()] || match[1].toUpperCase(), content: match[2] }];
}
function normalizeLicense(raw) {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed || /^noassertion$/i.test(trimmed) || /^none$/i.test(trimmed)) return "UNKNOWN";
    return trimmed;
  }
  return "UNKNOWN";
}
function extractCdxLicense(licenses) {
  if (!Array.isArray(licenses) || licenses.length === 0) return "UNKNOWN";
  const parts = [];
  for (const item of licenses) {
    if (!item || typeof item !== "object") continue;
    const obj = item;
    if (typeof obj.expression === "string" && obj.expression.trim()) {
      parts.push(obj.expression.trim());
    } else if (obj.license && typeof obj.license === "object") {
      const lic = obj.license;
      if (typeof lic.id === "string" && lic.id.trim()) parts.push(lic.id.trim());
      else if (typeof lic.name === "string" && lic.name.trim()) parts.push(lic.name.trim());
    }
  }
  return parts.length > 0 ? parts.join(" AND ") : "UNKNOWN";
}
function ecosystemFromPurl(purl) {
  if (!purl) return "generic";
  if (purl.startsWith("pkg:npm/")) return "npm";
  if (purl.startsWith("pkg:pypi/")) return "pypi";
  if (purl.startsWith("pkg:cargo/")) return "cargo";
  if (purl.startsWith("pkg:golang/")) return "golang";
  return "generic";
}
function parsePackageLock(text, filename) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ParseError("Invalid JSON in package-lock.json.");
  }
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    throw new ParseError("package-lock.json root must be a JSON object.");
  }
  const productName = typeof json.name === "string" ? json.name : void 0;
  const productVersion = typeof json.version === "string" ? json.version : void 0;
  const deps = [];
  const seen = /* @__PURE__ */ new Set();
  if (json.packages && typeof json.packages === "object" && !Array.isArray(json.packages)) {
    const packages = json.packages;
    const rootPkg = packages[""];
    const directProd = new Set(
      rootPkg && typeof rootPkg.dependencies === "object" && rootPkg.dependencies ? Object.keys(rootPkg.dependencies) : []
    );
    for (const [pkgPath, entry] of Object.entries(packages)) {
      if (pkgPath === "" || !entry || typeof entry !== "object") continue;
      const version = typeof entry.version === "string" ? entry.version.trim() : "";
      if (!version) continue;
      const nmIdx = pkgPath.lastIndexOf("node_modules/");
      const inferredName = nmIdx >= 0 ? pkgPath.slice(nmIdx + "node_modules/".length) : pkgPath;
      const name = typeof entry.name === "string" && entry.name.trim() ? entry.name.trim() : inferredName;
      if (!name) continue;
      const key = `${name}@${version}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const isDev = Boolean(entry.dev) || Boolean(entry.devOptional);
      const depKeys = entry.dependencies && typeof entry.dependencies === "object" ? Object.keys(entry.dependencies) : [];
      const purl = buildPurl("npm", name, version);
      deps.push({
        id: purl,
        name,
        version,
        ecosystem: "npm",
        purl,
        license: normalizeLicense(entry.license),
        scope: isDev ? "dev" : "prod",
        direct: directProd.has(name),
        hashes: parseIntegrityToHash(typeof entry.integrity === "string" ? entry.integrity : void 0),
        dependencies: depKeys
      });
    }
  } else if (json.dependencies && typeof json.dependencies === "object") {
    const walkV1 = (tree, direct) => {
      for (const [name, entry] of Object.entries(tree)) {
        if (!entry || typeof entry !== "object") continue;
        const version = typeof entry.version === "string" ? entry.version.trim() : "";
        if (!version) continue;
        const key = `${name}@${version}`;
        if (!seen.has(key)) {
          seen.add(key);
          const purl = buildPurl("npm", name, version);
          deps.push({
            id: purl,
            name,
            version,
            ecosystem: "npm",
            purl,
            license: normalizeLicense(entry.license),
            scope: entry.dev ? "dev" : "prod",
            direct,
            hashes: parseIntegrityToHash(typeof entry.integrity === "string" ? entry.integrity : void 0),
            dependencies: entry.requires && typeof entry.requires === "object" ? Object.keys(entry.requires) : []
          });
        }
        if (entry.dependencies && typeof entry.dependencies === "object") {
          walkV1(entry.dependencies, false);
        }
      }
    };
    walkV1(json.dependencies, true);
  } else {
    throw new ParseError("package-lock.json has neither 'packages' nor 'dependencies'.");
  }
  return {
    format: "package-lock.json",
    sourceFilename: filename,
    productName,
    productVersion,
    hasDependencyGraph: deps.some((d) => (d.dependencies?.length ?? 0) > 0) || deps.length > 0,
    dependencies: deps
  };
}
function parsePnpmKey(rawKey) {
  let clean = rawKey.trim().replace(/:$/, "").trim().replace(/^['"]|['"]$/g, "");
  if (clean.startsWith("/")) clean = clean.slice(1);
  const parenIdx = clean.indexOf("(");
  if (parenIdx > 0) clean = clean.slice(0, parenIdx);
  const atIdx = clean.lastIndexOf("@");
  if (atIdx <= 0) return null;
  const name = clean.slice(0, atIdx);
  const version = clean.slice(atIdx + 1).split("_")[0];
  if (!name || !version) return null;
  return { name, version };
}
function parsePnpmLock(text, filename) {
  const lines = text.split(/\r?\n/);
  const deps = [];
  const seen = /* @__PURE__ */ new Set();
  const devNames = /* @__PURE__ */ new Set();
  let section = "";
  let subSection = "";
  let current = null;
  const flush = () => {
    if (!current) return;
    const key = `${current.name}@${current.version}`;
    if (!seen.has(key)) {
      seen.add(key);
      const purl = buildPurl("npm", current.name, current.version);
      deps.push({
        id: purl,
        name: current.name,
        version: current.version,
        ecosystem: "npm",
        purl,
        license: "UNKNOWN",
        scope: current.dev || devNames.has(current.name) ? "dev" : "prod",
        hashes: parseIntegrityToHash(current.integrity),
        dependencies: current.deps
      });
    }
    current = null;
  };
  for (const rawLine of lines) {
    if (!rawLine.trim() || rawLine.trim().startsWith("#")) continue;
    const indent = rawLine.length - rawLine.trimStart().length;
    const trimmed = rawLine.trim();
    if (indent === 0) {
      flush();
      section = trimmed.replace(/:.*$/, "");
      subSection = "";
      continue;
    }
    if (section === "importers" || section === "devDependencies") {
      if (trimmed.startsWith("devDependencies:")) subSection = "devDependencies";
      else if (trimmed.startsWith("dependencies:")) subSection = "dependencies";
      else if (subSection === "devDependencies" && indent >= 4 && trimmed.includes(":")) {
        const depName = trimmed.split(":")[0].trim().replace(/^['"]|['"]$/g, "");
        if (depName && depName !== "specifier" && depName !== "version") devNames.add(depName);
      }
      continue;
    }
    if (section === "packages" || section === "snapshots") {
      if (indent === 2 && trimmed.endsWith(":")) {
        flush();
        const parsed = parsePnpmKey(trimmed);
        if (parsed) {
          current = { name: parsed.name, version: parsed.version, dev: false, deps: [] };
        }
        subSection = "";
      } else if (current) {
        if (trimmed.startsWith("dev: true")) current.dev = true;
        const intMatch = trimmed.match(/integrity:\s*['"]?([a-z0-9-]+-[A-Za-z0-9+/=]+)['"]?/i);
        if (intMatch) current.integrity = intMatch[1];
        if (trimmed === "dependencies:") subSection = "deps";
        else if (indent === 4 && trimmed.endsWith(":")) subSection = "";
        else if (subSection === "deps" && indent >= 6 && trimmed.includes(":")) {
          const dName = trimmed.split(":")[0].trim().replace(/^['"]|['"]$/g, "");
          if (dName) current.deps.push(dName);
        }
      }
    }
  }
  flush();
  if (deps.length === 0) {
    throw new ParseError("No packages found in pnpm-lock.yaml.");
  }
  return {
    format: "pnpm-lock.yaml",
    sourceFilename: filename,
    hasDependencyGraph: deps.some((d) => (d.dependencies?.length ?? 0) > 0),
    dependencies: deps
  };
}
function parseYarnLock(text, filename) {
  const lines = text.split(/\r?\n/);
  const deps = [];
  const seen = /* @__PURE__ */ new Set();
  let currentName = "";
  let currentVersion = "";
  let currentIntegrity;
  let currentDeps = [];
  let inDeps = false;
  const flush = () => {
    if (!currentName || !currentVersion) return;
    const key = `${currentName}@${currentVersion}`;
    if (!seen.has(key)) {
      seen.add(key);
      const purl = buildPurl("npm", currentName, currentVersion);
      deps.push({
        id: purl,
        name: currentName,
        version: currentVersion,
        ecosystem: "npm",
        purl,
        license: "UNKNOWN",
        scope: "prod",
        hashes: parseIntegrityToHash(currentIntegrity),
        dependencies: currentDeps
      });
    }
    currentName = "";
    currentVersion = "";
    currentIntegrity = void 0;
    currentDeps = [];
    inDeps = false;
  };
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("__metadata:")) continue;
    const indent = rawLine.length - rawLine.trimStart().length;
    if (indent === 0 && trimmed.endsWith(":")) {
      flush();
      const firstSpec = trimmed.slice(0, -1).split(",")[0].trim().replace(/^['"]|['"]$/g, "");
      const atIdx = firstSpec.startsWith("@") ? firstSpec.indexOf("@", 1) : firstSpec.indexOf("@");
      currentName = atIdx > 0 ? firstSpec.slice(0, atIdx) : firstSpec;
      continue;
    }
    if (!currentName) continue;
    if (indent === 2) {
      inDeps = trimmed === "dependencies:";
      const verMatch = trimmed.match(/^version(?:\s+|: )["']?([^"'\s]+)["']?/);
      if (verMatch) currentVersion = verMatch[1];
      const intMatch = trimmed.match(/^(?:integrity|checksum)(?:\s+|: )["']?([^"'\s]+)["']?/);
      if (intMatch) {
        currentIntegrity = intMatch[1].startsWith("sha") ? intMatch[1] : `sha512-${intMatch[1]}`;
      }
    } else if (inDeps && indent >= 4) {
      const m = trimmed.match(/^["']?(@?[^"'\s:]+)["']?/);
      if (m) currentDeps.push(m[1]);
    }
  }
  flush();
  if (deps.length === 0) {
    throw new ParseError("No packages found in yarn.lock.");
  }
  return {
    format: "yarn.lock",
    sourceFilename: filename,
    hasDependencyGraph: deps.some((d) => (d.dependencies?.length ?? 0) > 0),
    dependencies: deps
  };
}
function parseRequirementsTxt(text, filename) {
  const lines = text.split(/\r?\n/);
  const deps = [];
  const seen = /* @__PURE__ */ new Set();
  for (const rawLine of lines) {
    const noComment = rawLine.split("#")[0].trim();
    if (!noComment || noComment.startsWith("-") || noComment.startsWith("--")) continue;
    const noMarker = noComment.split(";")[0].trim();
    const match = noMarker.match(/^([A-Za-z0-9_.-]+)(?:\[[^\]]+\])?\s*(?:==|===|~=|>=|<=|>|<)\s*([A-Za-z0-9._+-]+)/);
    if (!match) {
      const bare = noMarker.match(/^([A-Za-z0-9_.-]+)$/);
      if (bare) {
        const name2 = bare[1];
        if (!seen.has(name2.toLowerCase())) {
          seen.add(name2.toLowerCase());
          const purl2 = buildPurl("pypi", name2, "unknown");
          deps.push({
            id: purl2,
            name: name2,
            version: "unknown",
            ecosystem: "pypi",
            purl: purl2,
            license: "UNKNOWN",
            scope: "prod",
            direct: true
          });
        }
      }
      continue;
    }
    const name = match[1];
    const version = match[2];
    const key = `${name.toLowerCase()}@${version}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const purl = buildPurl("pypi", name, version);
    deps.push({
      id: purl,
      name,
      version,
      ecosystem: "pypi",
      purl,
      license: "UNKNOWN",
      scope: "prod",
      direct: true
    });
  }
  if (deps.length === 0) {
    throw new ParseError("No Python package entries found in requirements.txt.");
  }
  return {
    format: "requirements.txt",
    sourceFilename: filename,
    hasDependencyGraph: false,
    dependencies: deps
  };
}
function parseTomlLockfile(text, filename, format, ecosystem) {
  const blocks = text.split(/(?=^\[\[package\]\])/m);
  const deps = [];
  const seen = /* @__PURE__ */ new Set();
  for (const block of blocks) {
    if (!block.trim().startsWith("[[package]]")) continue;
    const nameMatch = block.match(/^\s*name\s*=\s*"([^"]+)"/m);
    const verMatch = block.match(/^\s*version\s*=\s*"([^"]+)"/m);
    if (!nameMatch || !verMatch) continue;
    const name = nameMatch[1].trim();
    const version = verMatch[1].trim();
    const key = `${name.toLowerCase()}@${version}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const isDev = /category\s*=\s*"dev"/i.test(block) || /groups\s*=\s*\[[^\]]*"dev"/i.test(block);
    const hashes = [];
    const cargoChecksum = block.match(/^\s*checksum\s*=\s*"([a-f0-9]{64})"/m);
    if (cargoChecksum) hashes.push({ alg: "SHA-256", content: cargoChecksum[1] });
    const shaMatch = block.match(/sha256:([a-f0-9]{64})/i);
    if (shaMatch && hashes.length === 0) hashes.push({ alg: "SHA-256", content: shaMatch[1] });
    const depNames = [];
    const arrayDeps = block.match(/dependencies\s*=\s*\[([\s\S]*?)\]/m);
    if (arrayDeps) {
      const inner = arrayDeps[1];
      for (const m of inner.matchAll(/(?:name\s*=\s*"([^"]+)"|"([A-Za-z0-9_.-]+)(?:\s+[^"]*)?")/g)) {
        const dName = m[1] || m[2];
        if (dName) depNames.push(dName);
      }
    }
    const poetryDepSection = block.match(/\[package\.dependencies\]([\s\S]*?)(?=\n\[|$)/);
    if (poetryDepSection) {
      for (const line of poetryDepSection[1].split(/\r?\n/)) {
        const m = line.trim().match(/^([A-Za-z0-9_.-]+)\s*=/);
        if (m) depNames.push(m[1]);
      }
    }
    const purl = buildPurl(ecosystem, name, version);
    deps.push({
      id: purl,
      name,
      version,
      ecosystem,
      purl,
      license: "UNKNOWN",
      scope: isDev ? "dev" : "prod",
      hashes: hashes.length > 0 ? hashes : void 0,
      dependencies: depNames
    });
  }
  if (deps.length === 0) {
    throw new ParseError(`No [[package]] blocks found in ${format}.`);
  }
  return {
    format,
    sourceFilename: filename,
    hasDependencyGraph: deps.some((d) => (d.dependencies?.length ?? 0) > 0),
    dependencies: deps
  };
}
function parseGoMod(text, filename) {
  const lines = text.split(/\r?\n/);
  let productName;
  let inRequire = false;
  const deps = [];
  const seen = /* @__PURE__ */ new Set();
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("//")) continue;
    if (line.startsWith("module ")) {
      productName = line.slice("module ".length).trim().replace(/^"|"$/g, "");
      continue;
    }
    if (/^require\s*\($/.test(line)) {
      inRequire = true;
      continue;
    }
    if (inRequire && line === ")") {
      inRequire = false;
      continue;
    }
    const reqLine = line.startsWith("require ") ? line.slice("require ".length).trim() : inRequire ? line : "";
    if (!reqLine) continue;
    const isIndirect = /\/\/\s*indirect\b/.test(reqLine);
    const cleaned = reqLine.split("//")[0].trim();
    const parts = cleaned.split(/\s+/);
    if (parts.length < 2) continue;
    const modPath = parts[0].replace(/^"|"$/g, "");
    const version = parts[1].replace(/^v/, "");
    const key = `${modPath}@${version}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const purl = buildPurl("golang", modPath, version);
    deps.push({
      id: purl,
      name: modPath,
      version,
      ecosystem: "golang",
      purl,
      license: "UNKNOWN",
      scope: "prod",
      direct: !isIndirect
    });
  }
  if (deps.length === 0) {
    throw new ParseError("No require directives found in go.mod.");
  }
  return {
    format: "go.mod",
    sourceFilename: filename,
    productName,
    hasDependencyGraph: true,
    dependencies: deps
  };
}
function parseCycloneDx(json, filename) {
  const specVersion = typeof json.specVersion === "string" ? json.specVersion : "1.4";
  const metadata = json.metadata && typeof json.metadata === "object" ? json.metadata : {};
  const metaComp = metadata.component && typeof metadata.component === "object" ? metadata.component : {};
  const metaSupplier = metadata.supplier && typeof metadata.supplier === "object" ? metadata.supplier : void 0;
  let supplierName = typeof metaSupplier?.name === "string" ? metaSupplier.name : void 0;
  let supplierEmail;
  if (Array.isArray(metaSupplier?.contact) && metaSupplier.contact.length > 0) {
    const c0 = metaSupplier.contact[0];
    if (typeof c0?.email === "string") supplierEmail = c0.email;
  }
  if (!supplierName && Array.isArray(metadata.authors) && metadata.authors.length > 0) {
    const a0 = metadata.authors[0];
    if (typeof a0?.name === "string") supplierName = a0.name;
    if (typeof a0?.email === "string") supplierEmail = a0.email;
  }
  const depGraphMap = /* @__PURE__ */ new Map();
  const rawDeps = Array.isArray(json.dependencies) ? json.dependencies : [];
  for (const item of rawDeps) {
    if (!item || typeof item !== "object") continue;
    const obj = item;
    if (typeof obj.ref === "string") {
      depGraphMap.set(
        obj.ref,
        Array.isArray(obj.dependsOn) ? obj.dependsOn.filter((x) => typeof x === "string") : []
      );
    }
  }
  const rawComponents = Array.isArray(json.components) ? json.components : [];
  const deps = [];
  for (const comp of rawComponents) {
    if (!comp || typeof comp !== "object") continue;
    const c = comp;
    const name = typeof c.name === "string" ? c.name.trim() : "";
    const version = typeof c.version === "string" ? c.version.trim() : "unknown";
    if (!name) continue;
    const rawPurl = typeof c.purl === "string" && c.purl.trim() ? c.purl.trim() : "";
    const eco = ecosystemFromPurl(rawPurl);
    const purl = rawPurl || buildPurl(eco, name, version);
    const bomRef = typeof c["bom-ref"] === "string" ? c["bom-ref"] : purl;
    const hashes = [];
    if (Array.isArray(c.hashes)) {
      for (const h of c.hashes) {
        if (h && typeof h === "object") {
          const ho = h;
          if (typeof ho.alg === "string" && typeof ho.content === "string") {
            hashes.push({ alg: ho.alg, content: ho.content });
          }
        }
      }
    }
    const compSupplier = c.supplier && typeof c.supplier === "object" && typeof c.supplier.name === "string" ? String(c.supplier.name) : void 0;
    deps.push({
      id: bomRef,
      name,
      version,
      ecosystem: eco,
      purl,
      hadSourcePurl: Boolean(rawPurl),
      license: extractCdxLicense(c.licenses),
      scope: c.scope === "excluded" || c.scope === "optional" ? "dev" : "prod",
      supplier: compSupplier,
      hashes: hashes.length > 0 ? hashes : void 0,
      dependencies: depGraphMap.get(bomRef) || []
    });
  }
  if (deps.length === 0) {
    throw new ParseError("CycloneDX JSON contains zero components.");
  }
  return {
    format: "cyclonedx-json",
    specVersion,
    sourceFilename: filename,
    productName: typeof metaComp.name === "string" ? metaComp.name : void 0,
    productVersion: typeof metaComp.version === "string" ? metaComp.version : void 0,
    supplier: supplierName,
    supplierEmail,
    timestamp: typeof metadata.timestamp === "string" ? metadata.timestamp : void 0,
    hasDependencyGraph: rawDeps.length > 0,
    dependencies: deps
  };
}
function parseSpdx(json, filename) {
  const spdxVersion = typeof json.spdxVersion === "string" ? json.spdxVersion : "SPDX-2.3";
  const creationInfo = json.creationInfo && typeof json.creationInfo === "object" ? json.creationInfo : {};
  const creators = Array.isArray(creationInfo.creators) ? creationInfo.creators.filter((c) => typeof c === "string") : [];
  const orgCreator = creators.find((c) => c.startsWith("Organization:"))?.replace("Organization:", "").trim();
  const rels = Array.isArray(json.relationships) ? json.relationships : [];
  const depMap = /* @__PURE__ */ new Map();
  for (const r of rels) {
    if (!r || typeof r !== "object") continue;
    const ro = r;
    if (ro.relationshipType === "DEPENDS_ON" && typeof ro.spdxElementId === "string" && typeof ro.relatedSpdxElement === "string") {
      const list = depMap.get(ro.spdxElementId) || [];
      list.push(ro.relatedSpdxElement);
      depMap.set(ro.spdxElementId, list);
    }
  }
  const rawPkgs = Array.isArray(json.packages) ? json.packages : [];
  const deps = [];
  for (const pkg of rawPkgs) {
    if (!pkg || typeof pkg !== "object") continue;
    const p = pkg;
    const name = typeof p.name === "string" ? p.name.trim() : "";
    if (!name) continue;
    const version = typeof p.versionInfo === "string" && p.versionInfo.trim() ? p.versionInfo.trim() : "unknown";
    const spdxId = typeof p.SPDXID === "string" ? p.SPDXID : name;
    let rawPurl = "";
    if (Array.isArray(p.externalRefs)) {
      for (const ref of p.externalRefs) {
        if (ref && typeof ref === "object") {
          const ro = ref;
          if (ro.referenceType === "purl" && typeof ro.referenceLocator === "string") {
            rawPurl = ro.referenceLocator.trim();
            break;
          }
        }
      }
    }
    const eco = ecosystemFromPurl(rawPurl);
    const purl = rawPurl || buildPurl(eco, name, version);
    const hashes = [];
    if (Array.isArray(p.checksums)) {
      for (const cs of p.checksums) {
        if (cs && typeof cs === "object") {
          const co = cs;
          if (typeof co.algorithm === "string" && typeof co.checksumValue === "string") {
            hashes.push({ alg: co.algorithm.replace(/^SHA256$/i, "SHA-256"), content: co.checksumValue });
          }
        }
      }
    }
    const licRaw = normalizeLicense(p.licenseConcluded) !== "UNKNOWN" ? p.licenseConcluded : p.licenseDeclared;
    deps.push({
      id: spdxId,
      name,
      version,
      ecosystem: eco,
      purl,
      hadSourcePurl: Boolean(rawPurl),
      license: normalizeLicense(licRaw),
      scope: "prod",
      supplier: typeof p.supplier === "string" ? p.supplier.replace(/^Organization:\s*/i, "") : void 0,
      hashes: hashes.length > 0 ? hashes : void 0,
      dependencies: depMap.get(spdxId) || []
    });
  }
  if (deps.length === 0) {
    throw new ParseError("SPDX JSON contains zero packages.");
  }
  return {
    format: "spdx-json",
    specVersion: spdxVersion,
    sourceFilename: filename,
    productName: typeof json.name === "string" ? json.name : void 0,
    supplier: orgCreator,
    timestamp: typeof creationInfo.created === "string" ? creationInfo.created : void 0,
    hasDependencyGraph: rels.length > 0,
    dependencies: deps
  };
}
function detectFormat(content, filename = "") {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new ParseError("Empty input provided.", "EMPTY_INPUT");
  }
  const base = filename.split(/[/\\]/).pop()?.toLowerCase() || "";
  if (trimmed.startsWith("{")) {
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new ParseError("Invalid JSON syntax. Check for truncated or malformed JSON.");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new ParseError("JSON input must be an object.");
    }
    if (parsed.bomFormat === "CycloneDX") return "cyclonedx-json";
    if (typeof parsed.spdxVersion === "string" || parsed.SPDXID === "SPDXRef-DOCUMENT") return "spdx-json";
    if ("lockfileVersion" in parsed || "packages" in parsed || "dependencies" in parsed) {
      return "package-lock.json";
    }
    throw new ParseError(
      "Unrecognized JSON document. Expected package-lock.json, CycloneDX JSON, or SPDX JSON."
    );
  }
  if (base === "pnpm-lock.yaml" || /^lockfileVersion:\s*['"]?[569]/m.test(trimmed)) return "pnpm-lock.yaml";
  if (base === "yarn.lock" || /yarn lockfile v1/i.test(trimmed) || /__metadata:\s*\n\s+version:/m.test(trimmed)) {
    return "yarn.lock";
  }
  if (base === "go.mod" || /^module\s+\S+/m.test(trimmed)) return "go.mod";
  if (base === "cargo.lock") return "Cargo.lock";
  if (base === "poetry.lock") return "poetry.lock";
  if (base === "uv.lock") return "uv.lock";
  if (/^\[\[package\]\]/m.test(trimmed)) {
    if (/source\s*=\s*"registry\+https:\/\/github\.com\/rust-lang\/crates\.io-index"/m.test(trimmed) || /^\s*checksum\s*=\s*"[a-f0-9]{64}"/m.test(trimmed)) {
      return "Cargo.lock";
    }
    if (/^version\s*=\s*1\b/m.test(trimmed) && (/requires-python\s*=/m.test(trimmed) || /resolution-markers/m.test(trimmed) || /wheels\s*=\s*\[/m.test(trimmed))) {
      return "uv.lock";
    }
    return "poetry.lock";
  }
  if (base === "requirements.txt" || base.endsWith("-requirements.txt") || /^[A-Za-z0-9_.-]+(?:\[[^\]]+\])?\s*(?:==|~=|>=)\s*[0-9]/m.test(trimmed)) {
    return "requirements.txt";
  }
  throw new ParseError(
    "Unsupported or unrecognized format. Supported: package-lock.json, pnpm-lock.yaml, yarn.lock, requirements.txt, poetry.lock, uv.lock, Cargo.lock, go.mod, CycloneDX JSON, and SPDX JSON."
  );
}
function parseInput(content, filename = "") {
  const format = detectFormat(content, filename);
  const effectiveName = filename || format;
  switch (format) {
    case "package-lock.json":
      return parsePackageLock(content, effectiveName);
    case "pnpm-lock.yaml":
      return parsePnpmLock(content, effectiveName);
    case "yarn.lock":
      return parseYarnLock(content, effectiveName);
    case "requirements.txt":
      return parseRequirementsTxt(content, effectiveName);
    case "poetry.lock":
      return parseTomlLockfile(content, effectiveName, "poetry.lock", "pypi");
    case "uv.lock":
      return parseTomlLockfile(content, effectiveName, "uv.lock", "pypi");
    case "Cargo.lock":
      return parseTomlLockfile(content, effectiveName, "Cargo.lock", "cargo");
    case "go.mod":
      return parseGoMod(content, effectiveName);
    case "cyclonedx-json":
      return parseCycloneDx(JSON.parse(content), effectiveName);
    case "spdx-json":
      return parseSpdx(JSON.parse(content), effectiveName);
  }
}

// core/kev-snapshot.ts
var CISA_KEV_CVE_IDS = /* @__PURE__ */ new Set([
  "CVE-2021-44228",
  "CVE-2021-45046",
  "CVE-2021-3156",
  "CVE-2021-26855",
  "CVE-2022-0778",
  "CVE-2022-22965",
  "CVE-2022-26134",
  "CVE-2022-40684",
  "CVE-2022-41040",
  "CVE-2022-42889",
  "CVE-2023-0286",
  "CVE-2023-20198",
  "CVE-2023-22515",
  "CVE-2023-23397",
  "CVE-2023-26360",
  "CVE-2023-27997",
  "CVE-2023-29357",
  "CVE-2023-32681",
  "CVE-2023-34362",
  "CVE-2023-3519",
  "CVE-2023-36884",
  "CVE-2023-38545",
  "CVE-2023-42793",
  "CVE-2023-44487",
  "CVE-2023-45803",
  "CVE-2023-46604",
  "CVE-2023-46747",
  "CVE-2023-4863",
  "CVE-2023-4966",
  "CVE-2023-7028",
  "CVE-2024-0012",
  "CVE-2024-1709",
  "CVE-2024-20353",
  "CVE-2024-21626",
  "CVE-2024-21887",
  "CVE-2024-23897",
  "CVE-2024-24919",
  "CVE-2024-27198",
  "CVE-2024-28995",
  "CVE-2024-3094",
  "CVE-2024-3400",
  "CVE-2024-38077",
  "CVE-2024-38812",
  "CVE-2024-40711",
  "CVE-2024-4577",
  "CVE-2024-47575",
  "CVE-2024-50623",
  "CVE-2024-6387",
  "CVE-2025-0282",
  "CVE-2025-24813",
  "CVE-2025-31324",
  "CVE-2025-32433"
]);
function compareSemver(a, b) {
  const pa = normalizeVersionParts(a);
  const pb = normalizeVersionParts(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const na = pa[i] ?? 0;
    const nb = pb[i] ?? 0;
    if (na !== nb) return na < nb ? -1 : 1;
  }
  return 0;
}
function normalizeVersionParts(v) {
  const cleaned = v.trim().replace(/^v/i, "").split(/[-+]/)[0] || "0";
  return cleaned.split(".").map((part) => {
    const m = part.match(/^\d+/);
    return m ? Number.parseInt(m[0], 10) : 0;
  });
}
var OFFLINE_KEV_PACKAGE_RULES = [
  {
    ecosystem: "pypi",
    packageName: "urllib3",
    cve: "CVE-2023-45803",
    fixedVersion: "1.26.18",
    affectedCheck: (v) => compareSemver(v, "1.26.18") < 0 || compareSemver(v, "2.0.0") >= 0 && compareSemver(v, "2.0.7") < 0,
    summary: "urllib3 does not strip request body or sensitive headers on cross-origin HTTP 303 redirects (Article 14 KEV triage alert)."
  },
  {
    ecosystem: "golang",
    packageName: "golang.org/x/net",
    cve: "CVE-2023-44487",
    fixedVersion: "0.17.0",
    affectedCheck: (v) => compareSemver(v, "0.17.0") < 0,
    summary: "HTTP/2 Rapid Reset denial-of-service in golang.org/x/net/http2 (CISA KEV actively exploited)."
  },
  {
    ecosystem: "golang",
    packageName: "google.golang.org/grpc",
    cve: "CVE-2023-44487",
    fixedVersion: "1.56.3",
    affectedCheck: (v) => compareSemver(v, "1.56.3") < 0,
    summary: "HTTP/2 Rapid Reset denial-of-service in google.golang.org/grpc (CISA KEV actively exploited)."
  },
  {
    ecosystem: "cargo",
    packageName: "h2",
    cve: "CVE-2023-44487",
    fixedVersion: "0.3.22",
    affectedCheck: (v) => compareSemver(v, "0.3.22") < 0,
    summary: "HTTP/2 Rapid Reset denial-of-service in Rust h2 crate (CISA KEV actively exploited)."
  }
];
function isCisaKev(cveOrAlias) {
  return CISA_KEV_CVE_IDS.has(cveOrAlias.trim().toUpperCase());
}
function matchOfflineKevPackages(deps) {
  const findings = [];
  for (const dep of deps) {
    if (!dep.version || dep.version === "unknown") continue;
    const normName = dep.name.toLowerCase();
    for (const rule of OFFLINE_KEV_PACKAGE_RULES) {
      if (rule.ecosystem === dep.ecosystem && rule.packageName.toLowerCase() === normName) {
        if (rule.affectedCheck(dep.version)) {
          findings.push({
            id: rule.cve,
            aliases: [rule.cve],
            cve: rule.cve,
            packageName: dep.name,
            packageVersion: dep.version,
            purl: dep.purl,
            severity: "CRITICAL",
            isKev: true,
            summary: rule.summary,
            source: "kev-offline",
            fixedVersion: rule.fixedVersion
          });
        }
      }
    }
  }
  return findings;
}

// core/osv.ts
var OSV_BATCH_URL = "https://api.osv.dev/v1/querybatch";
var BATCH_SIZE = 100;
function mapSeverity(v, isKev) {
  if (isKev) return "CRITICAL";
  const dbSev = (v.database_specific?.severity || "").toUpperCase();
  if (dbSev === "CRITICAL") return "CRITICAL";
  if (dbSev === "HIGH") return "HIGH";
  if (dbSev === "MODERATE" || dbSev === "MEDIUM") return "MEDIUM";
  if (dbSev === "LOW") return "LOW";
  return "HIGH";
}
function extractCve(v) {
  if (v.id && /^CVE-\d{4}-\d+/i.test(v.id)) return v.id.toUpperCase();
  for (const a of v.aliases || []) {
    if (/^CVE-\d{4}-\d+/i.test(a)) return a.toUpperCase();
  }
  return void 0;
}
async function queryOsvBatch(dependencies, options = {}) {
  if (options.offline) {
    return { status: "skipped", findings: [] };
  }
  const queryable = dependencies.filter(
    (d) => d.purl && d.version && d.version !== "unknown" && d.ecosystem !== "generic"
  );
  if (queryable.length === 0) {
    return { status: "ok", findings: [] };
  }
  const maxPackages = options.maxPackages ?? 300;
  const slice = queryable.slice(0, maxPackages);
  const timeoutMs = options.timeoutMs ?? 4e3;
  const fetchFn = options.fetchImpl ?? fetch;
  const findings = [];
  let degraded = false;
  let warning;
  if (queryable.length > maxPackages) {
    warning = `Checked first ${maxPackages} of ${queryable.length} packages against OSV.dev (run cragate-cli locally for unlimited batch size).`;
  }
  for (let offset = 0; offset < slice.length; offset += BATCH_SIZE) {
    const batch = slice.slice(offset, offset + BATCH_SIZE);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchFn(OSV_BATCH_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          queries: batch.map((dep) => ({ package: { purl: dep.purl } }))
        }),
        signal: controller.signal
      });
      if (!res.ok) {
        degraded = true;
        warning = `OSV.dev returned HTTP ${res.status}; offline BSI rules and CISA KEV snapshot completed.`;
        break;
      }
      const data = await res.json();
      const results = Array.isArray(data?.results) ? data.results : [];
      for (let i = 0; i < batch.length; i++) {
        const dep = batch[i];
        const vulns = results[i]?.vulns;
        if (!Array.isArray(vulns)) continue;
        for (const v of vulns) {
          if (!v || typeof v.id !== "string") continue;
          const aliases = Array.isArray(v.aliases) ? v.aliases : [];
          const cve = extractCve(v);
          const allIds = [v.id, ...aliases];
          const kevMatch = allIds.some((id) => isCisaKev(id));
          findings.push({
            id: v.id,
            aliases,
            cve,
            packageName: dep.name,
            packageVersion: dep.version,
            purl: dep.purl,
            severity: mapSeverity(v, kevMatch),
            isKev: kevMatch,
            summary: v.summary || `OSV advisory ${v.id} affecting ${dep.name}@${dep.version}`,
            source: "osv"
          });
        }
      }
    } catch {
      degraded = true;
      warning = "OSV.dev lookup timed out or returned a network error; offline BSI rules and CISA KEV snapshot completed.";
      break;
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    status: degraded ? "degraded" : "ok",
    findings,
    warning
  };
}

// core/rules.ts
var PERMISSIVE_TOKENS = /* @__PURE__ */ new Set([
  "MIT",
  "APACHE-2.0",
  "BSD-2-CLAUSE",
  "BSD-3-CLAUSE",
  "ISC",
  "0BSD",
  "UNLICENSE",
  "CC0-1.0",
  "ZLIB",
  "PYTHON-2.0",
  "PSF-2.0",
  "BLUEOAK-1.0.0",
  "WTFPL",
  "ARTISTIC-2.0",
  "BSL-1.0",
  "UNICODE-DFS-2016",
  "UNICODE-3.0",
  "CC-BY-4.0"
]);
var WEAK_COPYLEFT_PATTERNS = [
  /\bMPL-?2\.0\b/i,
  /\bLGPL/i,
  /\bEPL-?2\.0\b/i,
  /\bCDDL/i,
  /\bCPL-?1\.0\b/i
];
var STRONG_COPYLEFT_PATTERNS = [
  /\bAGPL/i,
  /\bGPL-?[23]/i,
  /\bGPL\b/i,
  /\bSSPL/i,
  /\bEUPL/i
];
function classifyLicense(licenseExpr) {
  const clean = (licenseExpr || "").trim();
  if (!clean || /^UNKNOWN$/i.test(clean) || /^NOASSERTION$/i.test(clean)) {
    return "Unknown";
  }
  if (STRONG_COPYLEFT_PATTERNS.some((re) => re.test(clean))) return "Strong Copyleft";
  if (WEAK_COPYLEFT_PATTERNS.some((re) => re.test(clean))) return "Weak Copyleft";
  const tokens = clean.replace(/[()]/g, " ").split(/\s+(?:AND|OR|WITH)\s+|\s*\/\s*|\s*,\s*/i).map((t) => t.trim().toUpperCase()).filter(Boolean);
  if (tokens.length > 0 && tokens.every((t) => PERMISSIVE_TOKENS.has(t))) {
    return "Permissive";
  }
  return "Unknown";
}
function evaluateLicenseHygiene(deps) {
  const prod = deps.filter((d) => d.scope === "prod");
  const groups = {
    Permissive: [],
    "Weak Copyleft": [],
    "Strong Copyleft": [],
    Unknown: []
  };
  for (const dep of prod) {
    const cat = classifyLicense(dep.license);
    groups[cat].push(`${dep.name}@${dep.version}`);
  }
  const buckets = [
    {
      category: "Permissive",
      count: groups.Permissive.length,
      status: "PASS",
      packages: groups.Permissive.slice(0, 12)
    },
    {
      category: "Weak Copyleft",
      count: groups["Weak Copyleft"].length,
      status: groups["Weak Copyleft"].length > 0 ? "WARN" : "PASS",
      packages: groups["Weak Copyleft"].slice(0, 12)
    },
    {
      category: "Strong Copyleft",
      count: groups["Strong Copyleft"].length,
      status: groups["Strong Copyleft"].length > 0 ? "FAIL" : "PASS",
      packages: groups["Strong Copyleft"].slice(0, 12)
    },
    {
      category: "Unknown",
      count: groups.Unknown.length,
      status: groups.Unknown.length === 0 ? "PASS" : prod.length > 0 && groups.Unknown.length / prod.length > 0.5 ? "WARN" : "WARN",
      packages: groups.Unknown.slice(0, 12)
    }
  ];
  let earned = 15;
  if (groups["Strong Copyleft"].length > 0) earned -= 5;
  if (groups["Weak Copyleft"].length > 0) earned -= 2;
  if (groups.Unknown.length > 0) {
    earned -= Math.min(8, Math.ceil(groups.Unknown.length / Math.max(1, prod.length) * 8));
  }
  earned = Math.max(0, earned);
  let status = "PASS";
  if (groups["Strong Copyleft"].length > 0 || earned < 8) status = "FAIL";
  else if (groups["Weak Copyleft"].length > 0 || groups.Unknown.length > 0) status = "WARN";
  const summary = groups["Strong Copyleft"].length > 0 ? `${groups["Strong Copyleft"].length} strong copyleft, ${groups.Unknown.length} UNKNOWN prod licenses` : groups.Unknown.length > 0 ? `${groups.Unknown.length} prod package${groups.Unknown.length === 1 ? "" : "s"} with UNKNOWN license` : groups["Weak Copyleft"].length > 0 ? `${groups["Weak Copyleft"].length} weak copyleft prod package(s)` : `All ${prod.length} production dependencies declare permissive licenses`;
  return { buckets, earned, status, summary };
}
function evaluateBsiChecks(parsed, config, licenseBuckets) {
  const deps = parsed.dependencies;
  const total = Math.max(1, deps.length);
  const checks = [];
  if (parsed.format === "cyclonedx-json" && parsed.specVersion === "1.6") {
    checks.push({
      id: "BSI-01",
      title: "SBOM Specification Version",
      standard: "BSI TR-03183-2",
      status: "PASS",
      field: "specVersion",
      finding: "CycloneDX 1.6 satisfies BSI TR-03183-2 v2.1.0 schema baseline."
    });
  } else if (parsed.format === "spdx-json" && parsed.specVersion?.includes("2.3")) {
    checks.push({
      id: "BSI-01",
      title: "SBOM Specification Version",
      standard: "BSI TR-03183-2",
      status: "PASS",
      field: "spdxVersion",
      finding: `${parsed.specVersion} accepted under BSI TR-03183-2 v2.1.0.`
    });
  } else if (parsed.format === "cyclonedx-json") {
    checks.push({
      id: "BSI-01",
      title: "SBOM Specification Version",
      standard: "BSI TR-03183-2",
      status: "WARN",
      field: "specVersion",
      finding: `Legacy CycloneDX ${parsed.specVersion || "1.4"} detected; BSI TR-03183-2 v2.1.0 recommends CycloneDX 1.6 (upgraded automatically in Pro pack).`
    });
  } else {
    checks.push({
      id: "BSI-01",
      title: "SBOM Specification Version",
      standard: "BSI TR-03183-2",
      status: "WARN",
      field: "specVersion",
      finding: `Parsed raw lockfile (${parsed.format}); export CycloneDX 1.6 SBOM via Pro pack for BSI TR-03183-2 v2.1.0.`
    });
  }
  const supplierName = config.manufacturerName || parsed.supplier;
  const supplierEmail = config.securityContact || parsed.supplierEmail;
  if (supplierName && supplierEmail) {
    checks.push({
      id: "BSI-02",
      title: "Creator & Supplier Identity",
      standard: "BSI TR-03183-2",
      status: "PASS",
      field: "metadata.supplier",
      finding: `Supplier ${supplierName} (${supplierEmail}) declared.`
    });
  } else if (supplierName || supplierEmail) {
    checks.push({
      id: "BSI-02",
      title: "Creator & Supplier Identity",
      standard: "BSI TR-03183-2",
      status: "WARN",
      field: "metadata.supplier",
      finding: `Partial creator identity (${supplierName || "missing name"} / ${supplierEmail || "missing email"}); complete cra.config.json.`
    });
  } else {
    checks.push({
      id: "BSI-02",
      title: "Creator & Supplier Identity",
      standard: "BSI TR-03183-2",
      status: "FAIL",
      field: "metadata.supplier",
      finding: "Missing supplier name and security contact email (required by BSI TR-03183-2 \xA75.1)."
    });
  }
  const hasIsoTimestamp = typeof parsed.timestamp === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(parsed.timestamp);
  checks.push({
    id: "BSI-03",
    title: "Creation Timestamp (ISO-8601)",
    standard: "BSI TR-03183-2",
    status: hasIsoTimestamp ? "PASS" : "WARN",
    field: "metadata.timestamp",
    finding: hasIsoTimestamp ? `Valid ISO-8601 timestamp (${parsed.timestamp}).` : "No SBOM creation timestamp in input; CRAGate stamps UTC ISO-8601 on pack generation."
  });
  const unpinned = deps.filter((d) => !d.version || d.version === "unknown");
  checks.push({
    id: "BSI-04",
    title: "Component Name & Pinned Version",
    standard: "NTIA",
    status: unpinned.length === 0 ? "PASS" : unpinned.length <= 2 ? "WARN" : "FAIL",
    field: "components[].version",
    finding: unpinned.length === 0 ? `All ${deps.length} components have pinned names and versions.` : `${unpinned.length} component(s) lack pinned versions (${unpinned.slice(0, 3).map((d) => d.name).join(", ")}).`
  });
  const missingSourcePurls = parsed.format === "cyclonedx-json" || parsed.format === "spdx-json" ? deps.filter((d) => d.hadSourcePurl === false) : [];
  checks.push({
    id: "BSI-05",
    title: "Unique Identifiers (PURL)",
    standard: "BSI TR-03183-2",
    status: missingSourcePurls.length === 0 ? "PASS" : missingSourcePurls.length < deps.length ? "WARN" : "FAIL",
    field: "components[].purl",
    finding: missingSourcePurls.length === 0 ? `All ${deps.length} components carry valid Package URLs (PURL).` : `${missingSourcePurls.length} of ${deps.length} SBOM components are missing source PURL fields.`
  });
  const hashedCount = deps.filter((d) => (d.hashes?.length ?? 0) > 0).length;
  const hashRatio = hashedCount / total;
  checks.push({
    id: "BSI-06",
    title: "Cryptographic Component Hashes",
    standard: "BSI TR-03183-2",
    status: hashRatio >= 0.8 ? "PASS" : hashRatio > 0 ? "WARN" : "FAIL",
    field: "components[].hashes",
    finding: hashedCount === deps.length ? `All ${deps.length} components include cryptographic integrity hashes.` : `${hashedCount}/${deps.length} components carry SHA-256/SHA-512 hashes (BSI TR-03183-2 additional field).`
  });
  checks.push({
    id: "BSI-07",
    title: "Dependency Relationship Graph",
    standard: "NTIA",
    status: parsed.hasDependencyGraph ? "PASS" : "WARN",
    field: "dependencies[]",
    finding: parsed.hasDependencyGraph ? "Dependency graph edges present for transitive traceability." : "Flat dependency list detected without transitive relationship edges."
  });
  const unknownBucket = licenseBuckets.find((b) => b.category === "Unknown");
  const strongBucket = licenseBuckets.find((b) => b.category === "Strong Copyleft");
  const unknownCount = unknownBucket?.count ?? 0;
  const strongCount = strongBucket?.count ?? 0;
  checks.push({
    id: "BSI-08",
    title: "Component License Expressions",
    standard: "BSI TR-03183-2",
    status: strongCount > 0 ? "FAIL" : unknownCount === 0 ? "PASS" : "WARN",
    field: "components[].licenses",
    finding: strongCount > 0 ? `${strongCount} strong copyleft and ${unknownCount} UNKNOWN production licenses require review.` : unknownCount === 0 ? "All production components declare recognized license expressions." : `${unknownCount} production component(s) have UNKNOWN license declarations.`
  });
  const weights = {
    "BSI-01": 5,
    "BSI-02": 5,
    "BSI-03": 3,
    "BSI-04": 5,
    "BSI-05": 5,
    "BSI-06": 4,
    "BSI-07": 4,
    "BSI-08": 4
  };
  let earnedRaw = 0;
  for (const c of checks) {
    const w = weights[c.id] ?? 4;
    if (c.status === "PASS") earnedRaw += w;
    else if (c.status === "WARN") earnedRaw += Math.round(w * 0.55);
  }
  const earned = Math.min(35, Math.max(0, earnedRaw));
  const failCount = checks.filter((c) => c.status === "FAIL").length;
  const warnCount = checks.filter((c) => c.status === "WARN").length;
  const status = failCount > 0 ? "FAIL" : warnCount > 0 ? "WARN" : "PASS";
  const summary = failCount > 0 ? `${failCount} BSI/NTIA failure(s), ${warnCount} warning(s)` : warnCount > 0 ? `${checks.length - warnCount}/${checks.length} checks passed (${warnCount} warning${warnCount === 1 ? "" : "s"})` : `All ${checks.length} BSI TR-03183-2 & NTIA checks passed`;
  return { checks, earned, status, summary };
}
function evaluateAnnexViiMetadata(parsed, config) {
  let earned = 4;
  if (config.manufacturerName || parsed.supplier) earned += 4;
  if (config.manufacturerAddress) earned += 3;
  if (config.securityContact || parsed.supplierEmail) earned += 3;
  if (config.productName || parsed.productName) earned += 2;
  if (config.productVersion || parsed.productVersion) earned += 2;
  if (typeof config.supportPeriodMonths === "number" && config.supportPeriodMonths > 0) {
    earned += 2;
  }
  earned = Math.min(20, earned);
  const status = earned >= 16 ? "PASS" : earned >= 10 ? "WARN" : "FAIL";
  const missing = [];
  if (!config.manufacturerName && !parsed.supplier) missing.push("manufacturerName");
  if (!config.manufacturerAddress) missing.push("manufacturerAddress");
  if (!config.securityContact && !parsed.supplierEmail) missing.push("securityContact");
  if (!config.supportPeriodMonths) missing.push("supportPeriodMonths");
  const summary = missing.length === 0 ? "Manufacturer identity, CVD contact, and support period configured" : `Add cra.config.json (${missing.slice(0, 2).join(", ")}) for full DoC & Annex II`;
  return { earned, status, summary };
}
function buildAnnexViiManifest(smeSimplified = false) {
  return [
    {
      filename: "ANNEX_VII_TECHNICAL_FILE.md",
      mapping: smeSimplified ? "Reg. (EU) 2024/2847 Art. 33(5) SME Simplified" : "Reg. (EU) 2024/2847 Annex VII \xA7\xA71-7",
      modeNote: smeSimplified ? "SME MODE \u2014 Condensed micro/small enterprise layout" : "Standard structure (supports --sme-simplified)"
    },
    {
      filename: "ANNEX_VII_TECHNICAL_FILE.html",
      mapping: "Annex VII print / archive copy",
      modeNote: "Self-contained A4 print CSS, SHA-256 checksums, RDG \xA7 2 header"
    },
    {
      filename: "ANNEX_I_TRACEABILITY_MATRIX.md",
      mapping: "Annex I Part I & Part II",
      modeNote: "Explicit [AUTO-EVIDENCE] vs [MANUAL-ATTESTATION REQUIRED] tags"
    },
    {
      filename: "ANNEX_V_DECLARATION_OF_CONFORMITY.md",
      mapping: "Annex V EU Declaration of Conformity",
      modeNote: "Pre-filled draft from cra.config.json with signature block"
    },
    {
      filename: "ANNEX_II_USER_SECURITY_INFO.md",
      mapping: "Annex II User Security Information",
      modeNote: "Support period, CVD security contact, SBOM availability reference"
    },
    {
      filename: "ARTICLE_14_ENISA_INCIDENT_RUNBOOK.md",
      mapping: "Article 14 (24h / 72h / 14-day)",
      modeNote: "Operational escalation checklist pre-filled with live KEV/OSV triage"
    },
    {
      filename: "sbom.cdx.json + vex.openvex.json",
      mapping: "BSI TR-03183-2 v2.1.0 + OpenVEX 0.2.0",
      modeNote: "Upgraded CycloneDX 1.6 SBOM plus VEX triage stub for flagged CVEs"
    },
    {
      filename: "THIRD_PARTY_NOTICES.md",
      mapping: "Third-party component attribution",
      modeNote: "Deduplicated production licenses flagging UNKNOWN and copyleft packages"
    }
  ];
}
async function scanInput(content, options = {}) {
  const start = Date.now();
  const parsed = parseInput(content, options.filename || "");
  const config = {
    ...options.config || {},
    smeSimplified: options.smeSimplified ?? options.config?.smeSimplified ?? false
  };
  const offlineKevs = matchOfflineKevPackages(parsed.dependencies);
  const osvResult = await queryOsvBatch(parsed.dependencies, {
    offline: options.offline,
    maxPackages: options.maxPackages,
    timeoutMs: options.timeoutMs,
    fetchImpl: options.fetchImpl
  });
  const vulnMap = /* @__PURE__ */ new Map();
  for (const f of [...offlineKevs, ...osvResult.findings]) {
    const dedupeKey = `${f.purl}::${f.cve || f.id}`;
    const existing = vulnMap.get(dedupeKey);
    if (!existing) {
      vulnMap.set(dedupeKey, f);
    } else if (f.isKev && !existing.isKev) {
      vulnMap.set(dedupeKey, { ...existing, isKev: true, severity: "CRITICAL" });
    }
  }
  const vulnerabilities = [...vulnMap.values()].sort((a, b) => {
    if (a.isKev !== b.isKev) return a.isKev ? -1 : 1;
    return a.packageName.localeCompare(b.packageName);
  });
  const kevCount = vulnerabilities.filter((v) => v.isKev).length;
  const osvCount = vulnerabilities.filter((v) => v.source === "osv").length;
  let art14Earned = 30;
  for (const v of vulnerabilities) {
    if (v.isKev) art14Earned -= 20;
    else if (v.severity === "CRITICAL" || v.severity === "HIGH") art14Earned -= 4;
    else art14Earned -= 2;
  }
  art14Earned = Math.max(0, art14Earned);
  const art14Status = kevCount > 0 ? "KEV-24H" : vulnerabilities.length > 0 ? "WARN" : "PASS";
  const art14Summary = kevCount > 0 ? `${kevCount} active CISA KEV match${kevCount === 1 ? "" : "es"} (24h ENISA triage required)` : vulnerabilities.length > 0 ? `0 CISA KEV matches, ${vulnerabilities.length} OSV advisory(ies) to triage` : `0 CISA KEV matches, 0 OSV advisories`;
  const lic = evaluateLicenseHygiene(parsed.dependencies);
  const bsi = evaluateBsiChecks(parsed, config, lic.buckets);
  const annex = evaluateAnnexViiMetadata(parsed, config);
  const subScores = [
    { key: "bsi", label: "BSI TR-03183-2", earned: bsi.earned, max: 35, status: bsi.status, summary: bsi.summary },
    { key: "art14", label: "Art. 14 KEV / OSV", earned: art14Earned, max: 30, status: art14Status, summary: art14Summary },
    { key: "license", label: "License Hygiene", earned: lic.earned, max: 15, status: lic.status, summary: lic.summary },
    { key: "annex7", label: "Annex VII Metadata", earned: annex.earned, max: 20, status: annex.status, summary: annex.summary }
  ];
  const score = subScores.reduce((acc, s) => acc + s.earned, 0);
  let status = "PASS";
  if (kevCount > 0) status = "KEV-24H";
  else if (score < 60 || subScores.some((s) => s.status === "FAIL")) status = "FAIL";
  else if (score < 80 || subScores.some((s) => s.status === "WARN")) status = "WARN";
  const prodPackages = parsed.dependencies.filter((d) => d.scope === "prod").length;
  const devPackages = parsed.dependencies.length - prodPackages;
  const scannedAt = (options.now ?? /* @__PURE__ */ new Date()).toISOString();
  return {
    version: CRAGATE_VERSION,
    scannedAt,
    durationMs: Math.max(1, Date.now() - start),
    format: parsed.format,
    sourceFilename: parsed.sourceFilename,
    totalPackages: parsed.dependencies.length,
    prodPackages,
    devPackages,
    score,
    status,
    subScores,
    osvStatus: osvResult.status,
    osvWarning: osvResult.warning,
    kevCount,
    osvCount,
    vulnerabilities,
    bsiChecks: bsi.checks,
    licenseBuckets: lic.buckets,
    annexViiManifest: buildAnnexViiManifest(Boolean(config.smeSimplified)),
    parsed,
    config
  };
}

// core/license.ts
var CRAGATE_PUBLIC_KEY_SPKI_B64 = "MCowBQYDK2VwAyEA2T8H2y6U4XThfbAVzmscn9mvvY+rTf1jiQTA7qR4Gs4=";
var TOKEN_PREFIX = "CRAG1";
var TOKEN_REGEX = /^CRAG1\.([A-Za-z0-9_-]{12,512})\.([A-Za-z0-9_-]{80,120})$/;
function base64ToBytes(b64) {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}
function base64UrlToBytes(b64url) {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - b64url.length % 4) % 4);
  return base64ToBytes(padded);
}
async function sha256Hex(input) {
  const data = typeof input === "string" ? new TextEncoder().encode(input) : input;
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function verifyLicenseKey(rawToken, overridePublicKeySpkiB64) {
  const token = (rawToken || "").trim();
  const match = token.match(TOKEN_REGEX);
  if (!match) {
    return {
      valid: false,
      error: "Malformed CRAG1 license key format. Expected CRAG1.<payload>.<signature>."
    };
  }
  const [, payloadB64Url, sigB64Url] = match;
  let payload;
  try {
    const jsonStr = new TextDecoder().decode(base64UrlToBytes(payloadB64Url));
    payload = JSON.parse(jsonStr);
  } catch {
    return { valid: false, error: "Invalid base64url JSON payload in CRAG1 license key." };
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { valid: false, error: "Invalid CRAG1 payload structure." };
  }
  const obj = payload;
  if (obj.v !== 1 || obj.tier !== "pro" || typeof obj.oid !== "string" || obj.oid.length < 4 || typeof obj.iat !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(obj.iat)) {
    return { valid: false, error: "Unsupported or incomplete CRAG1 payload claims." };
  }
  try {
    const spkiBytes = base64ToBytes((overridePublicKeySpkiB64 || CRAGATE_PUBLIC_KEY_SPKI_B64).trim());
    const publicKey = await crypto.subtle.importKey(
      "spki",
      spkiBytes,
      { name: "Ed25519" },
      false,
      ["verify"]
    );
    const sigBytes = base64UrlToBytes(sigB64Url);
    const signingInput = new TextEncoder().encode(`${TOKEN_PREFIX}.${payloadB64Url}`);
    const verified = await crypto.subtle.verify(
      "Ed25519",
      publicKey,
      sigBytes,
      signingInput
    );
    if (!verified) {
      return { valid: false, error: "Ed25519 signature verification failed." };
    }
    return {
      valid: true,
      payload: {
        v: 1,
        tier: "pro",
        oid: obj.oid,
        iat: obj.iat
      }
    };
  } catch {
    return { valid: false, error: "Unable to verify Ed25519 license signature." };
  }
}

// core/zip.ts
var CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 3988292384 ^ c >>> 1 : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();
function crc32(bytes) {
  let crc = 4294967295;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 255] ^ crc >>> 8;
  }
  return (crc ^ 4294967295) >>> 0;
}
var DOS_TIME = 0;
var DOS_DATE = 2026 - 1980 << 9 | 12 << 5 | 17;
function createZipArchive(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = typeof entry.data === "string" ? encoder.encode(entry.data) : entry.data;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 67324752, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 2048, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, DOS_TIME, true);
    lv.setUint16(12, DOS_DATE, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);
    localParts.push(localHeader, dataBytes);
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 33639248, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 2048, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, DOS_TIME, true);
    cv.setUint16(14, DOS_DATE, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);
    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }
  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 101010256, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);
  const totalSize = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalSize);
  let cursor = 0;
  for (const part of localParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  output.set(eocd, cursor);
  return output;
}

// core/pack.ts
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function slugVersion(raw) {
  const clean = (raw || "0.0.0").trim().replace(/[^A-Za-z0-9._-]+/g, "-");
  return clean || "0.0.0";
}
function resolveMeta(report, cfg) {
  return {
    productName: cfg.productName || report.parsed.productName || "[MANUAL-ATTESTATION REQUIRED: Product Name]",
    productVersion: cfg.productVersion || report.parsed.productVersion || "0.0.0",
    manufacturerName: cfg.manufacturerName || report.parsed.supplier || "[MANUAL-ATTESTATION REQUIRED: Legal Entity Name]",
    manufacturerAddress: cfg.manufacturerAddress || "[MANUAL-ATTESTATION REQUIRED: Registered Postal Address]",
    securityContact: cfg.securityContact || report.parsed.supplierEmail || "[MANUAL-ATTESTATION REQUIRED: CVD Security Email/URL]",
    supportPeriodMonths: cfg.supportPeriodMonths ?? 60,
    hasExplicitManufacturer: Boolean(cfg.manufacturerName || report.parsed.supplier),
    hasExplicitAddress: Boolean(cfg.manufacturerAddress),
    hasExplicitContact: Boolean(cfg.securityContact || report.parsed.supplierEmail)
  };
}
async function buildCycloneDx16(report, cfg) {
  const meta = resolveMeta(report, cfg);
  const seed = `${meta.productName}@${meta.productVersion}:${report.sourceFilename}:${report.totalPackages}`;
  const hashHex = await sha256Hex(seed);
  const uuid = `${hashHex.slice(0, 8)}-${hashHex.slice(8, 12)}-4${hashHex.slice(13, 16)}-a${hashHex.slice(17, 20)}-${hashHex.slice(20, 32)}`;
  const rootRef = `pkg:generic/${encodeURIComponent(meta.productName)}@${encodeURIComponent(meta.productVersion)}`;
  const components = report.parsed.dependencies.map((dep) => {
    const comp = {
      type: "library",
      "bom-ref": dep.purl,
      name: dep.name,
      version: dep.version,
      purl: dep.purl,
      scope: dep.scope === "dev" ? "optional" : "required"
    };
    if (dep.supplier) {
      comp.supplier = { name: dep.supplier };
    }
    if (dep.hashes && dep.hashes.length > 0) {
      comp.hashes = dep.hashes;
    }
    if (dep.license && dep.license !== "UNKNOWN") {
      comp.licenses = [{ expression: dep.license }];
    }
    return comp;
  });
  const nameToPurl = /* @__PURE__ */ new Map();
  for (const dep of report.parsed.dependencies) {
    if (!nameToPurl.has(dep.name)) nameToPurl.set(dep.name, dep.purl);
    nameToPurl.set(dep.id, dep.purl);
  }
  const rootDependsOn = report.parsed.dependencies.filter((d) => d.direct !== false).map((d) => d.purl);
  const dependencies = [
    { ref: rootRef, dependsOn: rootDependsOn.length > 0 ? rootDependsOn : report.parsed.dependencies.map((d) => d.purl) },
    ...report.parsed.dependencies.map((dep) => ({
      ref: dep.purl,
      dependsOn: (dep.dependencies || []).map((ref) => nameToPurl.get(ref)).filter((x) => Boolean(x))
    }))
  ];
  const bom = {
    $schema: "http://cyclonedx.org/schema/bom-1.6.schema.json",
    bomFormat: "CycloneDX",
    specVersion: "1.6",
    serialNumber: `urn:uuid:${uuid}`,
    version: 1,
    metadata: {
      timestamp: report.scannedAt,
      tools: {
        components: [
          {
            type: "application",
            name: "CRAGate",
            version: CRAGATE_VERSION,
            supplier: {
              name: "techrelis Sp. z o.o.",
              contact: [{ email: "mikolaj@techrelis.com" }]
            }
          }
        ]
      },
      supplier: {
        name: meta.manufacturerName,
        contact: [{ email: meta.securityContact }]
      },
      component: {
        type: "application",
        "bom-ref": rootRef,
        name: meta.productName,
        version: meta.productVersion,
        purl: rootRef
      }
    },
    components,
    dependencies
  };
  return JSON.stringify(bom, null, 2) + "\n";
}
function buildOpenVex020(report, cfg) {
  const meta = resolveMeta(report, cfg);
  const rootProduct = `pkg:generic/${encodeURIComponent(meta.productName)}@${encodeURIComponent(meta.productVersion)}`;
  const statements = report.vulnerabilities.map((v) => ({
    vulnerability: {
      name: v.cve || v.id,
      aliases: v.aliases,
      description: v.summary
    },
    timestamp: report.scannedAt,
    products: [
      {
        "@id": rootProduct,
        subcomponents: [{ "@id": v.purl }]
      }
    ],
    status: "under_investigation",
    status_notes: v.isKev ? "Active CISA KEV match detected at build time. Verify exposure immediately under EU CRA Article 14 (24h early warning window if actively exploited in EU-placed product)." : "OSV advisory detected at build time. Engineering triage required before release sign-off."
  }));
  const vex = {
    "@context": "https://openvex.dev/ns/v0.2.0",
    "@id": `https://cragate.techrelis.com/vex/${slugVersion(meta.productVersion)}/${report.scannedAt.slice(0, 10)}`,
    author: meta.manufacturerName,
    role: "Manufacturer Security Triage (Draft generated deterministically by CRAGate)",
    timestamp: report.scannedAt,
    version: 1,
    statements
  };
  return JSON.stringify(vex, null, 2) + "\n";
}
function buildAnnexViiMarkdown(report, cfg, smeSimplified, licenseOid) {
  const meta = resolveMeta(report, cfg);
  const bsiPass = report.bsiChecks.filter((c) => c.status === "PASS").length;
  const headerTitle = smeSimplified ? "# ANNEX_VII_TECHNICAL_FILE.md (Article 33(5) Simplified \u2014 Micro & Small Enterprises)" : "# ANNEX_VII_TECHNICAL_FILE.md (Standard \u2014 Reg. (EU) 2024/2847 Annex VII \xA7\xA71-7)";
  if (smeSimplified) {
    return [
      headerTitle,
      "",
      RDG_ARTIFACT_BANNER_MD,
      "",
      `Generated UTC: ${report.scannedAt} | CRAGate v${CRAGATE_VERSION} | License Order Ref: ${licenseOid}`,
      "",
      "## 1. Product & Manufacturer Identification",
      `- Product Name & Version: ${meta.productName} v${meta.productVersion} [${meta.hasExplicitManufacturer ? "AUTO-EVIDENCE" : "MANUAL-ATTESTATION REQUIRED"}]`,
      `- Legal Entity: ${meta.manufacturerName} [${meta.hasExplicitManufacturer ? "AUTO-EVIDENCE" : "MANUAL-ATTESTATION REQUIRED"}]`,
      `- Registered Address: ${meta.manufacturerAddress} [${meta.hasExplicitAddress ? "AUTO-EVIDENCE" : "MANUAL-ATTESTATION REQUIRED"}]`,
      `- EU Recommendation 2003/361/EC Micro/Small Enterprise Eligibility Verification: [MANUAL-ATTESTATION REQUIRED]`,
      "",
      "## 2. Condensed Vulnerability & SBOM Record",
      `- Source Artifact Parsed: ${report.sourceFilename} (${report.format}) [AUTO-EVIDENCE]`,
      `- Upgraded BSI TR-03183-2 v2.1.0 SBOM: sbom.cdx.json (CycloneDX 1.6 \xB7 ${report.totalPackages} total / ${report.prodPackages} prod / ${report.devPackages} dev) [AUTO-EVIDENCE]`,
      `- CRAGate Readiness Score: ${report.score}/100 [${report.status}] (${bsiPass}/${report.bsiChecks.length} BSI/NTIA checks passed) [AUTO-EVIDENCE]`,
      `- Article 14 KEV / OSV Snapshot: ${report.kevCount} CISA KEV match(es), ${report.osvCount} OSV advisory(ies) (OSV status: ${report.osvStatus}) [AUTO-EVIDENCE]`,
      `- Declared Support Period: ${meta.supportPeriodMonths} months [AUTO-EVIDENCE: cra.config.json]`,
      `- Coordinated Vulnerability Disclosure Contact: ${meta.securityContact} [${meta.hasExplicitContact ? "AUTO-EVIDENCE" : "MANUAL-ATTESTATION REQUIRED"}]`,
      "",
      "## 3. Essential Requirements Confirmation (Annex I Condensed)",
      "- Automated Dependency, SBOM & License Hygiene Controls: [AUTO-EVIDENCE] See sbom.cdx.json, vex.openvex.json, and THIRD_PARTY_NOTICES.md.",
      "- Cybersecurity Risk Assessment & Threat Model Summary: [MANUAL-ATTESTATION REQUIRED]",
      "- Runtime Authentication, Encryption, Secure Defaults & Update Signing Sign-Off: [MANUAL-ATTESTATION REQUIRED]",
      "- Signed EU Declaration of Conformity (Annex V): [MANUAL-ATTESTATION REQUIRED] Complete ANNEX_V_DECLARATION_OF_CONFORMITY.md.",
      ""
    ].join("\n");
  }
  return [
    headerTitle,
    "",
    RDG_ARTIFACT_BANNER_MD,
    "",
    `Generated UTC: ${report.scannedAt} | CRAGate v${CRAGATE_VERSION} | License Order Ref: ${licenseOid}`,
    "",
    "## \xA71 General Product Description",
    `- Product Name & Version: ${meta.productName} v${meta.productVersion} [AUTO-EVIDENCE: ${report.sourceFilename}]`,
    `- Manufacturer Legal Entity: ${meta.manufacturerName} [${meta.hasExplicitManufacturer ? "AUTO-EVIDENCE" : "MANUAL-ATTESTATION REQUIRED"}]`,
    `- Manufacturer Postal Address: ${meta.manufacturerAddress} [${meta.hasExplicitAddress ? "AUTO-EVIDENCE" : "MANUAL-ATTESTATION REQUIRED"}]`,
    "- Intended Purpose, Deployment Context & Software Architecture Diagram: [MANUAL-ATTESTATION REQUIRED]",
    "- CRA Product Classification (Default / Important Class I / Class II / Critical): [MANUAL-ATTESTATION REQUIRED]",
    "- User Information & Instructions Copy: See ANNEX_II_USER_SECURITY_INFO.md [AUTO-EVIDENCE]",
    "",
    "## \xA72 Design, Development & Vulnerability Handling Processes",
    `- Machine-Readable SBOM: sbom.cdx.json (CycloneDX 1.6, BSI TR-03183-2 v2.1.0 checked \xB7 ${report.prodPackages} prod / ${report.devPackages} dev packages) [AUTO-EVIDENCE]`,
    `- OpenVEX Triage Record: vex.openvex.json (OpenVEX 0.2.0 \xB7 ${report.vulnerabilities.length} triage item(s)) [AUTO-EVIDENCE]`,
    `- Coordinated Vulnerability Disclosure Contact: ${meta.securityContact} [${meta.hasExplicitContact ? "AUTO-EVIDENCE" : "MANUAL-ATTESTATION REQUIRED"}]`,
    "- Secure SDLC, Code Review & Update Signing Procedure: [MANUAL-ATTESTATION REQUIRED]",
    "",
    "## \xA73 Cybersecurity Risk Assessment (Article 13(2))",
    "- Asset Inventory, Threat Model & Risk Treatment Decisions: [MANUAL-ATTESTATION REQUIRED]",
    "- Mapping to Annex I Essential Requirements: See ANNEX_I_TRACEABILITY_MATRIX.md [AUTO-EVIDENCE / MANUAL SIGN-OFF]",
    "",
    "## \xA74 Support Period Determination (Article 13(8))",
    `- Declared Minimum Support Period: ${meta.supportPeriodMonths} months [AUTO-EVIDENCE: cra.config.json]`,
    "- Support Period Rationale (expected product lifetime & user expectations): [MANUAL-ATTESTATION REQUIRED]",
    "",
    "## \xA75 Harmonized Standards, Common Specifications & Schemes",
    "- SBOM Technical Guideline Applied: BSI TR-03183-2 v2.1.0 & NTIA Minimum Elements [AUTO-EVIDENCE]",
    "- Applicable Harmonized EU Standards (e.g. EN / ETSI CRA standards once cited in OJEU): [MANUAL-ATTESTATION REQUIRED]",
    "",
    "## \xA76 Test & Vulnerability Verification Reports",
    `- Automated CRA Release Gate Score: ${report.score}/100 [${report.status}] (${bsiPass}/${report.bsiChecks.length} BSI/NTIA checks passed) [AUTO-EVIDENCE]`,
    `- Active CISA KEV Exposure at Release: ${report.kevCount} match(es) [AUTO-EVIDENCE]`,
    `- OSV.dev Advisory Count: ${report.osvCount} (status: ${report.osvStatus}) [AUTO-EVIDENCE]`,
    "- Penetration Test / Static Analysis / Dynamic Security Test Reports: [MANUAL-ATTESTATION REQUIRED]",
    "",
    "## \xA77 EU Declaration of Conformity Copy & Retention",
    "- EU Declaration of Conformity Draft: See ANNEX_V_DECLARATION_OF_CONFORMITY.md [MANUAL-ATTESTATION REQUIRED: Authorized Signature]",
    "- Record Retention Policy (minimum 10 years after placing on EU market or support period, whichever is longer): [MANUAL-ATTESTATION REQUIRED]",
    ""
  ].join("\n");
}
function buildAnnexITraceabilityMatrix(report, cfg) {
  const meta = resolveMeta(report, cfg);
  const rows = [
    [
      "Annex I, Part I (2)(a)",
      "Delivered without known exploitable vulnerabilities",
      "[AUTO-EVIDENCE]",
      `${report.kevCount} CISA KEV match(es), ${report.osvCount} OSV advisory(ies) (OSV: ${report.osvStatus})`
    ],
    [
      "Annex I, Part I (2)(b)",
      "Secure by default configuration & reset capability",
      "[MANUAL-ATTESTATION REQUIRED]",
      "Engineering architect sign-off required"
    ],
    [
      "Annex I, Part I (2)(c)",
      "Automatic / prompt security update mechanism",
      "[MANUAL-ATTESTATION REQUIRED]",
      "Document signed release pipeline & update delivery"
    ],
    [
      "Annex I, Part I (2)(d)",
      "Protection from unauthorized access (auth & identity)",
      "[MANUAL-ATTESTATION REQUIRED]",
      "Engineering sign-off on authN/authZ controls"
    ],
    [
      "Annex I, Part I (2)(e)-(f)",
      "Confidentiality & integrity of stored/transmitted data",
      "[MANUAL-ATTESTATION REQUIRED]",
      "Document TLS/encryption-at-rest mechanisms"
    ],
    [
      "Annex I, Part I (2)(j)",
      "Attack surface minimization & least privilege",
      "[MANUAL-ATTESTATION REQUIRED]",
      "Review exposed ports, APIs, and OS privileges"
    ],
    [
      "Annex I, Part II (1)",
      "Machine-readable SBOM covering top-level dependencies",
      "[AUTO-EVIDENCE]",
      `sbom.cdx.json (CycloneDX 1.6, ${report.prodPackages} prod / ${report.devPackages} dev pkgs)`
    ],
    [
      "Annex I, Part II (2)-(3)",
      "Regular vulnerability testing & remediation",
      "[AUTO-EVIDENCE]",
      `CI pre-flight gate executed ${report.scannedAt} (score ${report.score}/100)`
    ],
    [
      "Annex I, Part II (5)",
      "Coordinated Vulnerability Disclosure (CVD) policy",
      meta.hasExplicitContact ? "[AUTO-EVIDENCE]" : "[MANUAL-ATTESTATION REQUIRED]",
      `CVD contact: ${meta.securityContact} (verify public security.txt & SLA)`
    ],
    [
      "Annex I, Part II (7)-(8)",
      "Secure distribution of security updates & advisories",
      "[MANUAL-ATTESTATION REQUIRED]",
      "Confirm signed release binaries and changelog channel"
    ]
  ];
  const table = [
    "| CRA Reference | Essential Requirement | Evidence Tag | Verification / Artifact Reference |",
    "|---|---|---|---|",
    ...rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} |`)
  ].join("\n");
  return [
    "# ANNEX_I_TRACEABILITY_MATRIX.md",
    "",
    RDG_ARTIFACT_BANNER_MD,
    "",
    `Product: ${meta.productName} v${meta.productVersion} | Generated UTC: ${report.scannedAt}`,
    "",
    table,
    ""
  ].join("\n");
}
function buildAnnexVDoc(report, cfg) {
  const meta = resolveMeta(report, cfg);
  return [
    "# ANNEX_V_DECLARATION_OF_CONFORMITY.md",
    "",
    RDG_ARTIFACT_BANNER_MD,
    "",
    "## EU Declaration of Conformity (Draft \u2014 Regulation (EU) 2024/2847 Annex V)",
    "",
    `1. **Product with Digital Elements:** ${meta.productName} (Version / Release: ${meta.productVersion})`,
    `2. **Manufacturer Name & Address:** ${meta.manufacturerName}, ${meta.manufacturerAddress}`,
    "3. **Sole Responsibility Statement:** This EU Declaration of Conformity is issued under the sole responsibility of the manufacturer named above. [MANUAL-ATTESTATION REQUIRED]",
    `4. **Object of the Declaration:** Software release ${meta.productName} v${meta.productVersion} matching CycloneDX 1.6 SBOM in sbom.cdx.json (${report.prodPackages} production components). [AUTO-EVIDENCE]`,
    "5. **Conformity Statement:** The object of the declaration described above is in conformity with Regulation (EU) 2024/2847 (EU Cyber Resilience Act) and other applicable Union harmonization legislation: [MANUAL-ATTESTATION REQUIRED]",
    "6. **References to Harmonized Standards / Technical Specifications Applied:**",
    "   - BSI TR-03183-2 v2.1.0 (SBOM technical specification check) [AUTO-EVIDENCE]",
    "   - Additional harmonized EN / ISO / ETSI standards applied: [MANUAL-ATTESTATION REQUIRED]",
    "7. **Notified Body Involvement (if applicable for Important/Critical classes):** [MANUAL-ATTESTATION REQUIRED: State N/A for Module A internal control or provide Notified Body name, number, and certificate ID]",
    "",
    "## Authorized Signature Block [MANUAL-ATTESTATION REQUIRED]",
    `- Signed for and on behalf of: ${meta.manufacturerName}`,
    "- Place and date of issue: [MANUAL-ATTESTATION REQUIRED]",
    "- Name, function, and signature: [MANUAL-ATTESTATION REQUIRED]",
    ""
  ].join("\n");
}
function buildAnnexIIUserSecurityInfo(report, cfg) {
  const meta = resolveMeta(report, cfg);
  return [
    "# ANNEX_II_USER_SECURITY_INFO.md",
    "",
    RDG_ARTIFACT_BANNER_MD,
    "",
    `## User Security Information \u2014 ${meta.productName} v${meta.productVersion}`,
    "",
    `1. **Manufacturer Identity:** ${meta.manufacturerName} (${meta.manufacturerAddress})`,
    `2. **Single Point of Contact for Vulnerability Reports (CVD):** ${meta.securityContact}`,
    `3. **Declared Support Period:** Minimum ${meta.supportPeriodMonths} months from release date (${report.scannedAt.slice(0, 10)}), during which security updates are provided. [MANUAL-ATTESTATION REQUIRED: Confirm exact end-of-support date]`,
    "4. **Security Update Installation & Verification:** [MANUAL-ATTESTATION REQUIRED: Document how users install and verify cryptographic signatures on updates]",
    "5. **Secure Configuration & Decommissioning Guidance:** [MANUAL-ATTESTATION REQUIRED: Document default security posture, credential rotation, and secure data erasure]",
    `6. **SBOM Availability Reference:** Machine-readable CycloneDX 1.6 SBOM (sbom.cdx.json, ${report.prodPackages} production packages) archived with release technical file.`,
    ""
  ].join("\n");
}
function buildArticle14Runbook(report, cfg) {
  const meta = resolveMeta(report, cfg);
  const vulnRows = report.vulnerabilities.length === 0 ? "| PASS | None | 0 KEV / 0 OSV | No actively exploited dependencies detected at build time. |" : report.vulnerabilities.map(
    (v) => `| ${v.isKev ? "KEV-24H" : v.severity} | \`${v.purl}\` | ${v.cve || v.id} | ${v.isKev ? "Verify active exploitation exposure immediately; initiate 24h ENISA early warning if applicable." : "Assess reachability and record status in vex.openvex.json."} |`
  ).join("\n");
  return [
    "# ARTICLE_14_ENISA_INCIDENT_RUNBOOK.md",
    "",
    RDG_ARTIFACT_BANNER_MD,
    "",
    `## EU CRA Article 14 Operational Incident & Vulnerability Runbook \u2014 ${meta.productName} v${meta.productVersion}`,
    `- Manufacturer: ${meta.manufacturerName}`,
    `- Internal Security / CVD Contact: ${meta.securityContact}`,
    `- Snapshot UTC: ${report.scannedAt} | Active CISA KEV Matches: ${report.kevCount} | OSV Advisories: ${report.osvCount}`,
    "",
    "## Statutory Reporting Deadlines (In Force Since September 11, 2026)",
    "| Milestone | Statutory Window | CRA Reference | Operational Action [MANUAL-ATTESTATION REQUIRED] |",
    "|---|---|---|---|",
    "| 1. Early Warning | Within 24 hours of awareness | Art. 14(2)(a) | Notify designated CSIRT and ENISA Single Reporting Platform (SRP) of actively exploited vulnerability and Member States affected. |",
    "| 2. Vulnerability Notification | Within 72 hours of awareness | Art. 14(2)(b) | Provide general product details, vulnerability nature, severity, and initial corrective/mitigation measures. |",
    "| 3. Final Report | Within 14 days after corrective measure | Art. 14(2)(c) | Submit full root cause, exploit details, applied patch/mitigation, and user advisory confirmation. |",
    "| 4. Severe Security Incident | 24h / 72h / 1 month | Art. 14(4) | Report severe incidents impacting product security via ENISA SRP and inform impacted users. |",
    "",
    "## Live Build-Time KEV & OSV Triage Table [AUTO-EVIDENCE]",
    "| Status | Package PURL | CVE / Advisory | Required Triage Action |",
    "|---|---|---|---|",
    vulnRows,
    ""
  ].join("\n");
}
function buildThirdPartyNotices(report, cfg) {
  const meta = resolveMeta(report, cfg);
  const prod = [...report.parsed.dependencies].filter((d) => d.scope === "prod").sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
  const lines = [
    "# THIRD_PARTY_NOTICES.md",
    "",
    RDG_ARTIFACT_BANNER_MD,
    "",
    `Product: ${meta.productName} v${meta.productVersion} | Production Dependencies: ${prod.length} | Generated UTC: ${report.scannedAt}`,
    "",
    "| Package | Version | Ecosystem | License | Category | PURL |",
    "|---|---|---|---|---|---|"
  ];
  for (const dep of prod) {
    const cat = classifyLicense(dep.license);
    lines.push(
      `| ${dep.name} | ${dep.version} | ${dep.ecosystem} | ${dep.license} | ${cat} | \`${dep.purl}\` |`
    );
  }
  lines.push("");
  return lines.join("\n");
}
function buildAnnexViiHtml(report, cfg, smeSimplified, licenseOid, siblingFiles) {
  const meta = resolveMeta(report, cfg);
  const modeLabel = smeSimplified ? "Article 33(5) SME Simplified Technical File" : "Annex VII \xA7\xA71-7 Standard Technical File";
  const checksumRows = siblingFiles.map(
    (f) => `<tr><td class="mono">${escapeHtml(f.name)}</td><td class="mono">${f.bytes} B</td><td class="mono hash">${escapeHtml(f.sha256)}</td></tr>`
  ).join("\n");
  const bsiRows = report.bsiChecks.map(
    (c) => `<tr><td class="mono">${escapeHtml(c.id)}</td><td>${escapeHtml(c.title)}</td><td><span class="tag tag-${c.status.toLowerCase()}">${escapeHtml(c.status)}</span></td><td>${escapeHtml(c.finding)}</td></tr>`
  ).join("\n");
  const vulnRows = report.vulnerabilities.length === 0 ? `<tr><td colspan="4"><span class="tag tag-pass">PASS</span> 0 active CISA KEV matches \xB7 0 OSV advisories across ${report.totalPackages} checked packages.</td></tr>` : report.vulnerabilities.map(
    (v) => `<tr><td><span class="tag ${v.isKev ? "tag-kev" : "tag-warn"}">${v.isKev ? "KEV-24H" : escapeHtml(v.severity)}</span></td><td class="mono">${escapeHtml(v.purl)}</td><td class="mono">${escapeHtml(v.cve || v.id)}</td><td>${escapeHtml(v.summary)}</td></tr>`
  ).join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CRAGate ${escapeHtml(modeLabel)} \u2014 ${escapeHtml(meta.productName)} v${escapeHtml(meta.productVersion)}</title>
  <style>
    :root { --ink:#111315; --muted:#4b5563; --border:#d1d5db; --surface-alt:#f4f4f0; --accent:#1e3a5f; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #ffffff; color: var(--ink); font: 14px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .doc { max-width: 920px; margin: 0 auto; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    .hash { font-size: 11px; word-break: break-all; }
    .banner { border: 1px solid var(--border); border-left: 3px solid var(--accent); background: var(--surface-alt); padding: 10px 14px; font-size: 12px; color: var(--muted); margin: 16px 0; }
    h1 { font-size: 22px; margin: 0 0 6px; letter-spacing: -0.02em; }
    h2 { font-size: 16px; margin: 24px 0 8px; padding-bottom: 4px; border-bottom: 1px solid var(--border); page-break-after: avoid; }
    .meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; border: 1px solid var(--border); padding: 12px 14px; margin: 12px 0; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0 18px; font-size: 13px; break-inside: avoid; }
    th, td { text-align: left; padding: 7px 9px; border: 1px solid var(--border); vertical-align: top; }
    th { background: var(--surface-alt); font-weight: 600; }
    .tag { display: inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; font-weight: 600; padding: 1px 6px; border: 1px solid; border-radius: 3px; white-space: nowrap; }
    .tag-pass { color: #14532d; background: #f0fdf4; border-color: #bbf7d0; }
    .tag-warn { color: #854d0e; background: #fefce8; border-color: #fde68a; }
    .tag-fail { color: #991b1b; background: #fef2f2; border-color: #fecaca; }
    .tag-kev  { color: #7f1d1d; background: #fee2e2; border-color: #b91c1c; border-left-width: 3px; }
    footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid var(--border); font-size: 12px; color: var(--muted); }
    @page { size: A4; margin: 18mm; }
    @media print { body { padding: 0; } .doc { max-width: none; } }
  </style>
</head>
<body>
  <main class="doc">
    <p class="mono" style="font-size:12px;color:var(--muted);margin:0 0 4px;">REG. (EU) 2024/2847 \xB7 BSI TR-03183-2 v2.1.0 \xB7 CRAGate v${escapeHtml(CRAGATE_VERSION)}</p>
    <h1>${escapeHtml(modeLabel)}</h1>
    <div class="banner">${escapeHtml(RDG_ARTIFACT_BANNER_PLAIN)}</div>

    <div class="meta-grid">
      <div><strong>Product:</strong> ${escapeHtml(meta.productName)} <span class="mono">v${escapeHtml(meta.productVersion)}</span></div>
      <div><strong>Readiness Score:</strong> <span class="mono">${report.score}/100</span> <span class="tag tag-${report.status === "KEV-24H" ? "kev" : report.status.toLowerCase()}">${escapeHtml(report.status)}</span></div>
      <div><strong>Manufacturer:</strong> ${escapeHtml(meta.manufacturerName)}</div>
      <div><strong>CVD Contact:</strong> <span class="mono">${escapeHtml(meta.securityContact)}</span></div>
      <div><strong>Source Input:</strong> <span class="mono">${escapeHtml(report.sourceFilename)}</span> (${escapeHtml(report.format)})</div>
      <div><strong>Packages:</strong> <span class="mono">${report.totalPackages} total (${report.prodPackages} prod / ${report.devPackages} dev)</span></div>
      <div><strong>Generated UTC:</strong> <span class="mono">${escapeHtml(report.scannedAt)}</span></div>
      <div><strong>License Order Ref:</strong> <span class="mono">${escapeHtml(licenseOid)}</span></div>
    </div>

    <h2>1. Article 14 KEV &amp; OSV Vulnerability Screening [AUTO-EVIDENCE]</h2>
    <table>
      <thead><tr><th>Status</th><th>Package PURL</th><th>Advisory / CVE</th><th>Summary</th></tr></thead>
      <tbody>${vulnRows}</tbody>
    </table>

    <h2>2. BSI TR-03183-2 v2.1.0 &amp; NTIA Structural Checks [AUTO-EVIDENCE]</h2>
    <table>
      <thead><tr><th>Rule</th><th>Check</th><th>Status</th><th>Finding</th></tr></thead>
      <tbody>${bsiRows}</tbody>
    </table>

    <h2>3. Archive Integrity Manifest (SHA-256 Checksums) [AUTO-EVIDENCE]</h2>
    <table>
      <thead><tr><th>Pack Artifact</th><th>Size</th><th>SHA-256 Digest</th></tr></thead>
      <tbody>${checksumRows}</tbody>
    </table>

    <footer>
      <p>${escapeHtml(RDG_ARTIFACT_BANNER_PLAIN)}</p>
      <p>Tool operator: techrelis Sp. z o.o., ul. Wincentego Pola 10/7, 38-200 Jas\u0142o, Polska (KRS 0001170930, NIP 6852359083, REGON 541619338) \xB7 Support: mikolaj@techrelis.com</p>
    </footer>
  </main>
</body>
</html>
`;
}
async function generateEvidencePack(report, options) {
  const cfg = { ...report.config, ...options.config || {} };
  const smeSimplified = Boolean(options.smeSimplified ?? cfg.smeSimplified);
  const meta = resolveMeta(report, cfg);
  const encoder = new TextEncoder();
  const rawFiles = [
    {
      name: "ANNEX_VII_TECHNICAL_FILE.md",
      content: buildAnnexViiMarkdown(report, cfg, smeSimplified, options.licenseOid)
    },
    {
      name: "ANNEX_I_TRACEABILITY_MATRIX.md",
      content: buildAnnexITraceabilityMatrix(report, cfg)
    },
    {
      name: "ANNEX_V_DECLARATION_OF_CONFORMITY.md",
      content: buildAnnexVDoc(report, cfg)
    },
    {
      name: "ANNEX_II_USER_SECURITY_INFO.md",
      content: buildAnnexIIUserSecurityInfo(report, cfg)
    },
    {
      name: "ARTICLE_14_ENISA_INCIDENT_RUNBOOK.md",
      content: buildArticle14Runbook(report, cfg)
    },
    {
      name: "sbom.cdx.json",
      content: await buildCycloneDx16(report, cfg)
    },
    {
      name: "vex.openvex.json",
      content: buildOpenVex020(report, cfg)
    },
    {
      name: "THIRD_PARTY_NOTICES.md",
      content: buildThirdPartyNotices(report, cfg)
    }
  ];
  const files = [];
  for (const rf of rawFiles) {
    const bytes = encoder.encode(rf.content);
    files.push({
      name: rf.name,
      content: rf.content,
      sha256: await sha256Hex(bytes),
      bytes: bytes.length
    });
  }
  const htmlContent = buildAnnexViiHtml(report, cfg, smeSimplified, options.licenseOid, files);
  const htmlBytes = encoder.encode(htmlContent);
  files.splice(1, 0, {
    name: "ANNEX_VII_TECHNICAL_FILE.html",
    content: htmlContent,
    sha256: await sha256Hex(htmlBytes),
    bytes: htmlBytes.length
  });
  const zipBytes = createZipArchive(files.map((f) => ({ name: f.name, data: f.content })));
  const filename = `cra-evidence-${slugVersion(meta.productVersion)}.zip`;
  return {
    zipBytes,
    filename,
    files,
    smeSimplified,
    report,
    licenseOid: options.licenseOid
  };
}

// core/sarif.ts
function buildSarifReport(report, artifactUri) {
  const uri = artifactUri || report.sourceFilename || "lockfile";
  const rules = [
    {
      id: "CRA-ART14-KEV",
      name: "ActiveCisaKevVulnerability",
      shortDescription: { text: "Dependency matches CISA KEV active exploitation catalog (EU CRA Article 14)" },
      defaultConfiguration: { level: "error" }
    },
    {
      id: "CRA-ART14-OSV",
      name: "OsvVulnerabilityAdvisory",
      shortDescription: { text: "Dependency matches OSV.dev vulnerability advisory" },
      defaultConfiguration: { level: "warning" }
    },
    {
      id: "BSI-TR-03183-2",
      name: "BsiTr03183StructuralGap",
      shortDescription: { text: "BSI TR-03183-2 v2.1.0 / NTIA SBOM structural requirement gap" },
      defaultConfiguration: { level: "warning" }
    },
    {
      id: "CRA-LICENSE-COPYLEFT",
      name: "ProductionCopyleftLicense",
      shortDescription: { text: "Strong copyleft license detected in production dependency" },
      defaultConfiguration: { level: "error" }
    }
  ];
  const results = [];
  for (const v of report.vulnerabilities) {
    results.push({
      ruleId: v.isKev ? "CRA-ART14-KEV" : "CRA-ART14-OSV",
      level: v.isKev ? "error" : v.severity === "CRITICAL" || v.severity === "HIGH" ? "error" : "warning",
      message: {
        text: `${v.isKev ? "[KEV-24H] " : ""}${v.purl} matches ${v.cve || v.id}: ${v.summary}`
      },
      locations: [
        {
          physicalLocation: {
            artifactLocation: { uri }
          }
        }
      ]
    });
  }
  for (const check of report.bsiChecks) {
    if (check.status === "FAIL") {
      results.push({
        ruleId: "BSI-TR-03183-2",
        level: "warning",
        message: { text: `[${check.id}] ${check.title}: ${check.finding}` },
        locations: [
          {
            physicalLocation: {
              artifactLocation: { uri }
            }
          }
        ]
      });
    }
  }
  const strongCopyleft = report.licenseBuckets.find((b) => b.category === "Strong Copyleft");
  if (strongCopyleft && strongCopyleft.count > 0) {
    results.push({
      ruleId: "CRA-LICENSE-COPYLEFT",
      level: "error",
      message: {
        text: `${strongCopyleft.count} production package(s) declare strong copyleft licenses: ${strongCopyleft.packages.join(", ")}`
      },
      locations: [
        {
          physicalLocation: {
            artifactLocation: { uri }
          }
        }
      ]
    });
  }
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "CRAGate",
            version: CRAGATE_VERSION,
            informationUri: "https://cragate.techrelis.com",
            rules
          }
        },
        results
      }
    ]
  };
}
function renderJobSummary(report, extras) {
  const lines = [
    `## CRAGate Release Gate \u2014 EU CRA & BSI TR-03183-2 v2.1.0`,
    "",
    `**Score:** \`${report.score}/100\` **[${report.status}]** | **Input:** \`${report.sourceFilename}\` (\`${report.format}\`) | **Packages:** ${report.totalPackages} (${report.prodPackages} prod, ${report.devPackages} dev)`,
    "",
    "| Sub-score | Earned | Status | Finding |",
    "|---|---:|---|---|",
    ...report.subScores.map(
      (s) => `| ${s.label} | ${s.earned}/${s.max} | ${s.status} | ${s.summary} |`
    ),
    ""
  ];
  if (report.vulnerabilities.length > 0) {
    lines.push("### Article 14 KEV / OSV Alerts", "");
    lines.push("| Status | Package | Advisory / CVE | Action |");
    lines.push("|---|---|---|---|");
    for (const v of report.vulnerabilities.slice(0, 20)) {
      const action = v.isKev ? "Verify product exposure immediately (Art. 14(2)(a) 24h ENISA early warning)." : "Assess exploitability and record in vex.openvex.json.";
      lines.push(
        `| ${v.isKev ? "KEV-24H" : v.severity} | \`${v.purl}\` | ${v.cve || v.id} | ${action} |`
      );
    }
    lines.push("");
  }
  if (extras?.sarifFile) {
    lines.push(`SARIF 2.1.0 written: \`${extras.sarifFile}\``);
  }
  if (extras?.packPath) {
    lines.push(`Annex VII evidence ZIP written: \`${extras.packPath}\``);
  }
  lines.push("", `_${RDG_PR_SUMMARY_FOOTER}_`, "");
  return lines.join("\n");
}
function renderCliSummary(report) {
  const lines = [
    `CRAGate v${report.version} \u2014 EU CRA & BSI TR-03183-2 v2.1.0`,
    `Input: ${report.sourceFilename} (${report.format}) | ${report.totalPackages} packages (${report.prodPackages} prod, ${report.devPackages} dev)`,
    `Score: ${report.score}/100 [${report.status}]`,
    ""
  ];
  for (const s of report.subScores) {
    const label = s.label.padEnd(20, " ");
    const pts = `${s.earned}/${s.max}`.padEnd(6, " ");
    const st = s.status.padEnd(8, " ");
    lines.push(`  ${label} ${pts} ${st} ${s.summary}`);
  }
  if (report.osvWarning) {
    lines.push("", `Warning: ${report.osvWarning}`);
  }
  if (report.kevCount > 0) {
    lines.push("", "Active CISA KEV Alerts (Article 14):");
    for (const v of report.vulnerabilities.filter((x) => x.isKev)) {
      lines.push(`  [KEV-24H] ${v.purl} | ${v.cve || v.id} | Early-warning triage required (24h)`);
    }
  }
  lines.push("");
  return lines.join("\n");
}

// core/samples.ts
var SAMPLE_FIXTURES = [
  {
    id: "node-saas",
    label: "Node SaaS Client",
    filename: "package-lock.json",
    content: JSON.stringify(
      {
        name: "acme-desktop-sync",
        version: "2.4.0",
        lockfileVersion: 3,
        requires: true,
        packages: {
          "": {
            name: "acme-desktop-sync",
            version: "2.4.0",
            dependencies: {
              "zod": "^3.23.8",
              "commander": "^12.1.0",
              "yaml": "^2.6.0"
            },
            devDependencies: {
              "typescript": "^5.7.2"
            }
          },
          "node_modules/zod": {
            version: "3.23.8",
            integrity: "sha512-XBx9AXhX3jXnNTxaTEqokUB5bWgZFo4YO0q2e2B7c=",
            license: "MIT"
          },
          "node_modules/commander": {
            version: "12.1.0",
            integrity: "sha512-Vw8qHk3bZM9y/P10u3Vib8o/DdkvA2OtPtZvD871QK=",
            license: "MIT"
          },
          "node_modules/yaml": {
            version: "2.6.0",
            integrity: "sha512-a6ae//K+V8+I2+1B8L2K0fH5c4G8n7u2y+6k3d2Q=",
            license: "ISC"
          },
          "node_modules/typescript": {
            version: "5.7.2",
            dev: true,
            integrity: "sha512-i5t66RHxDvVN40HfDd1PsEThGNnlC/3642m0z8A=",
            license: "Apache-2.0"
          }
        }
      },
      null,
      2
    )
  },
  {
    id: "python-kev",
    label: "Python API (KEV)",
    filename: "requirements.txt",
    content: [
      "# Acme Companion Agent Python dependencies",
      "fastapi==0.115.6",
      "uvicorn==0.32.1",
      "pydantic==2.10.3",
      "urllib3==1.26.5",
      "httpx==0.28.1"
    ].join("\n")
  },
  {
    id: "cyclonedx-14",
    label: "CycloneDX 1.4",
    filename: "bom.cdx.json",
    content: JSON.stringify(
      {
        bomFormat: "CycloneDX",
        specVersion: "1.4",
        version: 1,
        metadata: {
          component: {
            type: "application",
            name: "eu-gateway-daemon",
            version: "1.8.2"
          }
        },
        components: [
          {
            type: "library",
            name: "openssl-bindings",
            version: "3.1.4",
            licenses: [{ license: { id: "Apache-2.0" } }]
          },
          {
            type: "library",
            name: "cjson",
            version: "1.7.18",
            purl: "pkg:generic/cjson@1.7.18",
            licenses: [{ license: { id: "MIT" } }]
          },
          {
            type: "library",
            name: "legacy-codec",
            version: "0.9.1",
            licenses: [{ license: { id: "GPL-3.0-only" } }]
          }
        ]
      },
      null,
      2
    )
  }
];

// packages/cli/src/fs-utils.ts
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var CANDIDATE_FILES = [
  "bom.cdx.json",
  "sbom.cdx.json",
  "sbom.spdx.json",
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "uv.lock",
  "poetry.lock",
  "requirements.txt",
  "Cargo.lock",
  "go.mod"
];
function resolveTargetFile(targetPath) {
  const abs = import_node_path.default.resolve(targetPath || ".");
  if (!import_node_fs.default.existsSync(abs)) {
    throw new ParseError(`Path not found: ${abs}`, "ENOENT");
  }
  const stat = import_node_fs.default.statSync(abs);
  if (stat.isFile()) return abs;
  if (stat.isDirectory()) {
    for (const candidate of CANDIDATE_FILES) {
      const full = import_node_path.default.join(abs, candidate);
      if (import_node_fs.default.existsSync(full) && import_node_fs.default.statSync(full).isFile()) {
        return full;
      }
    }
    throw new ParseError(
      `No supported lockfile or SBOM JSON found in ${abs}. Expected one of: ${CANDIDATE_FILES.join(", ")}.`,
      "NO_INPUT_FILE"
    );
  }
  throw new ParseError(`Unsupported filesystem target: ${abs}`, "INVALID_TARGET");
}
function loadCraConfig(configPath, targetDir) {
  const candidates = configPath ? [import_node_path.default.resolve(configPath)] : [import_node_path.default.join(targetDir, "cra.config.json"), import_node_path.default.resolve("cra.config.json")];
  for (const file of candidates) {
    if (import_node_fs.default.existsSync(file) && import_node_fs.default.statSync(file).isFile()) {
      try {
        const parsed = JSON.parse(import_node_fs.default.readFileSync(file, "utf8"));
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        throw new ParseError(`Invalid JSON in config file: ${file}`, "INVALID_CONFIG");
      }
    }
  }
  if (configPath) {
    throw new ParseError(`Config file not found: ${import_node_path.default.resolve(configPath)}`, "CONFIG_NOT_FOUND");
  }
  return {};
}

// packages/action/src/main.ts
function getInput(env, name, fallback = "") {
  const key = `INPUT_${name.replace(/ /g, "_").toUpperCase()}`;
  const altKey = `INPUT_${name.replace(/[- ]/g, "_").toUpperCase()}`;
  const raw = env[key] ?? env[altKey];
  return raw !== void 0 ? raw.trim() : fallback;
}
function parseBool(value, defaultValue) {
  if (!value) return defaultValue;
  return /^(true|1|yes)$/i.test(value.trim());
}
function writeOutput(outputFile, name, value) {
  if (!outputFile) return;
  import_node_fs2.default.appendFileSync(outputFile, `${name}=${value}
`, "utf8");
}
async function runAction(env = import_node_process.default.env, options = {}) {
  const stdout = options.stdout ?? ((s) => import_node_process.default.stdout.write(s));
  const stderr = options.stderr ?? ((s) => import_node_process.default.stderr.write(s));
  const targetPath = getInput(env, "path", ".");
  const configPathInput = getInput(env, "config-path", "");
  const failOnKev = parseBool(getInput(env, "fail-on-kev", "true"), true);
  const minScoreRaw = getInput(env, "min-score", "0");
  const minScore = Number.parseInt(minScoreRaw || "0", 10);
  const offline = parseBool(getInput(env, "offline", "false"), false);
  const uploadSarif = parseBool(getInput(env, "upload-sarif", "true"), true);
  const licenseKey = getInput(env, "license-key", "");
  const smeSimplified = parseBool(getInput(env, "sme-simplified", "false"), false);
  const packOutput = getInput(env, "pack-output", "cra-evidence.zip");
  const githubOutput = env.GITHUB_OUTPUT;
  const githubSummary = env.GITHUB_STEP_SUMMARY;
  if (Number.isNaN(minScore) || minScore < 0 || minScore > 100) {
    stderr(`::error::Invalid min-score input '${minScoreRaw}'. Expected integer 0-100.
`);
    return 1;
  }
  try {
    const filePath = resolveTargetFile(targetPath);
    const content = import_node_fs2.default.readFileSync(filePath, "utf8");
    const explicitConfig = configPathInput && import_node_fs2.default.existsSync(import_node_path2.default.resolve(configPathInput)) ? configPathInput : void 0;
    const config = loadCraConfig(explicitConfig, import_node_path2.default.dirname(filePath));
    const report = await scanInput(content, {
      filename: import_node_path2.default.basename(filePath),
      config,
      offline,
      maxPackages: Number.POSITIVE_INFINITY,
      smeSimplified: smeSimplified || Boolean(config.smeSimplified),
      fetchImpl: options.fetchImpl
    });
    let sarifFileOut = "";
    if (uploadSarif) {
      const sarifDest = import_node_path2.default.resolve("cragate-results.sarif");
      const sarif = buildSarifReport(report, import_node_path2.default.relative(import_node_process.default.cwd(), filePath) || import_node_path2.default.basename(filePath));
      import_node_fs2.default.writeFileSync(sarifDest, JSON.stringify(sarif, null, 2) + "\n", "utf8");
      sarifFileOut = sarifDest;
    }
    let packPathOut = "";
    if (licenseKey) {
      const verification = await verifyLicenseKey(licenseKey, options.publicKeyOverrideB64);
      if (!verification.valid || !verification.payload) {
        stderr(
          `::error::Invalid CRAG1 license-key signature (${verification.error || "verification failed"}). Support: mikolaj@techrelis.com
`
        );
        return 1;
      }
      const pack = await generateEvidencePack(report, {
        smeSimplified: smeSimplified || Boolean(config.smeSimplified),
        licenseOid: verification.payload.oid,
        config
      });
      const dest = import_node_path2.default.resolve(packOutput || pack.filename);
      import_node_fs2.default.mkdirSync(import_node_path2.default.dirname(dest), { recursive: true });
      import_node_fs2.default.writeFileSync(dest, pack.zipBytes);
      packPathOut = dest;
    }
    const bsiPassCount = report.bsiChecks.filter((c) => c.status === "PASS").length;
    writeOutput(githubOutput, "score", String(report.score));
    writeOutput(githubOutput, "status", report.status);
    writeOutput(githubOutput, "kev-count", String(report.kevCount));
    writeOutput(githubOutput, "osv-count", String(report.osvCount));
    writeOutput(githubOutput, "bsi-pass-count", String(bsiPassCount));
    writeOutput(githubOutput, "sarif-file", sarifFileOut);
    writeOutput(githubOutput, "pack-path", packPathOut);
    const summaryMd = renderJobSummary(report, {
      sarifFile: sarifFileOut || void 0,
      packPath: packPathOut || void 0
    });
    if (githubSummary) {
      import_node_fs2.default.appendFileSync(githubSummary, summaryMd + "\n", "utf8");
    }
    stdout(renderCliSummary(report));
    if (sarifFileOut) stdout(`SARIF 2.1.0 written: ${sarifFileOut}
`);
    if (packPathOut) stdout(`Annex VII evidence ZIP written: ${packPathOut}
`);
    if (failOnKev && report.kevCount > 0) {
      stderr(
        `::error::CRAGate detected ${report.kevCount} active CISA KEV match(es) (EU CRA Article 14). Remediate or triage immediately.
`
      );
      return 1;
    }
    if (report.score < minScore) {
      stderr(`::error::CRAGate readiness score ${report.score}/100 is below min-score ${minScore}.
`);
      return 1;
    }
    return 0;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    stderr(`::error::CRAGate failed: ${msg}
`);
    return 1;
  }
}
if (true) {
  runAction(import_node_process.default.env).then((code) => {
    import_node_process.default.exitCode = code;
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  runAction
});
