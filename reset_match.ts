import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { MOCK_MATCH } from './src/mockData.ts';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf-8'));
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function run() {
  await setDoc(doc(db, 'matches', MOCK_MATCH.id), MOCK_MATCH);
  console.log('Match reset successfully.');
  process.exit(0);
}
run();
