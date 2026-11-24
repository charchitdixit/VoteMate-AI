import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read NewSections.jsx source code
const code = fs.readFileSync(path.join(__dirname, 'src/pages/NewSections.jsx'), 'utf8');

console.log('=== COMPREHENSIVE TEST SUITE: CLASSIFICATION, EXTRACTION & BACKEND LOOKUP ===\n');

// ── 1. Extract Classification Logic from NewSections.jsx ─────────────────────
function testClassification(text) {
  const lowerText = text.toLowerCase();
  
  // Logic from NewSections.jsx
  const normClassificationText = lowerText
    .replace(/[\u200B\u200C\u200D\uFEFF\u00AD]/g, '')
    .replace(/[\u00A0\s]+/g, ' ')
    .trim();

  const denseText = normClassificationText.replace(/[^a-z0-9]/g, '');

  const hasAadhaarCues = 
    denseText.includes('aadhaar') ||
    denseText.includes('aadhar') ||
    denseText.includes('uidai') ||
    normClassificationText.includes('unique identification authority of india') ||
    normClassificationText.includes('unique identification authority') ||
    normClassificationText.includes('unique identification') ||
    normClassificationText.includes('mera aadhaar') ||
    normClassificationText.includes('mera aadhar') ||
    text.includes('आधार') ||
    text.includes('पहचान प्राधिकरण') ||
    text.includes('विशिष्ट पहचान');

  const isDoc = hasAadhaarCues ||
                lowerText.includes('india') || lowerText.includes('government') || 
                lowerText.includes('identity') || lowerText.includes('election') || 
                lowerText.includes('card') || lowerText.includes('pan') || 
                lowerText.includes('passport') || lowerText.includes('driving') || 
                lowerText.includes('licence') || lowerText.includes('license') || 
                lowerText.includes('ration') || lowerText.includes('voter') || 
                lowerText.includes('epic') || lowerText.includes('birth') || 
                lowerText.includes('certificate');

  let foundType = 'Identity Document';
  if (hasAadhaarCues) foundType = 'Aadhaar Card';
  else if (lowerText.includes('pan card') || lowerText.includes('pan')) foundType = 'PAN Card';
  else if (lowerText.includes('passport')) foundType = 'Passport';
  else if (lowerText.includes('driving')) foundType = 'Driving License';
  else if (lowerText.includes('voter') || lowerText.includes('epic')) foundType = 'Voter ID (EPIC)';
  else if (lowerText.includes('ration')) foundType = 'Ration Card';
  else if (lowerText.includes('birth') || lowerText.includes('certificate')) foundType = 'Birth Certificate';

  return { isDoc, foundType };
}

console.log('--- TEST GROUP 1: Document Classification ---');
const classTests = [
  { text: 'GOVERNMENT OF INDIA\nA A D H A A R\nUnique Identification', expectedType: 'Aadhaar Card', label: 'Spaced "A A D H A A R"' },
  { text: 'GOVERNMENT OF INDIA\nA A D H A R\nUnique Identification', expectedType: 'Aadhaar Card', label: 'Spaced "A A D H A R"' },
  { text: 'GOVERNMENT OF INDIA\nU I D A I\nCard', expectedType: 'Aadhaar Card', label: 'Spaced "U I D A I"' },
  { text: 'Government of India\nAADHAAR\nName: Aarav Sharma', expectedType: 'Aadhaar Card', label: 'Standard "AADHAAR"' },
  { text: 'Unique Identification Authority of India\nEnrollment No', expectedType: 'Aadhaar Card', label: '"Unique Identification Authority of India"' },
  { text: 'भारत सरकार\nआधार - आम आदमी का अधिकार\nनाम: आरव शर्मा', expectedType: 'Aadhaar Card', label: 'Devanagari "आधार"' },
  { text: 'Republic of India\nIdentity Proof Document\nCard for demo use', expectedType: 'Identity Document', label: 'Generic ID without Aadhaar cues (NOT Aadhaar)' },
  { text: 'Election Commission of India\nElectoral Photo Identity Card (EPIC)', expectedType: 'Voter ID (EPIC)', label: 'Voter ID (EPIC)' },
  { text: 'Income Tax Department\nPermanent Account Number (PAN)', expectedType: 'PAN Card', label: 'PAN Card' },
];

