import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read NewSections.jsx
const code = fs.readFileSync(path.join(__dirname, 'src/pages/NewSections.jsx'), 'utf8');

console.log('--- RUNNING CANDIDATE SELECTION TESTS FROM SOURCE CODE ---');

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

function simulateExtraction(lines, currentUser) {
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
  }

  let match = false;
  if (currentUser && foundName) {
    match = compareNames(currentUser.username, foundName);
  }

  return { foundName, match, rawCandidates, candidateDiagnostics, selectionReason };
}

const user = { username: 'Aarav Sharma' };

const tests = [
  {
    desc: 'Fictional Aadhaar sample: explicit Name: Aarav Sharma with separate watermark',
    lines: ['AADHAAR', 'Government of India', 'Name: Aarav Sharma', 'Date of Birth: 12/04/2003', 'Gender: Male', 'SAMPLE - NOT VALID FOR OFFICIAL USE'],
    expectedName: 'Aarav Sharma',
    expectedMatch: true
  },
  {
    desc: 'Fictional Aadhaar sample: Name: on line 1, Aarav Sharma on line 2',
    lines: ['AADHAAR', 'Government of India', 'Name:', 'Aarav Sharma', 'Date of Birth: 12/04/2003', 'Gender: Male', 'SAMPLE'],
    expectedName: 'Aarav Sharma',
    expectedMatch: true
  },
  {
    desc: 'Fictional Aadhaar sample: Watermark merged into name line (SAMPLE Name: Aarav Sharma)',
    lines: ['AADHAAR', 'Government of India', 'SAMPLE - NOT VALID Name: Aarav Sharma', 'Date of Birth: 12/04/2003', 'Gender: Male'],
    expectedName: 'Aarav Sharma',
    expectedMatch: true
  },
  {
    desc: 'Fictional Aadhaar sample: Watermark after name line (Name: Aarav Sharma NOT VALID)',
    lines: ['AADHAAR', 'Government of India', 'Name: Aarav Sharma NOT VALID FOR OFFICIAL USE', 'Date of Birth: 12/04/2003', 'Gender: Male'],
    expectedName: 'Aarav Sharma',
    expectedMatch: true
  },
  {
    desc: 'Bilingual label: "नाम / Name: Aarav Sharma"',
    lines: ['AADHAAR', 'Government of India', 'नाम / Name: Aarav Sharma', 'DOB: 12/04/2003', 'Gender: Male', 'SAMPLE'],
    expectedName: 'Aarav Sharma',
    expectedMatch: true
  },
  {
    desc: 'Colon without trailing space: "Name:Aarav Sharma"',
    lines: ['AADHAAR', 'Government of India', 'Name:Aarav Sharma', 'DOB: 12/04/2003', 'Gender: Male', 'SAMPLE'],
    expectedName: 'Aarav Sharma',
    expectedMatch: true
  },
  {
    desc: 'Unlabelled Aarav Sharma with extraneous unlabelled lines (city name)',
    lines: ['AADHAAR', 'Government of India', 'Aarav Sharma', 'New Delhi', 'DOB: 12/04/2003', 'Gender: Male', 'SAMPLE'],
    expectedName: 'Aarav Sharma',
    expectedMatch: true
  },
  {
    desc: 'Different user uploading Aarav Sharma Aadhaar (Priya Patel)',
    lines: ['AADHAAR', 'Government of India', 'Name: Aarav Sharma', 'Date of Birth: 12/04/2003', 'Gender: Male', 'SAMPLE'],
    currentUser: { username: 'Priya Patel' },
    expectedName: 'Aarav Sharma',
    expectedMatch: false
  }
];

let allPassed = true;
tests.forEach((t, i) => {
  const u = t.currentUser || user;
  const res = simulateExtraction(t.lines, u);
  const nameOk = res.foundName === t.expectedName;
  const matchOk = res.match === t.expectedMatch;
  const pass = nameOk && matchOk;
  if (!pass) allPassed = false;
  console.log(`Test ${i + 1}: ${t.desc}`);
  console.log(`  -> Name: "${res.foundName}" (Expected: "${t.expectedName}") [${nameOk ? 'OK' : 'FAIL'}]`);
  console.log(`  -> Match: ${res.match} (Expected: ${t.expectedMatch}) [${matchOk ? 'OK' : 'FAIL'}]`);
  console.log(`  -> Status: ${pass ? 'PASS' : 'FAIL'}\n`);
});

if (allPassed) {
  console.log('ALL 8 CANDIDATE SELECTION TESTS PASSED CLEANLY!');
} else {
  console.error('SOME CANDIDATE SELECTION TESTS FAILED');
  process.exit(1);
}
