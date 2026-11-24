const path = require('path');
const dns = require('dns');
try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch {}
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const { retrieveDemoRecords } = require('./services/demoRetrieval');
const { handleConversation } = require('./services/conversationEngine');

async function runTests() {
  console.log('=== TESTING CHATBOT MONGO DB SAMPLE RECORD RETRIEVAL ===\n');

  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000
  });
  console.log('Connected to DB:', mongoose.connection.name);

  let allPassed = true;

  // ── TEST 1: retrieveDemoRecords Unit Tests ─────────────────────────────
  console.log('\n--- 1. Direct Demo Retrieval Tests ---');
  
  // 1.1 "Find DEMO-AADHAAR-101"
  const r1 = await retrieveDemoRecords("Find DEMO-AADHAAR-101");
  const p1 = r1 && r1.type === 'reference' && r1.records.length === 1 && r1.records[0].demoReference === 'DEMO-AADHAAR-101' && r1.records[0].name === 'Aarav Sharma';
  if (!p1) allPassed = false;
  console.log(`Test 1.1 "Find DEMO-AADHAAR-101": ${p1 ? 'PASS' : 'FAIL'} -> Ref: ${r1?.records[0]?.demoReference}, Name: ${r1?.records[0]?.name}`);

  // 1.2 "Find DEMO-VOTER-101"
  const r2 = await retrieveDemoRecords("Find DEMO-VOTER-101");
  const p2 = r2 && r2.type === 'reference' && r2.records.length === 1 && r2.records[0].demoReference === 'DEMO-VOTER-101' && r2.records[0].name === 'Aarav Sharma';
  if (!p2) allPassed = false;
  console.log(`Test 1.2 "Find DEMO-VOTER-101": ${p2 ? 'PASS' : 'FAIL'} -> Ref: ${r2?.records[0]?.demoReference}, Name: ${r2?.records[0]?.name}`);

  // 1.3 "Look up Aarav Sharma"
  const r3 = await retrieveDemoRecords("Look up Aarav Sharma");
  const p3 = r3 && r3.type === 'name' && r3.records.length >= 2;
  if (!p3) allPassed = false;
  console.log(`Test 1.3 "Look up Aarav Sharma": ${p3 ? 'PASS' : 'FAIL'} -> Found ${r3?.records.length} records (${r3?.records.map(r => r.demoReference + ':' + r.documentType).join(', ')})`);

  // 1.4 "Look up a nonexistent person"
  const r4 = await retrieveDemoRecords("Look up a nonexistent person");
  const p4 = r4 && r4.type === 'name' && r4.records.length === 0;
  if (!p4) allPassed = false;
  console.log(`Test 1.4 "Look up a nonexistent person": ${p4 ? 'PASS' : 'FAIL'} -> Records length: ${r4?.records.length} (Expected 0)`);

  // 1.5 Normal question unrelated to sample records
  const r5 = await retrieveDemoRecords("How do I register to vote online using Form 6?");
  const p5 = r5 === null;
  if (!p5) allPassed = false;
  console.log(`Test 1.5 Unrelated voting question: ${p5 ? 'PASS' : 'FAIL'} -> Result is null: ${p5}`);

  // ── TEST 2: Full handleConversation Pipeline (LLM + Context) ─────────
  console.log('\n--- 2. Full Conversation Engine Pipeline Tests ---');

  // 2.1 "Look up Aarav Sharma"
  console.log('\nRunning: "Look up Aarav Sharma"...');
  const chat1 = await handleConversation(null, "Look up Aarav Sharma", [], false);
  const c1Text = chat1.content.toLowerCase();
  const c1Thought = chat1.thought || '';
  const pChat1 = (c1Text.includes('aarav sharma') || c1Thought.includes('Aarav Sharma')) && 
                 (c1Text.includes('sample') || c1Text.includes('fictional') || c1Text.includes('demo') || c1Text.includes('isdemo'));
  if (!pChat1) allPassed = false;
  console.log(`Response 2.1 Preview:\n${chat1.content.substring(0, 300)}...`);
  console.log(`Test 2.1 Status: ${pChat1 ? 'PASS' : 'FAIL'} (Contains Aarav Sharma & Sample/Demo Notice)`);

  // 2.2 "Find DEMO-AADHAAR-101"
  console.log('\nRunning: "Find DEMO-AADHAAR-101"...');
  const chat2 = await handleConversation(null, "Find DEMO-AADHAAR-101", [], false);
  const c2Text = chat2.content.toLowerCase();
  const pChat2 = c2Text.includes('demo-aadhaar-101') || c2Text.includes('aadhaar');
  if (!pChat2) allPassed = false;
  console.log(`Response 2.2 Preview:\n${chat2.content.substring(0, 300)}...`);
  console.log(`Test 2.2 Status: ${pChat2 ? 'PASS' : 'FAIL'} (Identified DEMO-AADHAAR-101)`);

  // 2.3 "Find DEMO-VOTER-101"
  console.log('\nRunning: "Find DEMO-VOTER-101"...');
  const chat3 = await handleConversation(null, "Find DEMO-VOTER-101", [], false);
  const c3Text = chat3.content.toLowerCase();
  const pChat3 = c3Text.includes('demo-voter-101') || c3Text.includes('voter');
  if (!pChat3) allPassed = false;
  console.log(`Response 2.3 Preview:\n${chat3.content.substring(0, 300)}...`);
  console.log(`Test 2.3 Status: ${pChat3 ? 'PASS' : 'FAIL'} (Identified DEMO-VOTER-101)`);

  // 2.4 "Look up a nonexistent person"
  console.log('\nRunning: "Look up a nonexistent person"...');
  const chat4 = await handleConversation(null, "Look up a nonexistent person", [], false);
  const c4Text = chat4.content.toLowerCase();
  const pChat4 = c4Text.includes('no matching') || c4Text.includes('not found') || c4Text.includes('could not find') || c4Text.includes('no record') || chat4.thought.includes('No matching sample record');
  if (!pChat4) allPassed = false;
  console.log(`Response 2.4 Preview:\n${chat4.content.substring(0, 300)}...`);
  console.log(`Test 2.4 Status: ${pChat4 ? 'PASS' : 'FAIL'} (Properly states no record found)`);

  // 2.5 Normal question unrelated to sample records
  console.log('\nRunning: "What documents do I need for Form 6?"...');
  const chat5 = await handleConversation(null, "What documents do I need for Form 6?", [], false);
  const c5Text = chat5.content.toLowerCase();
  const pChat5 = c5Text.includes('form 6') || c5Text.includes('document') || c5Text.includes('age') || c5Text.includes('address');
  if (!pChat5) allPassed = false;
  console.log(`Response 2.5 Preview:\n${chat5.content.substring(0, 300)}...`);
  console.log(`Test 2.5 Status: ${pChat5 ? 'PASS' : 'FAIL'} (Provides standard Form 6 guidance)`);

  await mongoose.disconnect();
  console.log('\n======================================================');
  if (allPassed) {
    console.log('ALL CHATBOT RETRIEVAL & CONVERSATION TESTS PASSED!');
  } else {
    console.error('SOME TESTS FAILED!');
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