let classPassed = true;
classTests.forEach((ct, i) => {
  const res = testClassification(ct.text);
  const ok = res.foundType === ct.expectedType;
  if (!ok) classPassed = false;
  console.log(`Test 1.${i + 1}: ${ct.label} -> "${res.foundType}" (Expected: "${ct.expectedType}") [${ok ? 'PASS' : 'FAIL'}]`);
});

// ── 2. Extract Candidate Extraction & Cleaning Logic from NewSections.jsx ────
console.log('\n--- TEST GROUP 2: Candidate Name Extraction & Noise Cleaning ---');
const npMatch = code.match(/const namePattern = (\/.*?\/[a-z]*);/);
globalThis.namePattern = eval(npMatch[1]);

// Extract isFieldNoiseToken
const fnMatch = code.match(/const isFieldNoiseToken = ([\s\S]*?);\s*\/\/ Strips leading\/trailing OCR boundary noise/);
globalThis.isFieldNoiseToken = new Function(`return (${fnMatch[1]});`)();

// Extract cleanCandidateNameLine
const ccMatch = code.match(/const cleanCandidateNameLine = ([\s\S]*?);\s*\/\/ 1\. Collect candidate/);
globalThis.cleanCandidateNameLine = new Function(`return (${ccMatch[1]});`)();

const extractionTests = [
  {
    raw: '| AARAV SHARMA GER',
    nearby: ['DOB: 12/04/2003', 'Gender: Male'],
    expected: 'AARAV SHARMA',
    label: 'Clean "GER" with nearby Gender/DOB field context'
  },
  {
    raw: 'AARAV SHARMA GEN',
    nearby: ['DOB: 12/04/2003', 'लिंग: पुरुष'],
    expected: 'AARAV SHARMA',
    label: 'Clean "GEN" field noise fragment'
  },
  {
    raw: 'AARAV SHARMA DOB',
    nearby: ['12/04/2003', 'Male'],
    expected: 'AARAV SHARMA',
    label: 'Clean trailing "DOB" token'
  },
  {
    raw: '| AARAV SHARMA EE',
    nearby: [],
    expected: 'AARAV SHARMA',
    label: 'Clean repetitive 2-letter noise "EE"'
  },
  {
    raw: 'AARAV SHARMA SEN',
    nearby: ['DOB: 12/04/2003', 'Gender: Male'],
    expected: 'AARAV SHARMA SEN',
    label: 'Preserve legitimate surname "SEN"'
  },
  {
    raw: 'AARAV SHARMA ROY',
    nearby: ['DOB: 12/04/2003'],
    expected: 'AARAV SHARMA ROY',
    label: 'Preserve legitimate surname "ROY"'
  },
  {
    raw: 'AARAV SHARMA LEE',
    nearby: [],
    expected: 'AARAV SHARMA LEE',
    label: 'Preserve legitimate surname "LEE"'
  },
  {
    raw: 'AARAV SHARMA ALI',
    nearby: [],
    expected: 'AARAV SHARMA ALI',
    label: 'Preserve legitimate surname "ALI"'
  }
];

let extractPassed = true;
extractionTests.forEach((et, i) => {
  const result = globalThis.cleanCandidateNameLine(et.raw, et.nearby);
  const ok = result === et.expected;
  if (!ok) extractPassed = false;
  console.log(`Test 2.${i + 1}: ${et.label}: "${et.raw}" -> "${result}" [${ok ? 'PASS' : 'FAIL'}]`);
});

// ── 3. Strict Full-Name Matching from NewSections.jsx ────────────────────────
console.log('\n--- TEST GROUP 3: Strict Full-Name Matching (compareNames) ---');
const cnMatch = code.match(/const compareNames = ([\s\S]*?);\s*match = compareNames/);
globalThis.compareNames = new Function(`return (${cnMatch[1]});`)();

