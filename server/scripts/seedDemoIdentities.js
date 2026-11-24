/**
 * Seed Script: Fictional Indian Identity & Voter Document Demo Records
 * 
 * Inserts exactly 140 fictional demo records across 7 categories (20 per category):
 * 1. Aadhaar Card (20)
 * 2. PAN Card (20)
 * 3. Passport (20)
 * 4. Driving License (20)
 * 5. Ration Card (20)
 * 6. Birth Certificate (20)
 * 7. Voter ID (EPIC) (20)
 * 
 * Safe to execute multiple times (uses upsert on unique demoReference).
 * Does NOT touch or modify User, Conversation, or Session collections.
 * All records have isDemo: true and sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'.
 */

const path = require('path');
const dns = require('dns');
const mongoose = require('mongoose');

// Configure reliable DNS resolution on Windows for Atlas SRV records
try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
    // Non-critical: continue with default resolver
}

// Load server environment variables
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const DemoIdentity = require('../models/DemoIdentity');

const fs = require('fs');

const EXISTING_RECORDS = [
    {
        demoReference: 'DEMO-VOTER-101',
        documentType: 'Voter ID (EPIC)',
        name: 'Aarav Sharma',
        dateOfBirth: '1994-04-12',
        gender: 'Male',
        address: 'Flat 302, Silver Oak Residency, Civil Lines, Jaipur, Rajasthan 302006',
        constituency: 'Jaipur City',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-101',
        documentType: 'Aadhaar Card',
        name: 'Aarav Sharma',
        dateOfBirth: '1994-04-12',
        gender: 'Male',
        address: 'Flat 302, Silver Oak Residency, Civil Lines, Jaipur, Rajasthan 302006',
        constituency: 'Jaipur City',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-102',
        documentType: 'Voter ID (EPIC)',
        name: 'Priya Patel',
        dateOfBirth: '1998-11-23',
        gender: 'Female',
        address: '15, Shanti Kunj Society, Near SP Ring Road, Ahmedabad, Gujarat 380015',
        constituency: 'Ahmedabad East',
        state: 'Gujarat',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-103',
        documentType: 'Aadhaar Card',
        name: 'Rohan Verma',
        dateOfBirth: '1991-01-30',
        gender: 'Male',
        address: 'Plot 88, Sector 14, Vikas Nagar, Lucknow, Uttar Pradesh 226022',
        constituency: 'Lucknow Central',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-104',
        documentType: 'PAN Card',
        name: 'Ananya Iyer',
        dateOfBirth: '2001-07-19',
        gender: 'Female',
        address: 'B-404, Green Meadows, Indira Nagar, Bengaluru, Karnataka 560038',
        constituency: 'Bengaluru South',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-105',
        documentType: 'Voter ID (EPIC)',
        name: 'Vikramaditya Prasad Joshi',
        dateOfBirth: '1987-09-05',
        gender: 'Male',
        address: 'House 7/2, Nilachal Colony, Maligaon, Guwahati, Assam 781011',
        constituency: 'Gauhati',
        state: 'Assam',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-106',
        documentType: 'Driving License',
        name: 'Sneha Banerjee',
        dateOfBirth: '1996-03-14',
        gender: 'Female',
        address: '24/A, Deshapriya Park West, Ballygunge, Kolkata, West Bengal 700029',
        constituency: 'Kolkata South',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-107',
        documentType: 'Passport',
        name: 'Mohammed Farhan Khan',
        dateOfBirth: '1993-12-08',
        gender: 'Male',
        address: 'D-18, Hill View Enclave, Banjara Hills, Hyderabad, Telangana 500034',
        constituency: 'Hyderabad Central',
        state: 'Telangana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-108',
        documentType: 'Voter ID (EPIC)',
        name: 'Kavita Meena',
        dateOfBirth: '2002-05-21',
        gender: 'Female',
        address: 'Village Post Rampura, Tehsil Bassi, Dausa Road, Jaipur, Rajasthan 303301',
        constituency: 'Dausa',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-109',
        documentType: 'Aadhaar Card',
        name: 'Arjun Nair',
        dateOfBirth: '1990-10-17',
        gender: 'Male',
        address: 'TC 14/220, Rose Garden Avenue, Kowdiar, Thiruvananthapuram, Kerala 695003',
        constituency: 'Thiruvananthapuram',
        state: 'Kerala',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-110',
        documentType: 'Voter ID (EPIC)',
        name: 'Sunita Reddy',
        dateOfBirth: '1985-06-25',
        gender: 'Female',
        address: 'Door 4-82, Gandhi Chowk, Governorpet, Vijayawada, Andhra Pradesh 520002',
        constituency: 'Vijayawada Central',
        state: 'Andhra Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];

const NEW_AADHAAR_RECORDS = [
    {
        demoReference: 'DEMO-AADHAAR-201',
        documentType: 'Aadhaar Card',
        name: 'Divya Deshmukh',
        dateOfBirth: '1995-08-14',
        gender: 'Female',
        address: '402, Shivam Heights, Kothrud, Pune, Maharashtra 411038',
        constituency: 'Pune Central',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-202',
        documentType: 'Aadhaar Card',
        name: 'Gurpreet Singh',
        dateOfBirth: '1988-02-27',
        gender: 'Male',
        address: 'House 112, Model Town, Phase 1, Jalandhar, Punjab 144003',
        constituency: 'Jalandhar Central',
        state: 'Punjab',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-203',
        documentType: 'Aadhaar Card',
        name: 'Meenakshi Sundaram',
        dateOfBirth: '1979-11-04',
        gender: 'Female',
        address: '12, Mada Street, Mylapore, Chennai, Tamil Nadu 600004',
        constituency: 'Mylapore',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-204',
        documentType: 'Aadhaar Card',
        name: 'Rajesh Kumar Mishra',
        dateOfBirth: '1983-06-19',
        gender: 'Male',
        address: 'H-56, Kankarbagh Main Road, Patna, Bihar 800020',
        constituency: 'Patna Sahib',
        state: 'Bihar',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-205',
        documentType: 'Aadhaar Card',
        name: 'Fatima Bi',
        dateOfBirth: '1992-09-11',
        gender: 'Female',
        address: '34, Mohalla Qazi, Old City, Bhopal, Madhya Pradesh 462001',
        constituency: 'Bhopal Central',
        state: 'Madhya Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-206',
        documentType: 'Aadhaar Card',
        name: 'Tenzin Dorjee',
        dateOfBirth: '1997-03-25',
        gender: 'Male',
        address: 'Tibetan Colony, Majnu Ka Tila, New Delhi, Delhi 110054',
        constituency: 'Chandni Chowk',
        state: 'Delhi',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-207',
        documentType: 'Aadhaar Card',
        name: 'Shweta Kulkarni',
        dateOfBirth: '2000-12-05',
        gender: 'Female',
        address: 'A-12, Samarth Krupa Nagar, Tilakwadi, Belagavi, Karnataka 590006',
        constituency: 'Belagavi Dakshin',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-208',
        documentType: 'Aadhaar Card',
        name: 'Amitava Sen',
        dateOfBirth: '1974-05-30',
        gender: 'Male',
        address: '67/2, Sarat Bose Road, Bhowanipore, Kolkata, West Bengal 700025',
        constituency: 'Kolkata Dakshin',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-209',
        documentType: 'Aadhaar Card',
        name: 'Kiran Rathod',
        dateOfBirth: '1999-07-22',
        gender: 'Other',
        address: 'Room 14, Laxmi Niwas Chawl, Dharavi, Mumbai, Maharashtra 400017',
        constituency: 'Dharavi',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-210',
        documentType: 'Aadhaar Card',
        name: 'Lalremruata Sailo',
        dateOfBirth: '1993-10-18',
        gender: 'Male',
        address: 'House 45, Khatla South, Aizawl, Mizoram 796001',
        constituency: 'Aizawl South',
        state: 'Mizoram',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-211',
        documentType: 'Aadhaar Card',
        name: 'Deepa Bhattacharya',
        dateOfBirth: '1986-04-09',
        gender: 'Female',
        address: '8B, Regent Estate, Jadavpur, Kolkata, West Bengal 700092',
        constituency: 'Jadavpur',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-212',
        documentType: 'Aadhaar Card',
        name: 'Suresh Chandra Mohapatra',
        dateOfBirth: '1968-01-15',
        gender: 'Male',
        address: 'N-4/210, IRC Village, Nayapalli, Bhubaneswar, Odisha 751015',
        constituency: 'Bhubaneswar Central',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-213',
        documentType: 'Aadhaar Card',
        name: 'Manpreet Kaur',
        dateOfBirth: '1994-06-30',
        gender: 'Female',
        address: 'VPO Jandiala Guru, GT Road, Amritsar, Punjab 143115',
        constituency: 'Jandiala',
        state: 'Punjab',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-214',
        documentType: 'Aadhaar Card',
        name: 'Arvind Swamy',
        dateOfBirth: '1982-08-20',
        gender: 'Male',
        address: '33/1, Race Course Road, Coimbatore, Tamil Nadu 641018',
        constituency: 'Coimbatore South',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-215',
        documentType: 'Aadhaar Card',
        name: 'Rashmi Ranjan Panda',
        dateOfBirth: '1991-03-12',
        gender: 'Male',
        address: 'Plot 450, Saheed Nagar, Bhubaneswar, Odisha 751007',
        constituency: 'Bhubaneswar North',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-216',
        documentType: 'Aadhaar Card',
        name: 'Pooja Hegde',
        dateOfBirth: '1997-10-02',
        gender: 'Female',
        address: 'Flat 101, Kadri Hills View, Kadri, Mangaluru, Karnataka 575004',
        constituency: 'Mangaluru City South',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-217',
        documentType: 'Aadhaar Card',
        name: 'Harish Chandra Rawat',
        dateOfBirth: '1976-12-28',
        gender: 'Male',
        address: 'House 89, Subhash Nagar, Dehradun, Uttarakhand 248002',
        constituency: 'Dehradun Cantt',
        state: 'Uttarakhand',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-AADHAAR-218',
        documentType: 'Aadhaar Card',
        name: 'Nafisa Begum',
        dateOfBirth: '1989-05-16',
        gender: 'Female',
        address: 'H.No 18-2-45, Falaknuma, Hyderabad, Telangana 500053',
        constituency: 'Chandrayangutta',
        state: 'Telangana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];

const NEW_PAN_RECORDS = [
    {
        demoReference: 'DEMO-PAN-301',
        documentType: 'PAN Card',
        name: 'Siddharth Singhania',
        dateOfBirth: '1989-03-17',
        gender: 'Male',
        address: 'Penthouse 12A, Tower 3, Cyber City, Gurugram, Haryana 122002',
        constituency: 'Badshahpur',
        state: 'Haryana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-302',
        documentType: 'PAN Card',
        name: 'Tanvi Chordia',
        dateOfBirth: '1994-07-25',
        gender: 'Female',
        address: 'Flat 503, Shivalik Avenue, Bodakdev, Ahmedabad, Gujarat 380054',
        constituency: 'Ghatlodia',
        state: 'Gujarat',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-303',
        documentType: 'PAN Card',
        name: 'Nitin Gadgil',
        dateOfBirth: '1978-11-12',
        gender: 'Male',
        address: '72, Deccan Gymkhana, Prabhat Road, Pune, Maharashtra 411004',
        constituency: 'Kothrud',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-304',
        documentType: 'PAN Card',
        name: 'Ayesha Merchant',
        dateOfBirth: '1992-04-03',
        gender: 'Female',
        address: 'Sea Face Villa 5, Worli Sea Face, Mumbai, Maharashtra 400018',
        constituency: 'Worli',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-305',
        documentType: 'PAN Card',
        name: 'Gautam Roy Chowdhury',
        dateOfBirth: '1984-09-28',
        gender: 'Male',
        address: 'Flat 4C, Alipore Park Road, Kolkata, West Bengal 700027',
        constituency: 'Kolkata Port',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-306',
        documentType: 'PAN Card',
        name: 'Pallavi Deshpande',
        dateOfBirth: '1996-01-19',
        gender: 'Female',
        address: 'Plot 23, Ramdaspeth, Nagpur, Maharashtra 440010',
        constituency: 'Nagpur South West',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-307',
        documentType: 'PAN Card',
        name: 'Varun Tej Kamineni',
        dateOfBirth: '1990-12-14',
        gender: 'Male',
        address: 'Road No 36, Jubilee Hills, Hyderabad, Telangana 500033',
        constituency: 'Khairatabad',
        state: 'Telangana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-308',
        documentType: 'PAN Card',
        name: 'Shreya Ghoshal Saxena',
        dateOfBirth: '1987-05-08',
        gender: 'Female',
        address: 'B-22, Sector 50, Noida, Gautam Buddha Nagar, Uttar Pradesh 201301',
        constituency: 'Noida',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-309',
        documentType: 'PAN Card',
        name: 'Alok Bhardwaj',
        dateOfBirth: '1981-10-31',
        gender: 'Male',
        address: 'House 142, Sector 15-A, Chandigarh 160015',
        constituency: 'Chandigarh',
        state: 'Chandigarh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-310',
        documentType: 'PAN Card',
        name: 'Ritu Maheshwari',
        dateOfBirth: '1993-08-07',
        gender: 'Female',
        address: '45, Civil Lines, Near Raj Bhavan, Jaipur, Rajasthan 302006',
        constituency: 'Civil Lines',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-311',
        documentType: 'PAN Card',
        name: 'Bobby Deori',
        dateOfBirth: '1995-02-18',
        gender: 'Other',
        address: 'House 22, Christian Basti, GS Road, Guwahati, Assam 781005',
        constituency: 'Dispur',
        state: 'Assam',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-312',
        documentType: 'PAN Card',
        name: 'Hemant Solanki',
        dateOfBirth: '1986-06-22',
        gender: 'Male',
        address: 'B-102, Royal Palace, Race Course Ring Road, Rajkot, Gujarat 360001',
        constituency: 'Rajkot West',
        state: 'Gujarat',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-313',
        documentType: 'PAN Card',
        name: 'Malavika Krishnan',
        dateOfBirth: '1998-11-09',
        gender: 'Female',
        address: 'Flat 3A, Skyline Imperial, Panampilly Nagar, Kochi, Kerala 682036',
        constituency: 'Ernakulam',
        state: 'Kerala',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-314',
        documentType: 'PAN Card',
        name: 'Deepak Agrawal',
        dateOfBirth: '1975-04-14',
        gender: 'Male',
        address: 'Shri Ram Kunj, Malviya Nagar, Indore, Madhya Pradesh 452008',
        constituency: 'Indore-3',
        state: 'Madhya Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-315',
        documentType: 'PAN Card',
        name: 'Shalini Chauhan',
        dateOfBirth: '1991-09-23',
        gender: 'Female',
        address: 'House 78, Circular Road, Ranchi, Jharkhand 834001',
        constituency: 'Ranchi',
        state: 'Jharkhand',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-316',
        documentType: 'PAN Card',
        name: 'Pradeep Somvanshi',
        dateOfBirth: '1983-01-05',
        gender: 'Male',
        address: 'D-14, Shastri Nagar, Meerut, Uttar Pradesh 250004',
        constituency: 'Meerut South',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-317',
        documentType: 'PAN Card',
        name: 'Bhavna Chhabra',
        dateOfBirth: '1999-03-29',
        gender: 'Female',
        address: 'Pocket C-2, Flat 104, Janakpuri, New Delhi, Delhi 110058',
        constituency: 'Janakpuri',
        state: 'Delhi',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-318',
        documentType: 'PAN Card',
        name: 'Anand Mahindra Rao',
        dateOfBirth: '1972-07-16',
        gender: 'Male',
        address: 'Villa 14, Palm Grove, ECR, Thiruvanmiyur, Chennai, Tamil Nadu 600041',
        constituency: 'Velachery',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PAN-319',
        documentType: 'PAN Card',
        name: 'Jyoti Kumari',
        dateOfBirth: '2001-10-20',
        gender: 'Female',
        address: 'Ward 12, Behind Circuit House, Muzaffarpur, Bihar 842001',
        constituency: 'Muzaffarpur',
        state: 'Bihar',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];

const NEW_PASSPORT_RECORDS = [
    {
        demoReference: 'DEMO-PASSPORT-401',
        documentType: 'Passport',
        name: 'Tarun Mansukhani',
        dateOfBirth: '1986-08-11',
        gender: 'Male',
        address: '301, Marina Bay Vista, Bandra West, Mumbai, Maharashtra 400050',
        constituency: 'Vandre West',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-402',
        documentType: 'Passport',
        name: 'Natasha Dsouza',
        dateOfBirth: '1993-05-24',
        gender: 'Female',
        address: 'House 204, Baga-Calangute Road, Calangute, Bardez, North Goa, Goa 403516',
        constituency: 'Calangute',
        state: 'Goa',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-403',
        documentType: 'Passport',
        name: 'Zorawar Singh Ahluwalia',
        dateOfBirth: '1989-12-03',
        gender: 'Male',
        address: 'House 55, Sector 9, Chandigarh 160009',
        constituency: 'Chandigarh',
        state: 'Chandigarh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-404',
        documentType: 'Passport',
        name: 'Lavanya Ramanathan',
        dateOfBirth: '1995-10-15',
        gender: 'Female',
        address: 'Flat 6B, Ceebros Heritage, Adyar, Chennai, Tamil Nadu 600020',
        constituency: 'Mylapore',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-405',
        documentType: 'Passport',
        name: 'Neil Barua',
        dateOfBirth: '1991-07-04',
        gender: 'Male',
        address: 'Flat 202, Brahmaputra Enclave, Uzanbazar, Guwahati, Assam 781001',
        constituency: 'Gauhati East',
        state: 'Assam',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-406',
        documentType: 'Passport',
        name: 'Simran Walia',
        dateOfBirth: '1997-01-27',
        gender: 'Female',
        address: 'Flat 804, The Grand Arch, Golf Course Ext Road, Sector 58, Gurugram, Haryana 122102',
        constituency: 'Badshahpur',
        state: 'Haryana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-407',
        documentType: 'Passport',
        name: 'Feroze Contractor',
        dateOfBirth: '1984-03-19',
        gender: 'Male',
        address: 'Rustom Baug, Sant Savta Marg, Byculla, Mumbai, Maharashtra 400027',
        constituency: 'Byculla',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-408',
        documentType: 'Passport',
        name: 'Ishita Sengupta',
        dateOfBirth: '1998-09-08',
        gender: 'Female',
        address: 'Flat 5F, South City Towers, Prince Anwar Shah Road, Kolkata, West Bengal 700068',
        constituency: 'Tollygunge',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-409',
        documentType: 'Passport',
        name: 'Kevin Joseph Fernandes',
        dateOfBirth: '1990-11-21',
        gender: 'Male',
        address: 'House 88, Fontainhas, Mala, Panaji, North Goa, Goa 403001',
        constituency: 'Panaji',
        state: 'Goa',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-410',
        documentType: 'Passport',
        name: 'Parvathi Menon',
        dateOfBirth: '1987-04-16',
        gender: 'Female',
        address: 'Krishna Kripa, East Fort Gate, Tripunithura, Kochi, Kerala 682301',
        constituency: 'Thrikkakara',
        state: 'Kerala',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-411',
        documentType: 'Passport',
        name: 'Sameer Hashmi',
        dateOfBirth: '1982-06-29',
        gender: 'Male',
        address: 'Flat 1201, Lodha Bellissimo, NM Joshi Marg, Mahalaxmi, Mumbai, Maharashtra 400011',
        constituency: 'Shivadi',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-412',
        documentType: 'Passport',
        name: 'Anusuya Mukherjee',
        dateOfBirth: '1994-02-14',
        gender: 'Female',
        address: '44, Lake Avenue, Southern Avenue, Kolkata, West Bengal 700026',
        constituency: 'Rashbehari',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-413',
        documentType: 'Passport',
        name: 'Robin Minz',
        dateOfBirth: '1999-08-30',
        gender: 'Other',
        address: 'Mission Hata, Near St. Xavier College, Ranchi, Jharkhand 834001',
        constituency: 'Hatia',
        state: 'Jharkhand',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-414',
        documentType: 'Passport',
        name: 'Aditya Pratap Singh Rathore',
        dateOfBirth: '1979-10-09',
        gender: 'Male',
        address: 'Heritage Haveli, Chandpole, Jodhpur, Rajasthan 342001',
        constituency: 'Jodhpur',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-415',
        documentType: 'Passport',
        name: 'Zainab Batool',
        dateOfBirth: '1996-12-18',
        gender: 'Female',
        address: 'House 14, Nishat Colony, Near Dal Lake, Srinagar, Jammu and Kashmir 190019',
        constituency: 'Zadibal',
        state: 'Jammu and Kashmir',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-416',
        documentType: 'Passport',
        name: 'Harpreet Chawla',
        dateOfBirth: '1985-05-02',
        gender: 'Male',
        address: 'House 312, Bhai Randhir Singh Nagar, Ludhiana, Punjab 141012',
        constituency: 'Ludhiana West',
        state: 'Punjab',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-417',
        documentType: 'Passport',
        name: 'Monalisa Das',
        dateOfBirth: '1992-07-27',
        gender: 'Female',
        address: 'Plot 78, Forest Park, Unit 1, Bhubaneswar, Odisha 751009',
        constituency: 'Ekamra-Bhubaneswar',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-418',
        documentType: 'Passport',
        name: 'Devendra Mohan Tripathy',
        dateOfBirth: '1981-01-23',
        gender: 'Male',
        address: 'Flat 401, Ganga Heights, Sigra, Varanasi, Uttar Pradesh 221010',
        constituency: 'Varanasi Cantt',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-PASSPORT-419',
        documentType: 'Passport',
        name: 'Shweta Swaminathan',
        dateOfBirth: '2000-04-06',
        gender: 'Female',
        address: 'Tower 4, Apt 702, Prestige Shantiniketan, Whitefield, Bengaluru, Karnataka 560048',
        constituency: 'Mahadevapura',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];

const NEW_DL_RECORDS = [
    {
        demoReference: 'DEMO-DL-501',
        documentType: 'Driving License',
        name: 'Kunal Kamat',
        dateOfBirth: '1992-06-15',
        gender: 'Male',
        address: 'Flat 102, Omkar Sadan, Naupada, Thane West, Maharashtra 400602',
        constituency: 'Thane',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-502',
        documentType: 'Driving License',
        name: 'Ritu Rajyaguru',
        dateOfBirth: '1995-10-28',
        gender: 'Female',
        address: '14, Alkapuri Society, RC Dutt Road, Vadodara, Gujarat 390007',
        constituency: 'Akota',
        state: 'Gujarat',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-503',
        documentType: 'Driving License',
        name: 'Jaswant Singh Sandhu',
        dateOfBirth: '1987-03-09',
        gender: 'Male',
        address: 'House 67, Phase 3B2, SAS Nagar, Mohali, Punjab 160059',
        constituency: 'Mohali',
        state: 'Punjab',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-504',
        documentType: 'Driving License',
        name: 'Shilpa Rao',
        dateOfBirth: '1990-08-21',
        gender: 'Female',
        address: 'Door 28-10-15, Suryabagh, Visakhapatnam, Andhra Pradesh 530020',
        constituency: 'Visakhapatnam South',
        state: 'Andhra Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-505',
        documentType: 'Driving License',
        name: 'Manjunath Gowda',
        dateOfBirth: '1984-12-14',
        gender: 'Male',
        address: 'No 45, 8th Main, Malleshwaram, Bengaluru, Karnataka 560003',
        constituency: 'Malleshwaram',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-506',
        documentType: 'Driving License',
        name: 'Priyanka Choudhury',
        dateOfBirth: '1997-04-02',
        gender: 'Female',
        address: 'Quarter 34, Oil Colony, Narangi, Guwahati, Assam 781026',
        constituency: 'Gauhati East',
        state: 'Assam',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-507',
        documentType: 'Driving License',
        name: 'Akhilesh Yadavendra',
        dateOfBirth: '1989-01-18',
        gender: 'Male',
        address: 'House 22, Gomti Nagar Extension, Sector 4, Lucknow, Uttar Pradesh 226010',
        constituency: 'Lucknow East',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-508',
        documentType: 'Driving License',
        name: 'Archana Mohanty',
        dateOfBirth: '1993-09-11',
        gender: 'Female',
        address: 'Plot 112, CDA Sector 9, Cuttack, Odisha 753014',
        constituency: 'Barabati-Cuttack',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-509',
        documentType: 'Driving License',
        name: 'Vijay Kumar Reddy',
        dateOfBirth: '1982-05-25',
        gender: 'Male',
        address: 'Plot 88, Sri Nagar Colony, Main Road, Hyderabad, Telangana 500073',
        constituency: 'Jubilee Hills',
        state: 'Telangana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-510',
        documentType: 'Driving License',
        name: 'Tanushree Paul',
        dateOfBirth: '1996-07-17',
        gender: 'Female',
        address: '55/1, College Road, Botanical Garden, Shibpur, Howrah, West Bengal 711103',
        constituency: 'Howrah Dakshin',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-511',
        documentType: 'Driving License',
        name: 'Balwinder Singh Dhillon',
        dateOfBirth: '1979-11-30',
        gender: 'Male',
        address: 'Farm House 4, GT Road, Near Toll Plaza, Karnal, Haryana 132001',
        constituency: 'Karnal',
        state: 'Haryana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-512',
        documentType: 'Driving License',
        name: 'Chitra Soundararajan',
        dateOfBirth: '1998-02-06',
        gender: 'Female',
        address: 'New No 45, 4th Cross, Gandhi Nagar, Vellore, Tamil Nadu 632006',
        constituency: 'Vellore',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-513',
        documentType: 'Driving License',
        name: 'Noor Mohammad Sheikh',
        dateOfBirth: '1986-08-22',
        gender: 'Male',
        address: 'Ward 7, Soura, Near SKIMS Hospital, Srinagar, Jammu and Kashmir 190011',
        constituency: 'Eidgah',
        state: 'Jammu and Kashmir',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-514',
        documentType: 'Driving License',
        name: 'Vandana Shinde',
        dateOfBirth: '1991-03-16',
        gender: 'Female',
        address: 'Flat 12, Guruprasad Apartment, Pandit Colony, Nashik, Maharashtra 422002',
        constituency: 'Nashik West',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-515',
        documentType: 'Driving License',
        name: 'Surya Prakash Tiwari',
        dateOfBirth: '1985-10-04',
        gender: 'Male',
        address: 'House 90, Civil Lines, Near Stadium, Gorakhpur, Uttar Pradesh 273001',
        constituency: 'Gorakhpur Urban',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-516',
        documentType: 'Driving License',
        name: 'Anjali Kerketta',
        dateOfBirth: '1999-06-12',
        gender: 'Other',
        address: 'Sector 2, Quarter C-14, Rourkela Steel Township, Sundargarh, Odisha 769006',
        constituency: 'Rourkela',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-517',
        documentType: 'Driving License',
        name: 'Chetan Bhagwandas Patel',
        dateOfBirth: '1988-12-01',
        gender: 'Male',
        address: '302, Green City, Adajan Road, Surat, Gujarat 395009',
        constituency: 'Surat West',
        state: 'Gujarat',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-518',
        documentType: 'Driving License',
        name: 'Keerthana Mohan',
        dateOfBirth: '1994-09-29',
        gender: 'Female',
        address: 'No 15, Vasanth Nagar, Near Town Hall, Mysuru, Karnataka 570010',
        constituency: 'Chamaraja',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-DL-519',
        documentType: 'Driving License',
        name: 'Sanjay Kumar Sah',
        dateOfBirth: '1983-04-19',
        gender: 'Male',
        address: 'Boring Road Crossing, Behind Alankar Jewellers, Patna, Bihar 800001',
        constituency: 'Bankipur',
        state: 'Bihar',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];

const NEW_RATION_RECORDS = [
    {
        demoReference: 'DEMO-RATION-601',
        documentType: 'Ration Card',
        name: 'Rameshwar Lal Meena',
        dateOfBirth: '1968-04-10',
        gender: 'Male',
        address: 'Village Chhapra, Post Jamwa Ramgarh, Jaipur, Rajasthan 303109',
        constituency: 'Jamwa Ramgarh',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-602',
        documentType: 'Ration Card',
        name: 'Kamla Devi Kushwaha',
        dateOfBirth: '1974-08-15',
        gender: 'Female',
        address: 'House 42, Basti Julahan, Idgah Road, Moradabad, Uttar Pradesh 244001',
        constituency: 'Moradabad Rural',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-603',
        documentType: 'Ration Card',
        name: 'Basappa Pujari',
        dateOfBirth: '1971-12-05',
        gender: 'Male',
        address: 'At Post Hallur, Taluk Bagalkot, Bagalkot, Karnataka 587122',
        constituency: 'Bagalkot',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-604',
        documentType: 'Ration Card',
        name: 'Saraswati Mandal',
        dateOfBirth: '1980-03-22',
        gender: 'Female',
        address: 'Village Balarampur, Post Garia, South 24 Parganas, West Bengal 700084',
        constituency: 'Sonarpur Dakshin',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-605',
        documentType: 'Ration Card',
        name: 'Mangilal Bheel',
        dateOfBirth: '1965-09-18',
        gender: 'Male',
        address: 'Faliya 4, Post Jhadol, Udaipur, Rajasthan 313702',
        constituency: 'Jhadol',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-606',
        documentType: 'Ration Card',
        name: 'Shanti Bai Ahirwar',
        dateOfBirth: '1977-01-30',
        gender: 'Female',
        address: 'Ward 3, Purani Basti, Ganj Basoda, Vidisha, Madhya Pradesh 464221',
        constituency: 'Basoda',
        state: 'Madhya Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-607',
        documentType: 'Ration Card',
        name: 'Muthusamy Pillai',
        dateOfBirth: '1963-06-11',
        gender: 'Male',
        address: '14, Pillayar Kovil Street, Thiruvaiyaru, Thanjavur, Tamil Nadu 613204',
        constituency: 'Thiruvaiyaru',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-608',
        documentType: 'Ration Card',
        name: 'Parvati Majhi',
        dateOfBirth: '1982-11-26',
        gender: 'Female',
        address: 'Village Kutingapadar, Block Muniguda, Rayagada, Odisha 765020',
        constituency: 'Bissam Cuttack',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-609',
        documentType: 'Ration Card',
        name: 'Balram Yadav',
        dateOfBirth: '1975-05-03',
        gender: 'Male',
        address: 'Tola Shivnagar, Gram Panchayat Rampur, Madhepura, Bihar 852113',
        constituency: 'Madhepura',
        state: 'Bihar',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-610',
        documentType: 'Ration Card',
        name: 'Laxmi Bai Kamble',
        dateOfBirth: '1979-07-14',
        gender: 'Female',
        address: 'Zopadpatti No 8, Indira Nagar, Ghorpadi, Pune, Maharashtra 411001',
        constituency: 'Pune Cantonment',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-611',
        documentType: 'Ration Card',
        name: 'Joginder Singh Saini',
        dateOfBirth: '1970-10-08',
        gender: 'Male',
        address: 'Pind Shahpur, Tehsil Nakodar, Jalandhar, Punjab 144040',
        constituency: 'Nakodar',
        state: 'Punjab',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-612',
        documentType: 'Ration Card',
        name: 'Nurjahan Khatun',
        dateOfBirth: '1985-02-19',
        gender: 'Female',
        address: 'Village Dhubulia, Post Beldanga, Murshidabad, West Bengal 742133',
        constituency: 'Beldanga',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-613',
        documentType: 'Ration Card',
        name: 'Chenga Reddy',
        dateOfBirth: '1969-08-24',
        gender: 'Male',
        address: 'Door 3-12, Main Bazaar, Chandragiri, Tirupati, Andhra Pradesh 517101',
        constituency: 'Chandragiri',
        state: 'Andhra Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-614',
        documentType: 'Ration Card',
        name: 'Bhanumati Soren',
        dateOfBirth: '1983-12-07',
        gender: 'Other',
        address: 'Village Dumka Road, Post Pakur, Pakur, Jharkhand 816107',
        constituency: 'Pakur',
        state: 'Jharkhand',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-615',
        documentType: 'Ration Card',
        name: 'Ramu Kaka Varma',
        dateOfBirth: '1966-03-15',
        gender: 'Male',
        address: 'Mohalla Dariba Kalan, Near Jama Masjid, North East Delhi, Delhi 110006',
        constituency: 'Matia Mahal',
        state: 'Delhi',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-616',
        documentType: 'Ration Card',
        name: 'Anusuya Bai Gaikwad',
        dateOfBirth: '1973-09-02',
        gender: 'Female',
        address: 'Gali 2, Ram Rahim Nagar, Old Hubli, Hubballi, Karnataka 580024',
        constituency: 'Hubli-Dharwad East',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-617',
        documentType: 'Ration Card',
        name: 'Biren Hazarika',
        dateOfBirth: '1978-04-27',
        gender: 'Male',
        address: 'Village Rupahi, Post Raha, Nagaon, Assam 782103',
        constituency: 'Raha',
        state: 'Assam',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-618',
        documentType: 'Ration Card',
        name: 'Geeta Devi Paswan',
        dateOfBirth: '1981-06-18',
        gender: 'Female',
        address: 'Ward 5, Mohalla Ambedkar Nagar, Sitamarhi, Bihar 843302',
        constituency: 'Sitamarhi',
        state: 'Bihar',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-619',
        documentType: 'Ration Card',
        name: 'Govindaram Prajapat',
        dateOfBirth: '1972-01-21',
        gender: 'Male',
        address: 'Prajapat Mohalla, Mandore, Jodhpur, Rajasthan 342304',
        constituency: 'Soorsagar',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-RATION-620',
        documentType: 'Ration Card',
        name: 'Thresiamma Joseph',
        dateOfBirth: '1976-11-13',
        gender: 'Female',
        address: 'House 42, Kanjirappally Post, Kottayam, Kerala 686507',
        constituency: 'Kanjirappally',
        state: 'Kerala',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];

const NEW_BIRTH_RECORDS = [
    {
        demoReference: 'DEMO-BIRTH-701',
        documentType: 'Birth Certificate',
        name: 'Vihaan Kashyap',
        dateOfBirth: '2018-05-14',
        gender: 'Male',
        address: 'Flat 204, Surya Kiran Apartments, Kaggadasapura, Bengaluru, Karnataka 560093',
        constituency: 'C.V. Raman Nagar',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-702',
        documentType: 'Birth Certificate',
        name: 'Anvi Mukhopadhyay',
        dateOfBirth: '2020-09-22',
        gender: 'Female',
        address: 'Block B, Flat 301, Srijan Midlands, Jessore Road, Madhyamgram, Kolkata, West Bengal 700129',
        constituency: 'Madhyamgram',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-703',
        documentType: 'Birth Certificate',
        name: 'Reyansh Agnihotri',
        dateOfBirth: '2016-12-08',
        gender: 'Male',
        address: 'House 34, Sector 71, Mohali, Punjab 160071',
        constituency: 'Mohali',
        state: 'Punjab',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-704',
        documentType: 'Birth Certificate',
        name: 'Saanvi Chandrasekar',
        dateOfBirth: '2019-03-17',
        gender: 'Female',
        address: 'Old No 14, New No 31, 2nd Main Road, Kasturibai Nagar, Adyar, Chennai, Tamil Nadu 600020',
        constituency: 'Velachery',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-705',
        documentType: 'Birth Certificate',
        name: 'Advait Kulkarni',
        dateOfBirth: '2017-07-29',
        gender: 'Male',
        address: 'A-203, Rohan Tarang, Wakad, Pimpri-Chinchwad, Pune, Maharashtra 411057',
        constituency: 'Chinchwad',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-706',
        documentType: 'Birth Certificate',
        name: 'Myra Kapoor',
        dateOfBirth: '2021-01-11',
        gender: 'Female',
        address: 'D-70, Defence Colony, New Delhi, Delhi 110024',
        constituency: 'Kasturba Nagar',
        state: 'Delhi',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-707',
        documentType: 'Birth Certificate',
        name: 'Atharv Tiwari',
        dateOfBirth: '2015-10-04',
        gender: 'Male',
        address: 'Plot 18, Nehru Nagar West, Bhilai, Durg, Chhattisgarh 490020',
        constituency: 'Bhilai Nagar',
        state: 'Chhattisgarh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-708',
        documentType: 'Birth Certificate',
        name: 'Kiara Nambiar',
        dateOfBirth: '2022-04-19',
        gender: 'Female',
        address: 'Pranavam, Cheruvannur, Feroke, Kozhikode, Kerala 673631',
        constituency: 'Beypore',
        state: 'Kerala',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-709',
        documentType: 'Birth Certificate',
        name: 'Ishaan Chhabra',
        dateOfBirth: '2014-06-25',
        gender: 'Male',
        address: 'B-45, Shastri Nagar, Ghaziabad, Uttar Pradesh 201002',
        constituency: 'Ghaziabad',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-710',
        documentType: 'Birth Certificate',
        name: 'Ananya Barman',
        dateOfBirth: '2019-11-30',
        gender: 'Female',
        address: 'Quarter 12, Refinery Colony, Noonmati, Guwahati, Assam 781020',
        constituency: 'Gauhati East',
        state: 'Assam',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-711',
        documentType: 'Birth Certificate',
        name: 'Samarjeet Singh Bundela',
        dateOfBirth: '2016-02-14',
        gender: 'Male',
        address: 'Gwalior Fort View Colony, Morar, Gwalior, Madhya Pradesh 474006',
        constituency: 'Gwalior Rural',
        state: 'Madhya Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-712',
        documentType: 'Birth Certificate',
        name: 'Diya Gounder',
        dateOfBirth: '2020-08-03',
        gender: 'Female',
        address: '18, Bharathi Street, Gobichettipalayam, Erode, Tamil Nadu 638452',
        constituency: 'Gobichettipalayam',
        state: 'Tamil Nadu',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-713',
        documentType: 'Birth Certificate',
        name: 'Kabir Reddy',
        dateOfBirth: '2018-01-20',
        gender: 'Male',
        address: 'Plot 402, Kakatiya Hills, Madhapur, Hyderabad, Telangana 500081',
        constituency: 'Serilingampally',
        state: 'Telangana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-714',
        documentType: 'Birth Certificate',
        name: 'Zoya Akhtar Mirza',
        dateOfBirth: '2021-06-16',
        gender: 'Female',
        address: 'House 28, Doctor Colony, Bariatu, Ranchi, Jharkhand 834009',
        constituency: 'Kanke',
        state: 'Jharkhand',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-715',
        documentType: 'Birth Certificate',
        name: 'Pranav Jaiswal',
        dateOfBirth: '2015-09-09',
        gender: 'Male',
        address: 'Mohalla Golghar, Near Town Hall, Gorakhpur, Uttar Pradesh 273001',
        constituency: 'Gorakhpur Urban',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-716',
        documentType: 'Birth Certificate',
        name: 'Sanvi Swaroop',
        dateOfBirth: '2023-02-28',
        gender: 'Other',
        address: 'Flat 103, Pearl Enclave, Frazer Town, Bengaluru, Karnataka 560005',
        constituency: 'Sarvagnanagar',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-717',
        documentType: 'Birth Certificate',
        name: 'Vivaan Goswami',
        dateOfBirth: '2017-11-15',
        gender: 'Male',
        address: 'House 19, University Road, Navrangpura, Ahmedabad, Gujarat 380009',
        constituency: 'Ellisbridge',
        state: 'Gujarat',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-718',
        documentType: 'Birth Certificate',
        name: 'Avani Padhi',
        dateOfBirth: '2019-07-23',
        gender: 'Female',
        address: 'Plot 310, Kanan Vihar, Phase 2, Patia, Bhubaneswar, Odisha 751024',
        constituency: 'Bhubaneswar North',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-719',
        documentType: 'Birth Certificate',
        name: 'Aarush Bhatia',
        dateOfBirth: '2016-04-12',
        gender: 'Male',
        address: 'House 204, Model Town, Yamunanagar, Haryana 135001',
        constituency: 'Jagadhri',
        state: 'Haryana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-BIRTH-720',
        documentType: 'Birth Certificate',
        name: 'Riddhi Sen',
        dateOfBirth: '2022-10-05',
        gender: 'Female',
        address: '4B, Dover Terrace, Ballygunge, Kolkata, West Bengal 700019',
        constituency: 'Ballygunge',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];

const NEW_VOTER_RECORDS = [
    {
        demoReference: 'DEMO-VOTER-111',
        documentType: 'Voter ID (EPIC)',
        name: 'Deepak Rawat',
        dateOfBirth: '1988-03-21',
        gender: 'Male',
        address: 'House 102, Ballupur Road, Kishan Nagar, Dehradun, Uttarakhand 248001',
        constituency: 'Dehradun Cantt',
        state: 'Uttarakhand',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-112',
        documentType: 'Voter ID (EPIC)',
        name: 'Meera Chandran',
        dateOfBirth: '1993-07-16',
        gender: 'Female',
        address: 'Door 5-9-112, Chapel Road, Abids, Hyderabad, Telangana 500001',
        constituency: 'Goshamahal',
        state: 'Telangana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-113',
        documentType: 'Voter ID (EPIC)',
        name: 'Jagdish Prasad Chaurasia',
        dateOfBirth: '1976-11-09',
        gender: 'Male',
        address: 'H.No 45, Naya Gaon, Chowk, Lucknow, Uttar Pradesh 226003',
        constituency: 'Lucknow West',
        state: 'Uttar Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-114',
        documentType: 'Voter ID (EPIC)',
        name: 'Rupa Sengupta',
        dateOfBirth: '1982-01-25',
        gender: 'Female',
        address: 'Flat 2B, Madhuban Apartment, Salt Lake Sector 2, Kolkata, West Bengal 700091',
        constituency: 'Bidhannagar',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-115',
        documentType: 'Voter ID (EPIC)',
        name: 'Chetan Anand',
        dateOfBirth: '1995-09-30',
        gender: 'Male',
        address: 'B-14, Ashok Nagar, Kankarbagh, Patna, Bihar 800020',
        constituency: 'Kumhrar',
        state: 'Bihar',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-116',
        documentType: 'Voter ID (EPIC)',
        name: 'Shobha Patil',
        dateOfBirth: '1970-04-18',
        gender: 'Female',
        address: 'House 24, Tarabai Park, Kolhapur, Maharashtra 416003',
        constituency: 'Kolhapur South',
        state: 'Maharashtra',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-117',
        documentType: 'Voter ID (EPIC)',
        name: 'Harbhajan Singh Gill',
        dateOfBirth: '1965-08-12',
        gender: 'Male',
        address: 'VPO Majitha, Near Bus Stand, Amritsar, Punjab 143601',
        constituency: 'Majitha',
        state: 'Punjab',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-118',
        documentType: 'Voter ID (EPIC)',
        name: 'Deepika Madhavan',
        dateOfBirth: '1999-12-04',
        gender: 'Female',
        address: 'Flat 102, Sreevalsam Apts, Sasthamangalam, Thiruvananthapuram, Kerala 695010',
        constituency: 'Vattiyoorkavu',
        state: 'Kerala',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-119',
        documentType: 'Voter ID (EPIC)',
        name: 'Manoj Kumar Panda',
        dateOfBirth: '1981-06-27',
        gender: 'Male',
        address: 'Gauri Nagar, Old Town, Bhubaneswar, Odisha 751002',
        constituency: 'Ekamra-Bhubaneswar',
        state: 'Odisha',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-120',
        documentType: 'Voter ID (EPIC)',
        name: 'Ankit Garg',
        dateOfBirth: '1992-10-14',
        gender: 'Male',
        address: 'Plot 77, Urban Estate, Phase 2, Hisar, Haryana 125005',
        constituency: 'Hisar',
        state: 'Haryana',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-121',
        documentType: 'Voter ID (EPIC)',
        name: 'Shalini Saxena',
        dateOfBirth: '1987-02-08',
        gender: 'Female',
        address: 'House 112, Subhash Marg, C-Scheme, Jaipur, Rajasthan 302001',
        constituency: 'Kishanpole',
        state: 'Rajasthan',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-122',
        documentType: 'Voter ID (EPIC)',
        name: 'Ramesh Babu Goud',
        dateOfBirth: '1973-05-19',
        gender: 'Male',
        address: 'H.No 12-4-88, Korlagunta, Tirupati, Andhra Pradesh 517501',
        constituency: 'Tirupati',
        state: 'Andhra Pradesh',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-123',
        documentType: 'Voter ID (EPIC)',
        name: 'Farida Khanam',
        dateOfBirth: '1990-09-02',
        gender: 'Female',
        address: 'Quarter 78, Railway Colony, New Bongaigaon, Assam 783381',
        constituency: 'Bongaigaon',
        state: 'Assam',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-124',
        documentType: 'Voter ID (EPIC)',
        name: 'Ajay Vikramaditya',
        dateOfBirth: '1996-03-22',
        gender: 'Other',
        address: 'A-302, Lake View Residency, Ulsoor, Bengaluru, Karnataka 560008',
        constituency: 'Shantinagar',
        state: 'Karnataka',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    },
    {
        demoReference: 'DEMO-VOTER-125',
        documentType: 'Voter ID (EPIC)',
        name: 'Sarita Devi Sharma',
        dateOfBirth: '1969-12-30',
        gender: 'Female',
        address: 'House 34, Bada Bazaar, Darjeeling, West Bengal 734101',
        constituency: 'Darjeeling',
        state: 'West Bengal',
        isDemo: true,
        sampleNotice: 'SAMPLE — NOT VALID FOR OFFICIAL USE'
    }
];


const FICTIONAL_DEMO_RECORDS = [
    ...EXISTING_RECORDS,
    ...NEW_AADHAAR_RECORDS,
    ...NEW_PAN_RECORDS,
    ...NEW_PASSPORT_RECORDS,
    ...NEW_DL_RECORDS,
    ...NEW_RATION_RECORDS,
    ...NEW_BIRTH_RECORDS,
    ...NEW_VOTER_RECORDS
];

async function seedDemoIdentities() {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
        console.error('CRITICAL: MONGODB_URI not found in server environment (.env).');
        process.exit(1);
    }

    try {
        console.log('Connecting to MongoDB Atlas...');
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000
        });
        console.log('Connected to database:', mongoose.connection.name);

        console.log(`Preparing to upsert ${FICTIONAL_DEMO_RECORDS.length} demo records across 7 categories...`);

        // Safe upsert by demoReference to prevent duplicates on repeated runs
        const operations = FICTIONAL_DEMO_RECORDS.map(record => ({
            updateOne: {
                filter: { demoReference: record.demoReference },
                update: { $set: record },
                upsert: true
            }
        }));

        const result = await DemoIdentity.bulkWrite(operations);

        console.log('\n--- Seed Execution Summary ---');
        console.log('Collection:         demoidentities');
        console.log(`Matched (Existing): ${result.matchedCount || 0}`);
        console.log(`Upserted (New):     ${result.upsertedCount || 0}`);
        console.log(`Modified:           ${result.modifiedCount || 0}`);

        const totalInDb = await DemoIdentity.countDocuments({ isDemo: true });
        console.log(`Total Demo Records in DB: ${totalInDb}`);

        console.log('\n--- Breakdown by Category ---');
        const categoryCounts = await DemoIdentity.aggregate([
            { $match: { isDemo: true } },
            { $group: { _id: '$documentType', count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]);
        categoryCounts.forEach(c => {
            console.log(`- ${c._id.padEnd(20)}: ${c.count}`);
        });

        console.log('\nSeed completed successfully.');
    } catch (error) {
        console.error('Seed execution failed:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('Database connection closed.');
    }
}

// Only execute when run directly from CLI
if (require.main === module) {
    seedDemoIdentities();
}

module.exports = { FICTIONAL_DEMO_RECORDS, seedDemoIdentities };
