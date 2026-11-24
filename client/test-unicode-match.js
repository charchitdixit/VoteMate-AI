import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read NewSections.jsx to extract the exact compareNames function
const newSectionsCode = fs.readFileSync(path.join(__dirname, 'src/pages/NewSections.jsx'), 'utf8');

// Extract compareNames implementation from source
const match = newSectionsCode.match(/const compareNames = ([\s\S]*?);\s*match = compareNames/);
if (!match) {
  console.error('FAILED to find compareNames in NewSections.jsx');
  process.exit(1);
}

// Evaluate compareNames from exact source
const compareNames = new Function(`return (${match[1]});`)();

console.log('--- RUNNING UNICODE NAME MATCHING TESTS FROM SOURCE ---');

const testCases = [
  {
    name: '"Aarav Sharma" matches "Aarav Sharma"',
    user: 'Aarav Sharma',
    doc: 'Aarav Sharma',
    expected: true
  },
  {
    name: '"Aarav\\u200B Sharma" matches "Aarav Sharma" (Zero-width space)',
    user: 'Aarav\u200B Sharma',
    doc: 'Aarav Sharma',
    expected: true
  },
  {
    name: '"Aarav Sharma" matches "Aarav\\u200B Sharma" (Zero-width space in doc)',
    user: 'Aarav Sharma',
    doc: 'Aarav\u200B Sharma',
    expected: true
  },
  {
    name: '"Aarav\\u00A0Sharma" matches "Aarav Sharma" (Non-breaking space)',
    user: 'Aarav\u00A0Sharma',
    doc: 'Aarav Sharma',
    expected: true
  },
  {
    name: '"Aarav Sharma" matches "Aarav\\u00A0Sharma" (Non-breaking space in doc)',
    user: 'Aarav Sharma',
    doc: 'Aarav\u00A0Sharma',
    expected: true
  },
  {
    name: '"Aarav Patel" does not match "Aarav Sharma"',
    user: 'Aarav Patel',
    doc: 'Aarav Sharma',
    expected: false
  },
  {
    name: '"Priya Patel" does not match "Aarav Sharma"',
    user: 'Priya Patel',
    doc: 'Aarav Sharma',
    expected: false
  },
  {
    name: 'Zero-width non-joiner: "Aar\\u200Cav Sharma" matches "Aarav Sharma"',
    user: 'Aar\u200Cav Sharma',
    doc: 'Aarav Sharma',
    expected: true
  },
  {
    name: 'Zero-width joiner: "Aar\\u200Dav Sharma" matches "Aarav Sharma"',
    user: 'Aar\u200Dav Sharma',
    doc: 'Aarav Sharma',
    expected: true
  },
  {
    name: 'BOM: "\\uFEFFAarav Sharma" matches "Aarav Sharma"',
    user: '\uFEFFAarav Sharma',
    doc: 'Aarav Sharma',
    expected: true
  },
  {
    name: 'Soft hyphen: "Aar\\u00ADav Sharma" matches "Aarav Sharma"',
    user: 'Aar\u00ADav Sharma',
    doc: 'Aarav Sharma',
    expected: true
  }
];

let allPassed = true;
testCases.forEach((tc, idx) => {
  const result = compareNames(tc.user, tc.doc);
  const passed = result === tc.expected;
  if (!passed) allPassed = false;
  console.log(`Test ${idx + 1}: ${tc.name} -> ${passed ? 'PASS' : 'FAIL (Got: ' + result + ')'}`);
});

if (allPassed) {
  console.log('\nAll 11 Unicode Name Matching tests PASSED cleanly!');
} else {
  console.error('\nSome tests FAILED.');
  process.exit(1);
}
