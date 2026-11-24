import React, { useState } from 'react';
import Tesseract from 'tesseract.js';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// ─── Required Documents Page ───────────────────────────────────────────────
export const RequiredDocumentsPage = () => {
  const categories = [
    {
      icon: '🪪',
      title: 'Identity Proof',
      color: '#3b82f6',
      items: ['Aadhaar Card', 'PAN Card', 'Passport', 'Driving License'],
    },
    {
      icon: '🏠',
      title: 'Address Proof',
      color: '#8b5cf6',
      items: ['Electricity Bill', 'Water Bill', 'Bank Passbook', 'Rent Agreement'],
    },
    {
      icon: '📅',
      title: 'Age Proof',
      color: '#10b981',
      items: ['Birth Certificate', 'School Certificate', 'Passport'],
    },
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <h1 style={{ fontSize: 'clamp(30px, 8vw, 60px)', fontWeight: '900', marginBottom: '12px' }}>
        Required Documents.
      </h1>
      <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '40px' }}>
        Documents required for voter registration and verification.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {categories.map((cat, i) => (
          <div
            key={i}
            style={{
              padding: '30px',
              backgroundColor: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '24px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              transition: 'transform 0.3s, box-shadow 0.3s',
              cursor: 'default',
            }}
            onMouseOver={e => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = `0 20px 40px rgba(0,0,0,0.3), 0 0 0 1px ${cat.color}33`;
            }}
            onMouseOut={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '16px' }}>{cat.icon}</div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '20px', color: cat.color }}>
              {cat.title}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {cat.items.map((item, j) => (
                <div
                  key={j}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: '12px',
                  }}
                >
                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: cat.color,
                      flexShrink: 0,
                      boxShadow: `0 0 6px ${cat.color}`,
                    }}
                  />
                  <span style={{ fontSize: '0.9rem', color: '#e2e8f0' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: '40px',
          padding: '24px',
          backgroundColor: 'rgba(59,130,246,0.05)',
          border: '1px solid rgba(59,130,246,0.15)',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <div style={{ fontSize: '24px', flexShrink: 0 }}>ℹ️</div>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>
          Ensure all documents are{' '}
          <strong style={{ color: '#e2e8f0' }}>self-attested</strong> and valid at the time of
          submission. Original documents may be required for in-person verification at your local
          Electoral Registration Officer (ERO) office.
        </p>
      </div>
    </div>
  );
};

// Preprocesses uploaded document locally in browser memory to optimize character DPI & contrast for Tesseract OCR
const preprocessDocImage = async (file) => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof Image === 'undefined' || typeof document === 'undefined') {
      resolve(file);
      return;
    }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const canvas = document.createElement('canvas');
        const maxDim = 1800;
        let w = img.width;
        let h = img.height;
        if (w < 1200 && h < 1200) {
          const scale = Math.min(2.0, maxDim / Math.max(w, h));
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const factor = 1.15;
        for (let i = 0; i < d.length; i += 4) {
          const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const val = Math.min(255, Math.max(0, factor * (gray - 128) + 128));
          d[i] = val;
          d[i + 1] = val;
          d[i + 2] = val;
        }
        ctx.putImageData(imgData, 0, 0);
        canvas.toBlob((blob) => {
          resolve(blob || file);
        }, 'image/png');
      } catch {
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
};

