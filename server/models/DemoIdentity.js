const mongoose = require('mongoose');

/**
 * DemoIdentity Schema
 * Dedicated separate collection for fictional demo voter & identity records.
 * Used strictly for document verification demos, test cases, and simulation.
 * All records in this collection are fictional samples (isDemo: true).
 */
const demoIdentitySchema = new mongoose.Schema({
    demoReference: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        index: true
    },
    documentType: {
        type: String,
        required: true,
        enum: [
            'Voter ID (EPIC)',
            'Aadhaar Card',
            'PAN Card',
            'Passport',
            'Driving License',
            'Ration Card',
            'Bank Passbook',
            'Birth Certificate'
        ]
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    dateOfBirth: {
        type: String,
        required: true,
        trim: true
    },
    gender: {
        type: String,
        required: true,
        enum: ['Male', 'Female', 'Other']
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    constituency: {
        type: String,
        trim: true
    },
    state: {
        type: String,
        trim: true
    },
    isDemo: {
        type: Boolean,
        default: true,
        required: true
    },
    sampleNotice: {
        type: String,
        default: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('DemoIdentity', demoIdentitySchema);

