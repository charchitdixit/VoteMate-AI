import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read NewSections.jsx source code
const code = fs.readFileSync(path.join(__dirname, 'src/pages/NewSections.jsx'), 'utf8');

console.log('--- TESTING AADHAAR DIAGNOSTIC PATTERN & EDGE CASES FROM SOURCE ---');

// Extract namePattern
const npMatch = code.match(/const namePattern = (\/.*?\/[a-z]*);/);
globalThis.namePattern = eval(npMatch[1]);
const namePattern = globalThis.namePattern;

// Extract isAdministrativeOrHeaderPhrase
const adminMatch = code.match(/const isAdministrativeOrHeaderPhrase = ([\s\S]*?);\s*\/\/ Watermark/);
globalThis.isAdministrativeOrHeaderPhrase = new Function(`return (${adminMatch[1]});`)();
const isAdministrativeOrHeaderPhrase = globalThis.isAdministrativeOrHeaderPhrase;

// Extract stripWatermark
const swMatch = code.match(/const stripWatermark = ([\s\S]*?);\s*\/\/ Ignore lines/);
globalThis.stripWatermark = new Function(`return (${swMatch[1]});`)();
const stripWatermark = globalThis.stripWatermark;

// Extract isOtherFieldLine
const ofMatch = code.match(/const isOtherFieldLine = ([\s\S]*?);\s*\/\/ Identifies lines/);
globalThis.isOtherFieldLine = new Function(`return (${ofMatch[1]});`)();
const isOtherFieldLine = globalThis.isOtherFieldLine;

// Extract isNameLabelLine
const nlMatch = code.match(/const isNameLabelLine = ([\s\S]*?);\s*\/\/\s*Identifies whether a token/);
globalThis.isNameLabelLine = new Function(`return (${nlMatch[1]});`)();
const isNameLabelLine = globalThis.isNameLabelLine;

// Extract isFieldNoiseToken
const fnMatch = code.match(/const isFieldNoiseToken = ([\s\S]*?);\s*\/\/ Strips leading\/trailing OCR boundary noise/);
globalThis.isFieldNoiseToken = new Function(`return (${fnMatch[1]});`)();
const isFieldNoiseToken = globalThis.isFieldNoiseToken;

// Extract cleanCandidateNameLine
const ccMatch = code.match(/const cleanCandidateNameLine = ([\s\S]*?);\s*\/\/ 1\. Collect candidate/);
globalThis.cleanCandidateNameLine = new Function(`return (${ccMatch[1]});`)();
const cleanCandidateNameLine = globalThis.cleanCandidateNameLine;

// Extract compareNames
const cnMatch = code.match(/const compareNames = ([\s\S]*?);\s*match = compareNames/);
globalThis.compareNames = new Function(`return (${cnMatch[1]});`)();
const compareNames = globalThis.compareNames;

function simulateFullExtraction(lines, currentUser) {
  const rawCandidates = [];
  const candidateDiagnostics = [];
  let pendingLabel = false;
  let pendingLabelDistance = 0;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine || rawLine.length <= 2) {
      candidateDiagnostics.push({ text: rawLine, accepted: false, reason: 'Line length <= 2' });
      continue;
    }

    if (isOtherFieldLine(rawLine)) {
      candidateDiagnostics.push({ text: rawLine, accepted: false, reason: 'Other field detected (DOB/Gender/Relative/Address)' });
      if (pendingLabel) pendingLabelDistance++;
      if (pendingLabelDistance > 2) pendingLabel = false;
      continue;
    }

    if (isAdministrativeOrHeaderPhrase(rawLine)) {
      candidateDiagnostics.push({ text: rawLine, accepted: false, reason: 'Administrative or header phrase' });
      if (pendingLabel) pendingLabelDistance++;
      if (pendingLabelDistance > 2) pendingLabel = false;
      continue;
    }

    const strippedWatermark = stripWatermark(rawLine);
    if (!strippedWatermark || strippedWatermark.length <= 2) {
      candidateDiagnostics.push({ text: rawLine, accepted: false, reason: 'Solely watermark or specimen notice' });
      if (pendingLabel) pendingLabelDistance++;
      if (pendingLabelDistance > 2) pendingLabel = false;
      continue;
    }

    const activeLine = strippedWatermark;

    if (isNameLabelLine(activeLine)) {
      pendingLabel = true;
      pendingLabelDistance = 0;
      candidateDiagnostics.push({ text: rawLine, accepted: false, reason: 'Name-label line (e.g. Name / Elector) -> inspecting subsequent adjacent line' });
      continue;
    }

    const hasExplicitLabel = /(?:^|[\/\-•|~])\s*(?:(?:elector(?:'s)?|holder(?:'s)?|applicant(?:'s)?|cardholder(?:'s)?)\s+)?name\s*[:\-.;|~]?\s*[A-Za-z]/i.test(activeLine);
    let candidateText = activeLine;
    if (hasExplicitLabel) {
      candidateText = activeLine.replace(/.*?(?:(?:elector(?:'s)?|holder(?:'s)?|applicant(?:'s)?|cardholder(?:'s)?)\s+)?name\s*[:\-.;|~]?\s*/i, '').trim();
    }

    const nearby = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 3));
    const cleaned = cleanCandidateNameLine(candidateText, nearby);

    if (namePattern.test(cleaned) && !isAdministrativeOrHeaderPhrase(cleaned)) {
      const isLabelled = hasExplicitLabel || (pendingLabel && pendingLabelDistance <= 2);
      rawCandidates.push({
        raw: rawLine,
        cleaned,
        isLabelled
      });
      candidateDiagnostics.push({
        text: rawLine,
        accepted: true,
        reason: isLabelled ? `Accepted as labelled name candidate ("${cleaned}")` : `Accepted as name candidate ("${cleaned}")`
      });
      pendingLabel = false;
    } else {
      candidateDiagnostics.push({
        text: rawLine,
        accepted: false,
        reason: `Does not match name pattern (2-4 words, letters only: "${cleaned}")`
      });
      if (pendingLabel) pendingLabelDistance++;
      if (pendingLabelDistance > 2) pendingLabel = false;
    }
  }

  let foundName = '';
  let selectionReason = '';
  const labelledCandidate = rawCandidates.find(c => c.isLabelled);
  if (labelledCandidate) {
    foundName = labelledCandidate.cleaned;
    selectionReason = `Selected explicitly labelled candidate: "${foundName}"`;
  } else if (rawCandidates.length === 1) {
    foundName = rawCandidates[0].cleaned;
    selectionReason = `Selected single unambiguous candidate: "${foundName}"`;
  } else if (rawCandidates.length > 1 && currentUser?.username) {
    const normUser = currentUser.username.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const profileMatch = rawCandidates.find(c => {
      const normDoc = c.cleaned.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
      return normUser === normDoc;
    });
    if (profileMatch) {
      foundName = profileMatch.cleaned;
      selectionReason = `Selected candidate matching profile name: "${foundName}"`;
    } else {
      selectionReason = `Ambiguous: found ${rawCandidates.length} unlabelled candidates (${rawCandidates.map(c => c.cleaned).join(', ')})`;
    }
  } else {
    selectionReason = 'No candidate met selection criteria';
  }

  let match = false;
  if (currentUser && foundName) {
    match = compareNames(currentUser.username, foundName);
  }

  return { foundName, match, selectionReason, rawCandidates, candidateDiagnostics };
}