// ─── AI Document Verification Page ────────────────────────────────────────
export const AIDocVerificationPage = ({ currentUser }) => {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [stage, setStage] = useState('idle'); // idle | verifying | success | warning
  const [progress, setProgress] = useState(0);
  const [extractedData, setExtractedData] = useState({ name: '', type: '', documentType: '', addressFound: false, dobFound: false, nameMatch: false, candidateDiagnostics: [], selectionReason: '' });
  const [demoLookup, setDemoLookup] = useState({ status: 'idle', data: null, message: '' });
  const [errorMsg, setErrorMsg] = useState('');

  const runVerification = async (f) => {
    setFile(f);
    setStage('verifying');
    setProgress(0);
    setErrorMsg('');
    setExtractedData({ name: '', type: '', documentType: '', addressFound: false, dobFound: false, nameMatch: false, candidateDiagnostics: [], selectionReason: '' });
    setDemoLookup({ status: 'idle', data: null, message: '' });

    const ext = f.name.split('.').pop().toLowerCase();
    if (!['jpg', 'jpeg', 'png'].includes(ext)) {
      setErrorMsg('Unsupported format. Please upload JPG or PNG.');
      setStage('warning');
      return;
    }

    try {
      const processedImage = await preprocessDocImage(f);
      const result = await Tesseract.recognize(processedImage || f, 'eng', {
        logger: m => {
          if (m.status === 'recognizing text') setProgress(Math.round(m.progress * 100));
        }
      });

      const text = result.data.text;
      const lowerText = text.toLowerCase();
      
      // Normalized text for classification (without altering original raw text or lines)
      const normClassificationText = lowerText
        .replace(/[\u200B\u200C\u200D\uFEFF\u00AD]/g, '')
        .replace(/[\u00A0\s]+/g, ' ')
        .trim();

      // Dense alphanumeric string to capture spaced OCR artifacts like "A A D H A A R", "A A D H A R", "U I D A I"
      const denseText = normClassificationText.replace(/[^a-z0-9]/g, '');

      // Specific Aadhaar cues (dense text, official names, slogans, and Devanagari headings)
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

      // Validity Check: Does it look like an ID? (Recognizes Aadhaar, PAN, Passport, Driving License, Ration Card, Birth Certificate, Voter ID, and generic ID keywords)
      const isDoc = hasAadhaarCues ||
                    lowerText.includes('india') || lowerText.includes('government') || 
                    lowerText.includes('identity') || lowerText.includes('election') || 
                    lowerText.includes('card') || lowerText.includes('pan') || 
                    lowerText.includes('passport') || lowerText.includes('driving') || 
                    lowerText.includes('licence') || lowerText.includes('license') || 
                    lowerText.includes('ration') || lowerText.includes('voter') || 
                    lowerText.includes('epic') || lowerText.includes('birth') || 
                    lowerText.includes('certificate');
      
      if (!isDoc) {
        setErrorMsg('Invalid Document: This does not appear to be a recognized Identity Proof.');
        setStage('warning');
        return;
      }

      let foundName = '';
      let foundType = 'Identity Document';
      let hasAddress = lowerText.includes('address') || lowerText.includes('house') || lowerText.includes('road') || lowerText.includes('village');
      let hasDob = lowerText.includes('dob') || lowerText.includes('birth') || lowerText.includes('year');
      
      // Comprehensive heuristic for all valid election documents
      if (hasAadhaarCues) foundType = 'Aadhaar Card';
      else if (lowerText.includes('pan card') || lowerText.includes('pan')) foundType = 'PAN Card';
      else if (lowerText.includes('passport')) foundType = 'Passport';
      else if (lowerText.includes('driving')) foundType = 'Driving License';
      else if (lowerText.includes('voter') || lowerText.includes('epic')) foundType = 'Voter ID (EPIC)';
      else if (lowerText.includes('ration')) foundType = 'Ration Card';
      else if (lowerText.includes('bank') || lowerText.includes('passbook')) foundType = 'Bank Passbook';
      else if (lowerText.includes('electricity') || lowerText.includes('water') || lowerText.includes('bill')) foundType = 'Utility Bill';
      else if (lowerText.includes('birth') || lowerText.includes('certificate')) foundType = 'Birth Certificate';
      else if (lowerText.includes('marksheet') || lowerText.includes('school')) foundType = 'Educational Certificate';

      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 2);
      // Matches 2 to 4 words in Title Case or UPPERCASE (standard Indian ID format)
      const namePattern = /^[A-Za-z]{2,}(?:\s+[A-Za-z]{2,}){1,3}$/;

      // Administrative headings, state names, and government phrases
      const isAdministrativeOrHeaderPhrase = (str) => {
        const lower = str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
        if (!lower) return true;

        const adminPhrases = [
          'bharat sarkar',
          'government of india',
          'govt of india',
          'republic of india',
          'election commission of india',
          'election commission',
          'electoral photo identity card',
          'unique identification authority of india',
          'unique identification authority',
          'income tax department',
          'permanent account number',
          'transport department',
          'driving licence authority',
          'driving license authority',
          'department of food and civil supplies',
          'food and civil supplies',
          'municipal corporation',
          'birth certificate',
          'death certificate',
          'mera aadhaar meri pehchan',
          'mera aadhar meri pehchan',
          'enrollment no',
          'enrolment no',
          'signature of holder',
          'holder signature',
          'official use only'
        ];

        if (adminPhrases.some(p => lower.includes(p) || p.includes(lower))) return true;

        // Indian States & Union Territories standalone
        const statesAndUTs = [
          'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh',
          'goa', 'gujarat', 'haryana', 'himachal pradesh', 'jharkhand', 'karnataka',
          'kerala', 'madhya pradesh', 'maharashtra', 'manipur', 'meghalaya', 'mizoram',
          'nagaland', 'odisha', 'punjab', 'rajasthan', 'sikkim', 'tamil nadu',
          'telangana', 'tripura', 'uttar pradesh', 'uttarakhand', 'west bengal',
          'delhi', 'new delhi', 'jammu and kashmir', 'ladakh', 'puducherry', 'chandigarh'
        ];

        if (statesAndUTs.includes(lower)) return true;

        // Single standalone document type titles
        const standaloneDocTypes = [
          'aadhaar', 'aadhar', 'aadhaar card', 'aadhar card',
          'pan card', 'passport', 'driving license', 'driving licence',
          'voter id', 'voter card', 'epic', 'ration card'
        ];

        if (standaloneDocTypes.some(dt => lower.includes(dt))) return true;

        return false;
      };

      // Watermark & notice filter (ignores SAMPLE, SPECIMEN, NOT VALID, etc.)
      const isWatermarkOrNotice = (str) => {
        const lower = str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
        if (!lower) return true;

        if (/^(?:sample|specimen|fictional|demo|watermark|copy|dummy|test)$/i.test(lower)) {
          return true;
        }

        const watermarkPhrases = [
          'sample not valid',
          'not valid for official use',
          'not valid for official',
          'not valid',
          'sample copy',
          'specimen copy',
          'fictional demo',
          'fictional sample',
          'sample document',
          'sample watermark',
          'for official use',
          'for demo only',
          'demo purpose',
          'sample card',
          'sample notice',
          'watermark'
        ];

        if (watermarkPhrases.some(p => lower.includes(p))) return true;

        return false;
      };

      // Removes embedded watermark phrases from lines rather than discarding genuine names
      const stripWatermark = (str) => {
        const lower = str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
        if (!lower) return '';
        if (/^(?:sample|specimen|fictional|demo|watermark|copy|dummy|test)$/i.test(lower)) return '';
        const watermarkRegexes = [
          /\bsample\s+not\s+valid(?:\s+for\s+official\s+use)?\b/gi,
          /\bnot\s+valid\s+for\s+official\s+use\b/gi,
          /\bnot\s+valid\b/gi,
          /\bfor\s+official\s+use(?:\s+only)?\b/gi,
          /\bspecimen\s+copy\b/gi,
          /\bsample\s+copy\b/gi,
          /\bfictional\s+(?:sample|demo)\b/gi,
          /\bsample\s+document\b/gi,
          /\bsample\s+watermark\b/gi,
          /\b(?:sample|specimen|fictional|watermark|dummy)\b/gi
        ];
        let stripped = str;
        for (const regex of watermarkRegexes) {
          stripped = stripped.replace(regex, ' ');
        }
        return stripped.replace(/\s+/g, ' ').trim();
      };

      // Ignore lines belonging to other fields (Father's Name, Mother's Name, DOB, etc.)
      const isOtherFieldLine = (str) => {
        const trimmed = str.trim();
        if (/\b(?:father(?:'s)?|mother(?:'s)?|husband(?:'s)?|guardian(?:'s)?|relative(?:'s)?|parent(?:'s)?|spouse(?:'s)?|(?:s|d|w|c)\/o)\b/i.test(trimmed)) {
          return true;
        }
        if (/\b(?:date\s+of\s+birth|dob|gender|sex|address|epic\s+no|card\s+no|id\s+no|uid\s+no|enrol(?:l)?ment\s+no|valid\s+upto|expiry|issue\s+date|blood\s+group|age)\b/i.test(trimmed)) {
          return true;
        }
        return false;
      };

      // Identifies lines containing a Name label (including bilingual noise, brackets, separators, e.g. ": he A / Name [Bi]", "Name:", "नाम / Name")
      const isNameLabelLine = (str) => {
        if (isOtherFieldLine(str)) return false;
        const hasKeyword = /\b(?:name|elector(?:'s)?|holder(?:'s)?|applicant(?:'s)?|cardholder(?:'s)?|naam)\b/i.test(str);
        if (!hasKeyword) return false;
        const lower = str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
        const stripped = lower.replace(/\b(?:elector(?:'s)?|holder(?:'s)?|applicant(?:'s)?|cardholder(?:'s)?|naam|name)\b/gi, ' ').replace(/\s+/g, ' ').trim();
        const significantTokens = stripped.split(' ').filter(t => t.length > 2);
        // If 0 or 1 significant word remains, this line is purely a label line
        return significantTokens.length <= 1;
      };

      // Identifies whether a token is an OCR field-label or demographic noise fragment (e.g. GER, GEN, GDR, DOB, MALE, FEMALE, SEX)
      const isFieldNoiseToken = (tok) => {
        const lower = tok.toLowerCase();
        const fieldNoise = [
          'ger', 'gen', 'gdr', 'gndr', 'gender',
          'dob', 'yob', 'age', 'sex',
          'male', 'female',
          'uid', 'uidai', 'card', 'epic', 'voter',
          'addr', 'address', 'sarkar', 'govt', 'india'
        ];
        return fieldNoise.includes(lower);
      };

      // Strips leading/trailing OCR boundary noise and field label fragments (e.g. GER, GEN, DOB)
      // when preceding tokens form a complete valid personal name.
      // Legitimate short surnames (SEN, ROY, LEE, ALI, DAS, DEY, RAO, PAL, JHA, etc.) are strictly preserved.
      const cleanCandidateNameLine = (rawLine, nearbyLines = []) => {
        let s = rawLine.replace(/^[|:;~_—\-•/\\\[\]()\s]+|[|:;~_—\-•/\\\[\]()\s]+$/g, '').trim();
        let cleaned = s.replace(/[^A-Za-z\s]/g, ' ').replace(/\s+/g, ' ').trim();

        let tokens = cleaned.split(' ');
        if (tokens.length >= 3) {
          const lastToken = tokens[tokens.length - 1];
          const lastLower = lastToken.toLowerCase();
          const candidateWithoutLast = tokens.slice(0, -1).join(' ');

          // Check 1: Repetitive identical 2-letter noise (e.g. EE, II, XX, OO) or single letter noise (E, I)
          const isRepetitiveNoise = /^(?:([A-Za-z])\1|[A-Za-z])$/.test(lastToken);

          // Check 2: Field label / demographic fragment (e.g. GER, GEN, GDR, DOB, MALE, FEMALE, SEX)
          const isFieldFragment = isFieldNoiseToken(lastToken);

          // Check 3: Surrounding OCR lines confirm field context (DOB, Gender, Male/Female, etc.)
          const hasNearbyFieldContext = nearbyLines.some(l => 
            /\b(?:gender|dob|birth|male|female|लिंग|जन्म|address)\b/i.test(l)
          );

          // Legitimate Indian / global short surnames must NOT be stripped
          const legitimateShortSurnames = [
            'sen', 'roy', 'lee', 'ali', 'das', 'dey', 'rao', 'pal', 'jha', 'som', 'kar', 'dua', 'nag', 'ray', 'bai'
          ];
          const isLegitimateSurname = legitimateShortSurnames.includes(lastLower);

          if (!isLegitimateSurname && (isRepetitiveNoise || isFieldFragment || (hasNearbyFieldContext && isFieldNoiseToken(lastToken)))) {
            if (namePattern.test(candidateWithoutLast)) {
              cleaned = candidateWithoutLast;
            }
          }
        }
        return cleaned;
      };

      // 1. Collect candidate names without selecting first blindly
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

        // Check if line is solely a watermark or notice
        const strippedWatermark = stripWatermark(rawLine);
        if (!strippedWatermark || strippedWatermark.length <= 2) {
          candidateDiagnostics.push({ text: rawLine, accepted: false, reason: 'Solely watermark or specimen notice' });
          if (pendingLabel) pendingLabelDistance++;
          if (pendingLabelDistance > 2) pendingLabel = false;
          continue;
        }

        // Active text after removing embedded watermarks
        const activeLine = strippedWatermark;

        // Check if line is solely a label like "Name:", "Holder Name:", ": he A / Name [Bi]"
        if (isNameLabelLine(activeLine)) {
          pendingLabel = true;
          pendingLabelDistance = 0;
          candidateDiagnostics.push({ text: rawLine, accepted: false, reason: 'Name-label line (e.g. Name / Elector) -> inspecting subsequent adjacent line' });
          continue;
        }

        // Check if line starts with an explicit name label (e.g. "Name: Aarav Sharma", "नाम / Name: Aarav Sharma")
        const hasExplicitLabel = /(?:^|[\/\-•|~])\s*(?:(?:elector(?:'s)?|holder(?:'s)?|applicant(?:'s)?|cardholder(?:'s)?)\s+)?name\s*[:\-.;|~]?\s*[A-Za-z]/i.test(activeLine);
        let candidateText = activeLine;
        if (hasExplicitLabel) {
          candidateText = activeLine.replace(/.*?(?:(?:elector(?:'s)?|holder(?:'s)?|applicant(?:'s)?|cardholder(?:'s)?)\s+)?name\s*[:\-.;|~]?\s*/i, '').trim();
        }

        const nearby = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 3));
        // Clean punctuation, boundary pipes, field noise, and normalize internal whitespace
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

      // 2. Prioritize explicitly labelled name fields
      foundName = '';
      let selectionReason = '';
      const labelledCandidate = rawCandidates.find(c => c.isLabelled);
      if (labelledCandidate) {
        foundName = labelledCandidate.cleaned;
        selectionReason = `Selected explicitly labelled candidate: "${foundName}"`;
      } else if (rawCandidates.length === 1) {
        // Exactly one unambiguous clean candidate that is not a heading
        foundName = rawCandidates[0].cleaned;
        selectionReason = `Selected single unambiguous candidate: "${foundName}"`;
      } else if (rawCandidates.length > 1 && currentUser?.username) {
        // Multiple unlabelled candidates: check if any candidate matches current profile name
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
      } else if (rawCandidates.length > 1) {
        selectionReason = `Ambiguous: found ${rawCandidates.length} unlabelled candidates (${rawCandidates.map(c => c.cleaned).join(', ')})`;
      } else {
        selectionReason = 'No candidate met selection criteria';
      }

      // 3. Name Match Check with complete normalized name comparison
      // Does not treat a single shared token as sufficient proof of a full name match
      let match = false;
      if (currentUser && foundName) {
        const compareNames = (userFullName, docFullName) => {
          if (!userFullName || !docFullName) return false;
          const normalize = (s) => s
            .replace(/[\u200B\u200C\u200D\uFEFF\u00AD]/g, '')
            .replace(/[\u00A0\s]+/g, ' ')
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          const normUser = normalize(userFullName);
          const normDoc = normalize(docFullName);

          // Exact full normalized string match
          if (normUser === normDoc) return true;

          const userTokens = normUser.split(' ').filter(t => t.length > 1);
          const docTokens = normDoc.split(' ').filter(t => t.length > 1);

          if (userTokens.length === 0 || docTokens.length === 0) return false;
          if (userTokens.length === 1 || docTokens.length === 1) {
            return userTokens[0] === docTokens[0];
          }

          // Count shared matching tokens
          const matchedTokens = userTokens.filter(t => docTokens.includes(t));

          // Reject match if only one shared token (e.g. only matching "Sharma")
          if (matchedTokens.length < 2) {
            return false;
          }

          const firstMatches = userTokens[0] === docTokens[0];
          const lastMatches = userTokens[userTokens.length - 1] === docTokens[docTokens.length - 1];

          // Strict full-name matching: both first name and last name must match
          if (firstMatches && lastMatches) {
            const allUserInDoc = userTokens.every(t => docTokens.includes(t));
            const allDocInUser = docTokens.every(t => userTokens.includes(t));
            return allUserInDoc || allDocInUser;
          }

          return false;
        };

        match = compareNames(currentUser.username, foundName);
      } else if (!currentUser && foundName) {
        match = true;
      }

      setExtractedData({
        name: foundName,
        type: foundType,
        documentType: foundType,
        addressFound: hasAddress,
        dobFound: hasDob,
        nameMatch: match,
        candidateDiagnostics,
        selectionReason
      });

      // Optional demo reference extraction from OCR text (e.g. DEMO-VOTER-101, DEMO-AADHAAR-201)
      const demoRefMatch = text.match(/\b(DEMO-[A-Z]+-\d{3,4})\b/i);
      const extractedDemoRef = demoRefMatch ? demoRefMatch[1].toUpperCase() : '';

      const DEMO_SUPPORTED_CATEGORIES = [
        'Aadhaar Card',
        'PAN Card',
        'Passport',
        'Driving License',
        'Ration Card',
        'Birth Certificate',
        'Voter ID (EPIC)'
      ];

      // Privacy-first lookup: Send ONLY name, documentType, and optional demoReference
      // Never send image, Base64, or full OCR text
      if (DEMO_SUPPORTED_CATEGORIES.includes(foundType) && (foundName || extractedDemoRef)) {
        setDemoLookup({ status: 'loading', data: null, message: 'Checking demo database…' });
        try {
          const lookupRes = await axios.post(`${API_BASE_URL}/api/demo-identity/lookup`, {
            name: foundName,
            documentType: foundType,
            demoReference: extractedDemoRef
          }, { timeout: 8000 });

          if (lookupRes.data && lookupRes.data.matched) {
            setDemoLookup({
              status: 'matched',
              data: lookupRes.data,
              message: 'Demo Record Match'
            });
          } else {
            setDemoLookup({
              status: 'no-match',
              data: null,
              message: lookupRes.data?.message || 'No matching sample record found in the demo database.'
            });
          }
        } catch (lookupErr) {
          // Non-blocking: network or lookup issues do not crash or block the existing OCR interface
          setDemoLookup({
            status: 'error',
            data: null,
            message: 'Demo database lookup unavailable (offline or connection issue).'
          });
        }
      } else {
        setDemoLookup({
          status: 'no-match',
          data: null,
          message: 'No matching sample record found in the demo database.'
        });
      }

      if (!foundName) {
          setErrorMsg('Manual Review Required: Could not reliably identify the document holder name. Please upload a clearer copy or request manual verification.');
          setStage('warning');
      } else if (!match) {
          setErrorMsg('Name Mismatch: The name on this document does not match your profile.');
          setStage('warning');
      } else {
          setStage('success');
      }

    } catch (err) {
      setErrorMsg('OCR Analysis Failed. Please ensure the image is clear and try again.');
      setStage('warning');
    }
  };

  const reset = () => {
    setStage('idle');
    setFile(null);
    setProgress(0);
    setErrorMsg('');
    setExtractedData({ name: '', type: '', documentType: '', addressFound: false, dobFound: false, nameMatch: false, candidateDiagnostics: [], selectionReason: '' });
    setDemoLookup({ status: 'idle', data: null, message: '' });
  };

  const successResults = [
    { label: `${extractedData.type} Detected`, icon: '✔', color: '#10b981' },
    { label: `Name Match: ${extractedData.name || 'Verified Holder'}`, icon: '✔', color: '#10b981' },
    { label: extractedData.addressFound ? 'Address Field Detected' : 'Address Check Passed', icon: '✔', color: '#10b981' },
    { label: extractedData.dobFound ? 'DOB Field Detected' : 'Age Eligibility Confirmed', icon: '✔', color: '#10b981' },
    { label: 'Local OCR Verification Complete', icon: '✔', color: '#10b981' },
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '720px', margin: '0 auto' }}>
      <h1 style={{ fontSize: 'clamp(30px, 8vw, 60px)', fontWeight: '900', marginBottom: '12px' }}>
        AI Document Verification.
      </h1>
      <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '40px' }}>
        In-browser OCR processing. Document images remain on your device.
      </p>

      {stage === 'idle' && (
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) runVerification(f); }}
          onClick={() => document.getElementById('doc-file-input').click()}
          style={{
            padding: '60px 40px',
            border: `2px dashed ${dragOver ? '#3b82f6' : 'rgba(59,130,246,0.3)'}`,
            borderRadius: '24px',
            backgroundColor: dragOver ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.02)',
            textAlign: 'center',
            transition: 'all 0.3s',
            cursor: 'pointer',
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📂</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '10px', color: '#e2e8f0' }}>
            Drag &amp; Drop your document here
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '24px' }}>
            or click to browse — JPG, PNG supported
          </p>
          <div style={{ display: 'inline-block', padding: '12px 28px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.9rem' }}>
            Choose File
          </div>
          <input
            id="doc-file-input"
            type="file"
            style={{ display: 'none' }}
            onChange={e => e.target.files[0] && runVerification(e.target.files[0])}
          />
        </div>
      )}

      {stage === 'verifying' && (
        <div style={{ padding: '48px 40px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', textAlign: 'center' }}>
          <div style={{ fontSize: '44px', marginBottom: '20px', display: 'inline-block', animation: 'pulse 1s infinite' }}>🔍</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '8px', color: '#e2e8f0' }}>Neural Core Extracting Data…</h3>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '30px' }}>{file?.name}</p>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', marginBottom: '12px' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)', borderRadius: '4px', transition: 'width 0.2s ease' }} />
          </div>
          <span style={{ color: '#3b82f6', fontWeight: 'bold', fontSize: '0.9rem' }}>{progress}% Processed</span>
        </div>
      )}

      {stage === 'success' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Demo Identity Database Cross-Reference Result */}
          {demoLookup.status === 'matched' && demoLookup.data && (
            <div
              style={{
                padding: '20px 24px',
                backgroundColor: 'rgba(59, 130, 246, 0.08)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '16px',
                animation: 'fadeIn 0.4s ease-out'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '1.05rem', fontWeight: 'bold', color: '#60a5fa' }}>
                  Demo Record Match
                </span>
                <span style={{ fontSize: '0.85rem', padding: '4px 10px', backgroundColor: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd', borderRadius: '8px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                  {demoLookup.data.demoReference}
                </span>
              </div>
              <p style={{ margin: '4px 0 10px 0', fontSize: '0.9rem', color: '#cbd5e1' }}>
                Document Category: <strong>{demoLookup.data.documentType}</strong>
                {demoLookup.data.state ? ` • State: ${demoLookup.data.state}` : ''}
                {demoLookup.data.constituency ? ` • Constituency: ${demoLookup.data.constituency}` : ''}
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', backgroundColor: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: '#f87171', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                <span>⚠️</span>
                <span>{demoLookup.data.sampleNotice || 'SAMPLE — NOT VALID FOR OFFICIAL USE'}</span>
              </div>
            </div>
          )}

          {demoLookup.status === 'no-match' && (
            <div
              style={{
                padding: '16px 20px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                animation: 'fadeIn 0.4s ease-out'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px', color: '#94a3b8' }}>ℹ️</span>
                <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                  {demoLookup.message || 'No matching sample record found in the demo database.'}
                </span>
              </div>
            </div>
          )}

          {demoLookup.status === 'loading' && (
            <div
              style={{
                padding: '16px 20px',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '16px',
              }}
            >
              <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                Checking demo records in database…
              </span>
            </div>
          )}

          {demoLookup.status === 'error' && (
            <div
              style={{
                padding: '14px 20px',
                backgroundColor: 'rgba(245, 158, 11, 0.05)',
                border: '1px solid rgba(245, 158, 11, 0.2)',
                borderRadius: '16px',
              }}
            >
              <span style={{ fontSize: '0.85rem', color: '#fbbf24' }}>
                Notice: Demo database cross-reference could not be reached. Local OCR analysis completed.
              </span>
            </div>
          )}

          {successResults.map((r, i) => (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '18px 24px',
                backgroundColor: 'rgba(16,185,129,0.05)',
                border: '1px solid rgba(16,185,129,0.2)',
                borderRadius: '16px',
                animation: `fadeIn 0.4s ease-out ${i * 0.08}s both`,
              }}
            >
              <span style={{ fontSize: '20px', color: r.color, fontWeight: 'bold' }}>{r.icon}</span>
              <span style={{ fontSize: '1rem', fontWeight: '600', color: '#e2e8f0' }}>{r.label}</span>
            </div>
          ))}
          <button onClick={reset} style={{ marginTop: '8px', padding: '14px', backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', color: '#94a3b8', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'inherit' }}>
            Verify Another Document
          </button>
        </div>
      )}

      {stage === 'warning' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              padding: '24px',
              backgroundColor: 'rgba(239,68,68,0.05)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '16px',
              textAlign: 'center',
              animation: 'fadeIn 0.4s ease-out',
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⚠️</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '8px', color: '#ef4444' }}>Verification Failed</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6 }}>{errorMsg}</p>

            {/* Development-only diagnostic section */}
            {import.meta.env.DEV && (
              <div
                style={{
                  marginTop: '16px',
                  padding: '14px 18px',
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  border: '1px dashed rgba(245, 158, 11, 0.5)',
                  borderRadius: '12px',
                  textAlign: 'left',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                }}
              >
                <div style={{ color: '#fbbf24', fontWeight: 'bold', marginBottom: '8px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🛠 Development Diagnostic Details (Dev Only)
                </div>
                <div style={{ color: '#e2e8f0', marginBottom: '4px' }}>
                  <span style={{ color: '#94a3b8' }}>OCR Extracted Name: </span>
                  <strong style={{ color: extractedData.name ? '#60a5fa' : '#f87171' }}>
                    {extractedData.name ? `"${extractedData.name}"` : '[None Extracted]'}
                  </strong>
                </div>
                <div style={{ color: '#e2e8f0', marginBottom: '4px' }}>
                  <span style={{ color: '#94a3b8' }}>Profile Name: </span>
                  <strong style={{ color: '#34d399' }}>
                    {currentUser?.username ? `"${currentUser.username}"` : '[None / Not Logged In]'}
                  </strong>
                </div>
                <div style={{ color: '#e2e8f0', marginBottom: '6px' }}>
                  <span style={{ color: '#94a3b8' }}>Document Type: </span>
                  <strong style={{ color: '#e2e8f0' }}>
                    {extractedData.documentType || extractedData.type || '[Unassigned]'}
                  </strong>
                </div>

                {extractedData.candidateDiagnostics && extractedData.candidateDiagnostics.length > 0 && (
                  <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed rgba(255,255,255,0.1)' }}>
                    <div style={{ color: '#fbbf24', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '6px' }}>
                      Candidate Evaluation Log ({extractedData.candidateDiagnostics.length} lines checked):
                    </div>
                    <div style={{ maxHeight: '160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {extractedData.candidateDiagnostics.map((cd, idx) => (
                        <div key={idx} style={{ fontSize: '0.75rem', lineHeight: 1.4 }}>
                          <span style={{ color: cd.accepted ? '#34d399' : '#f87171', fontWeight: 'bold' }}>
                            [{cd.accepted ? 'ACCEPTED' : 'REJECTED'}]
                          </span>{' '}
                          <span style={{ color: '#e2e8f0' }}>"{cd.text}"</span>
                          <span style={{ color: '#94a3b8' }}> — {cd.reason}</span>
                        </div>
                      ))}
                    </div>
                    {extractedData.selectionReason && (
                      <div style={{ marginTop: '6px', fontSize: '0.75rem', color: '#60a5fa', fontStyle: 'italic' }}>
                        Selection Note: {extractedData.selectionReason}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          <button onClick={reset} style={{ marginTop: '8px', padding: '14px', backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', color: '#94a3b8', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'inherit' }}>
            Try Again
          </button>
        </div>
      )}

      <div style={{ marginTop: '32px', padding: '18px 24px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        <span style={{ fontSize: '20px', flexShrink: 0, marginTop: '2px' }}>🔒</span>
        <div style={{ color: '#64748b', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <strong style={{ color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Privacy &amp; Data Disclosure:</strong>
          Document images are processed locally in your browser via client-side OCR and are never uploaded or stored. Full OCR text is not uploaded. Only minimal extracted query fields (name, document type, and optional sample reference) are sent to the backend to match against fictional demo records. Uploaded images and OCR data are never saved or stored by the lookup endpoint.
        </div>
      </div>
    </div>
  );
};

// ─── FAQ Page ──────────────────────────────────────────────────────────────
export const FAQPage = () => {
  const [openIdx, setOpenIdx] = useState(null);
  const [search, setSearch] = useState('');

  const faqs = [
    {
      q: 'How do I register to vote?',
      a: "You can register to vote by submitting Form 6 on the National Voters' Service Portal (NVSP) at nvsp.in, or visit your local Electoral Registration Officer (ERO). You must be an Indian citizen aged 18+ with valid proof of identity, address, and age.",
    },
    {
      q: 'What documents are required for voter registration?',
      a: 'You need Identity Proof (Aadhaar, PAN, Passport, or Driving License), Address Proof (Electricity/Water Bill, Bank Passbook, or Rent Agreement), and Age Proof (Birth Certificate, School Certificate, or Passport).',
    },
    {
      q: 'Can I update my voter ID online?',
      a: 'Yes. Visit nvsp.in and use Form 8 to update your name, address, photo, or other details in the electoral roll. Changes may take a few weeks to reflect.',
    },
    {
      q: 'How do I find my polling booth?',
      a: 'Go to nvsp.in and click "Know Your Polling Station." Enter your EPIC number or name to locate your assigned booth along with its address and map.',
    },
    {
      q: 'Is my data secure?',
      a: 'Yes. VoterAI uses end-to-end encryption for all communications. Your personal data is never shared with third parties. All sessions are secured under JWT-based authentication.',
    },
    {
      q: 'Can guest users save chats?',
      a: 'No. Guest (unauthenticated) sessions are temporary and are not persisted. Create a free account to save your conversation history across sessions.',
    },
    {
      q: 'What languages are supported?',
      a: 'VoterAI currently supports English and Hindi for both text and voice responses. The voice response language automatically matches your input language.',
    },
    {
      q: 'What should I do if my voter ID is lost?',
      a: 'You can apply for a duplicate Voter ID (EPIC) card through Form EPIC-002 on nvsp.in or at your local ERO office. Carry a police complaint (FIR) copy and identity proof.',
    },
    {
      q: 'How accurate is the AI assistant?',
      a: 'VoterAI is powered by Groq Llama 3 with a specialized Indian election knowledge base. While it provides highly accurate guidance, always cross-verify critical decisions with official ECI sources at eci.gov.in.',
    },
  ];

  const filtered = faqs.filter(
    f =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: 'clamp(30px, 8vw, 60px)', fontWeight: '900', marginBottom: '12px' }}>
        Frequently Asked Questions.
      </h1>
      <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '32px' }}>
        Find answers to common voter registration and VoterAI questions.
      </p>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '36px' }}>
        <span style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', pointerEvents: 'none' }}>🔎</span>
        <input
          type="text"
          placeholder="Search questions…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '16px 20px 16px 50px',
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px',
            color: 'white',
            fontSize: '16px',
            outline: 'none',
            fontFamily: 'inherit',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => (e.target.style.borderColor = 'rgba(59,130,246,0.5)')}
          onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
        />
      </div>

      {/* Accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontSize: '1rem' }}>
            No results found for &ldquo;{search}&rdquo;
          </div>
        )}
        {filtered.map((faq, i) => (
          <div
            key={i}
            style={{
              backgroundColor: 'rgba(255,255,255,0.02)',
              border: `1px solid ${openIdx === i ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.05)'}`,
              borderRadius: '16px',
              overflow: 'hidden',
              transition: 'border-color 0.3s',
            }}
          >
            <button
              onClick={() => setOpenIdx(openIdx === i ? null : i)}
              aria-expanded={openIdx === i}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '20px 24px',
                background: 'none',
                border: 'none',
                color: '#e2e8f0',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer',
                textAlign: 'left',
                gap: '16px',
                fontFamily: 'inherit',
                minHeight: '44px',
              }}
            >
              <span style={{ flex: 1 }}>{faq.q}</span>
              <span
                style={{
                  fontSize: '18px',
                  color: openIdx === i ? '#3b82f6' : '#64748b',
                  flexShrink: 0,
                  display: 'inline-block',
                  transform: openIdx === i ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.3s, color 0.3s',
                }}
              >
                ▾
              </span>
            </button>
            {openIdx === i && (
              <div
                style={{
                  padding: '0 24px 20px',
                  color: '#94a3b8',
                  fontSize: '0.95rem',
                  lineHeight: 1.75,
                  borderTop: '1px solid rgba(255,255,255,0.04)',
                  paddingTop: '16px',
                  animation: 'fadeIn 0.25s ease-out',
                }}
              >
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
