const mongoose = require('mongoose');
const DemoIdentity = require('../models/DemoIdentity');

/**
 * Escape regular expression special characters to prevent regex injection
 */
const escapeRegex = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Privacy-first retrieval from MongoDB's fictional demoidentities collection.
 * 
 * - Enforces isDemo: true strictly on every query.
 * - Searches ONLY DemoIdentity collection (never User, Session, or other collections).
 * - Detects reference patterns (e.g. DEMO-AADHAAR-101) or lookup intent for names.
 * - Never returns unrelated records.
 * - Returns null if no lookup intent was detected.
 */
const retrieveDemoRecords = async (userMessage) => {
    // If DB is offline or disconnected, return null gracefully
    if (mongoose.connection.readyState !== 1) {
        return null;
    }

    if (!userMessage || typeof userMessage !== 'string') {
        return null;
    }

    const text = userMessage.trim();

    // 1. Detect explicit demo reference pattern (e.g. DEMO-AADHAAR-101, DEMO-VOTER-101, DEMO-PAN-104)
    const refMatch = text.match(/\b(DEMO-[A-Z]+-\d{3,4})\b/i);
    if (refMatch) {
        const demoRef = refMatch[1].toUpperCase();
        const record = await DemoIdentity.findOne({
            isDemo: true,
            demoReference: demoRef
        }).select('demoReference documentType name dateOfBirth gender address constituency state isDemo sampleNotice').lean();

        return {
            type: 'reference',
            query: demoRef,
            records: record ? [record] : []
        };
    }

    // 2. Detect lookup intent for personal names
    // Supports English and Hindi search prefixes: "Look up Aarav Sharma", "Find Priya Patel",
    // "Check voter Rohan Verma", "Details of Aarav Sharma", "आरव शर्मा का रिकॉर्ड खोजें", etc.
    const lookupPrefixRegex = /(?:look\s*up|search(?:\s+for)?|find|check(?:\s+record)?|verify|who\s+is|details\s+of|voter\s+info\s+for|record\s+(?:for|of)|show\s+me|खोजें|ढूंढें)\s+(?:voter\s+|sample\s+|record\s+|demo\s+)?([A-Za-z\u0900-\u097F\s]{2,40})/i;
    const lookupSuffixRegex = /([A-Za-z\u0900-\u097F\s]{2,40})\s+(?:ka\s+record|ki\s+details|voter\s+record|record\s+check|details\s+check|का\s+रिकॉर्ड|खोजें|ढूंढें)/i;

    let candidateName = '';
    const prefixMatch = text.match(lookupPrefixRegex);
    const suffixMatch = text.match(lookupSuffixRegex);

    if (prefixMatch) {
        candidateName = prefixMatch[1].trim();
    } else if (suffixMatch) {
        candidateName = suffixMatch[1].trim();
    }

    if (candidateName) {
        // Strip trailing punctuation and common conversational fillers in English and Hindi
        let cleaned = candidateName
            .replace(/[?.!;,]+$/, '')
            .replace(/(?:\s*(?:का|की|को))?\s*(?:रिकॉर्ड|जानकारी|विवरण|डिटेल्स)\s*$/gi, '')
            .replace(/\b(?:in\s+database|in\s+demo\s+db|in\s+db|please|details|record|voter)\b/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        // Common Devanagari transliteration mapping for demo names
        const hindiMap = {
            'आरव शर्मा': 'Aarav Sharma',
            'प्रिया पटेल': 'Priya Patel',
            'रोहन वर्मा': 'Rohan Verma',
            'अनन्या अय्यर': 'Ananya Iyer',
            'दिव्या देशमुख': 'Divya Deshmukh'
        };
        const queryName = hindiMap[cleaned] || cleaned;

        if (queryName.length >= 2) {
            // Search exact case-insensitive name in DemoIdentity collection
            const records = await DemoIdentity.find({
                isDemo: true,
                name: new RegExp('^' + escapeRegex(queryName) + '$', 'i')
            }).select('demoReference documentType name dateOfBirth gender address constituency state isDemo sampleNotice').lean();

            return {
                type: 'name',
                query: queryName,
                records: records || []
            };
        }
    }

    // Not a lookup query
    return null;
};

module.exports = { retrieveDemoRecords };