// ── Test Cases ─────────────────────────────────────────────────────────────
const userAarav = { username: 'Aarav Sharma' };

const testCases = [
  {
    name: '1. Exact User Browser Diagnostic Pattern: Aarav Sharma',
    lines: [
      ': he A / Name [Bi]',
      '| AARAV SHARMA EE',
      'WO Sen AADHAAR',
      'HANG STE',
      'ff DOB be',
      'oS rm ay',
      'wy re oe'
    ],
    currentUser: userAarav,
    expectedName: 'AARAV SHARMA',
    expectedMatch: true,
    expectedLabelled: true
  },
  {
    name: '2. Unrelated Name with same diagnostic pattern (Priya Patel on card)',
    lines: [
      ': he A / Name [Bi]',
      '| PRIYA PATEL EE',
      'WO Sen AADHAAR',
      'HANG STE',
      'ff DOB be',
      'oS rm ay',
      'wy re oe'
    ],
    currentUser: userAarav,
    expectedName: 'PRIYA PATEL',
    expectedMatch: false, // Strict full-name mismatch!
    expectedLabelled: true
  },
  {
    name: '3. Partial Name token with same diagnostic pattern (Aarav Patel on card)',
    lines: [
      ': he A / Name [Bi]',
      '| AARAV PATEL EE',
      'WO Sen AADHAAR',
      'HANG STE',
      'ff DOB be',
      'oS rm ay',
      'wy re oe'
    ],
    currentUser: userAarav,
    expectedName: 'AARAV PATEL',
    expectedMatch: false, // Rejects match when only first name matches!
    expectedLabelled: true
  },
  {
    name: '4. Preserves 3-word genuine surname ending in Lee/Roy/Sen',
    lines: [
      ': he A / Name [Bi]',
      '| AARAV SHARMA SEN |',
      'ff DOB be'
    ],
    currentUser: { username: 'Aarav Sharma Sen' },
    expectedName: 'AARAV SHARMA SEN',
    expectedMatch: true,
    expectedLabelled: true
  },
  {
    name: '5. Completely ambiguous text with NO name label',
    lines: [
      'WO Sen AADHAAR',
      'HANG STE',
      'ff DOB be',
      'oS rm ay',
      'wy re oe'
    ],
    currentUser: userAarav,
    expectedName: '', // Manual Review Required!
    expectedMatch: false,
    expectedLabelled: false
  }
];

let allPassed = true;
testCases.forEach((tc, idx) => {
  const res = simulateFullExtraction(tc.lines, tc.currentUser);
  const namePass = res.foundName === tc.expectedName;
  const matchPass = res.match === tc.expectedMatch;
  const passed = namePass && matchPass;
  if (!passed) allPassed = false;
  console.log(`\nTest ${idx + 1}: ${tc.name}`);
  console.log(`  Extracted: "${res.foundName}" (Expected: "${tc.expectedName}") [${namePass ? 'PASS' : 'FAIL'}]`);
  console.log(`  Match: ${res.match} (Expected: ${tc.expectedMatch}) [${matchPass ? 'PASS' : 'FAIL'}]`);
  console.log(`  Selection: ${res.selectionReason}`);
});

if (allPassed) {
  console.log('\nALL 5 AADHAAR DIAGNOSTIC PATTERN TESTS PASSED CLEANLY!');
} else {
  console.error('\nSOME TESTS FAILED');
  process.exit(1);
}
