const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const DemoIdentity = require('../models/DemoIdentity');

/**
 * 7 Supported Document Categories for Fictional Demo Records
 */
const ALLOWED_CATEGORIES = [
    'Aadhaar Card',
    'PAN Card',
    'Passport',
    'Driving License',
    'Ration Card',
    'Birth Certificate',
    'Voter ID (EPIC)'
];

/**
 * Escape regular expression special characters to prevent regex injection
 */
const escapeRegex = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Safe client IP extraction without unsafe global trust-proxy configuration
 */
const getClientIp = (req) => {
    return req.ip || req.socket?.remoteAddress || '127.0.0.1';
};

/**
 * In-memory sliding window rate limiter: maximum 30 requests per minute per IP
 * Applies strictly to the demo lookup endpoint, returning HTTP 429 on limit exceeded.
 */
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 30;

// Periodic cleanup of expired entries every 5 minutes
const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of rateLimitMap.entries()) {
        const validTimestamps = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);
        if (validTimestamps.length === 0) {
            rateLimitMap.delete(ip);
        } else {
            rateLimitMap.set(ip, validTimestamps);
        }
    }
}, 5 * 60 * 1000);
if (cleanupInterval.unref) cleanupInterval.unref();

const demoLookupRateLimiter = (req, res, next) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const timestamps = rateLimitMap.get(ip) || [];

    const recentTimestamps = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);

    if (recentTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
        return res.status(429).json({
            matched: false,
            error: 'Too many requests. Maximum 30 requests per minute allowed. Please try again later.'
        });
    }

    recentTimestamps.push(now);
    rateLimitMap.set(ip, recentTimestamps);
    next();
};

/**
 * POST /api/demo-identity/lookup
 * Privacy-first lookup for fictional demo identity verification.
 * 
 * - Strictly read-only: never creates, modifies, or saves records.
 * - Always enforces { isDemo: true }.
 * - When both demoReference and name are supplied, requires BOTH to match the SAME record.
 * - Enforces strict type and length limits (name <= 100, demoReference <= 30).
 * - Only queries DemoIdentity collection (never User, Conversation, or Session).
 * - Never receives or saves image files or raw OCR text.
 * - Never logs names, references, or query payloads.
 */
router.post('/lookup', demoLookupRateLimiter, async (req, res) => {
    try {
        // Validate database connection state
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                matched: false,
                error: 'Database service is temporarily unavailable.'
            });
        }

        // Validate documentType (must be a non-empty string in ALLOWED_CATEGORIES)
        if (typeof req.body.documentType !== 'string') {
            return res.status(400).json({
                matched: false,
                error: 'documentType must be a string.'
            });
        }
        const documentType = req.body.documentType.trim();
        if (!documentType || !ALLOWED_CATEGORIES.includes(documentType)) {
            return res.status(400).json({
                matched: false,
                error: 'Invalid or unsupported documentType.'
            });
        }

        // Validate and sanitize name (max 100 characters)
        let name = '';
        if (req.body.name !== undefined && req.body.name !== null) {
            if (typeof req.body.name !== 'string') {
                return res.status(400).json({
                    matched: false,
                    error: 'name must be a string when supplied.'
                });
            }
            name = req.body.name.trim();
            if (name.length > 100) {
                return res.status(400).json({
                    matched: false,
                    error: 'name must not exceed 100 characters.'
                });
            }
        }

        // Validate and sanitize demoReference (max 30 characters)
        let demoReference = '';
        if (req.body.demoReference !== undefined && req.body.demoReference !== null) {
            if (typeof req.body.demoReference !== 'string') {
                return res.status(400).json({
                    matched: false,
                    error: 'demoReference must be a string when supplied.'
                });
            }
            demoReference = req.body.demoReference.trim();
            if (demoReference.length > 30) {
                return res.status(400).json({
                    matched: false,
                    error: 'demoReference must not exceed 30 characters.'
                });
            }
        }

        // Require at least a non-empty name or demoReference
        if (!name && !demoReference) {
            return res.status(400).json({
                matched: false,
                error: 'Either a non-empty name or demoReference is required for demo lookup.'
            });
        }

        // Build query: always enforce isDemo: true
        let query;
        if (demoReference && name) {
            // Fix 1: When both are supplied, require BOTH to match the SAME record
            query = {
                isDemo: true,
                documentType: documentType,
                demoReference: demoReference.toUpperCase(),
                name: new RegExp('^' + escapeRegex(name) + '$', 'i')
            };
        } else if (demoReference) {
            // Only demoReference supplied
            query = {
                isDemo: true,
                documentType: documentType,
                demoReference: demoReference.toUpperCase()
            };
        } else {
            // Only name supplied (case-insensitive exact name)
            query = {
                isDemo: true,
                documentType: documentType,
                name: new RegExp('^' + escapeRegex(name) + '$', 'i')
            };
        }

        // Execute read-only query with minimal projection
        const record = await DemoIdentity.findOne(query)
            .select('demoReference documentType sampleNotice state constituency')
            .lean();

        if (!record) {
            return res.status(200).json({
                matched: false,
                message: 'No matching sample record found in the demo database.'
            });
        }

        // Return only safe, non-sensitive demo confirmation fields
        return res.status(200).json({
            matched: true,
            demoReference: record.demoReference,
            documentType: record.documentType,
            sampleNotice: record.sampleNotice || 'SAMPLE — NOT VALID FOR OFFICIAL USE',
            state: record.state || null,
            constituency: record.constituency || null
        });

    } catch (err) {
        // Safe logging: log error message only, never log user input or payload
        console.error('DemoIdentity lookup error:', err.message);
        return res.status(500).json({
            matched: false,
            error: 'Internal server error during demo lookup.'
        });
    }
});

module.exports = router;