const nameMatchTests = [
  { user: 'Aarav Sharma', doc: 'AARAV SHARMA', expected: true, label: 'Exact match (different casing)' },
  { user: 'Aarav Sharma', doc: 'Aarav K. Sharma', expected: true, label: 'Middle name/initial abbreviation' },
  { user: 'Aarav Sharma', doc: 'AARAV SHARMA GER', expected: false, label: 'Reject match if GER was not stripped (surname mismatch)' },
  { user: 'Aarav Sharma', doc: 'AARAV PATEL', expected: false, label: 'Reject match if only first name matches' },
  { user: 'Aarav Sharma', doc: 'PRIYA SHARMA', expected: false, label: 'Reject match if only last name matches' },
  { user: 'Aarav Sharma', doc: 'AARAV SHARMA PATEL', expected: false, label: 'Reject match with extra unverified surname' }
];

let matchPassed = true;
nameMatchTests.forEach((mt, i) => {
  const res = globalThis.compareNames(mt.user, mt.doc);
  const ok = res === mt.expected;
  if (!ok) matchPassed = false;
  console.log(`Test 3.${i + 1}: ${mt.label}: "${mt.user}" vs "${mt.doc}" -> ${res} [${ok ? 'PASS' : 'FAIL'}]`);
});

// ── 4. Live Backend Lookup Tests (/api/demo-identity/lookup) ─────────────────
console.log('\n--- TEST GROUP 4: Backend /api/demo-identity/lookup Tests ---');
async function runBackendTests() {
  let backendPassed = true;
  try {
    const fetchRes = await fetch('http://localhost:5000/api/demo-identity/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        documentType: 'Aadhaar Card'
      })
    });
    const data = await fetchRes.json();
    const ok = data.matched === true && data.demoReference === 'DEMO-AADHAAR-101';
    if (!ok) backendPassed = false;
    console.log(`Test 4.1: Aarav Sharma + Aadhaar Card -> matched: ${data.matched}, ref: "${data.demoReference}" [${ok ? 'PASS' : 'FAIL'}]`);
  } catch (err) {
    console.error('Test 4.1 FAILED (server unreachable):', err.message);
    backendPassed = false;
  }

  try {
    const fetchRes = await fetch('http://localhost:5000/api/demo-identity/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        documentType: 'Voter ID (EPIC)'
      })
    });
    const data = await fetchRes.json();
    const ok = data.matched === true && data.demoReference === 'DEMO-VOTER-101';
    if (!ok) backendPassed = false;
    console.log(`Test 4.2: Aarav Sharma + Voter ID (EPIC) -> matched: ${data.matched}, ref: "${data.demoReference}" [${ok ? 'PASS' : 'FAIL'}]`);
  } catch (err) {
    console.error('Test 4.2 FAILED:', err.message);
    backendPassed = false;
  }

  try {
    const fetchRes = await fetch('http://localhost:5000/api/demo-identity/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        documentType: 'PAN Card' // Aarav has no PAN card in demo DB
      })
    });
    const data = await fetchRes.json();
    const ok = data.matched === false;
    if (!ok) backendPassed = false;
    console.log(`Test 4.3: Aarav Sharma + PAN Card (Wrong Type) -> matched: ${data.matched} [${ok ? 'PASS' : 'FAIL'}]`);
  } catch (err) {
    console.error('Test 4.3 FAILED:', err.message);
    backendPassed = false;
  }

  try {
    const fetchRes = await fetch('http://localhost:5000/api/demo-identity/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Unregistered Name',
        documentType: 'Aadhaar Card'
      })
    });
    const data = await fetchRes.json();
    const ok = data.matched === false;
    if (!ok) backendPassed = false;
    console.log(`Test 4.4: Unregistered Name + Aadhaar Card -> matched: ${data.matched} [${ok ? 'PASS' : 'FAIL'}]`);
  } catch (err) {
    console.error('Test 4.4 FAILED:', err.message);
    backendPassed = false;
  }

  const allPassed = classPassed && extractPassed && matchPassed && backendPassed;
  console.log('\n======================================================');
  if (allPassed) {
    console.log('ALL TESTS PASSED SUCCESSFULLY!');
  } else {
    console.error('SOME TESTS FAILED!');
    process.exit(1);
  }
}

runBackendTests();
