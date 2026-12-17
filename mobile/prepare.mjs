// Use the audited single-file download, without PWA or worker registration.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import unpack from '../standalone.cjs';
const html=unpack(readFileSync('../dist/StarAtlas.html','utf8'));
if(!html.includes('function createExplorer') || /<script[^>]+src=/.test(html))throw Error('Build dist/StarAtlas.html first');
mkdirSync('www',{recursive:true});
writeFileSync('www/index.html',html);
