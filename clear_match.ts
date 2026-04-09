import { initializeApp } from 'firebase/app';
import { getFirestore, doc, deleteDoc } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function clear() {
  await deleteDoc(doc(db, 'matches', 'match-live'));
  console.log('Deleted match-live');
  process.exit(0);
}
clear();
