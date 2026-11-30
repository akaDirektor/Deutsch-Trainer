const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
function inventory(){const c=vm.createContext({window:{}}),html=fs.readFileSync('index.html','utf8');for(const [,file] of html.matchAll(/src="(words[^"?]+)(?:\?[^\"]*)?"/g))vm.runInContext(fs.readFileSync(file,'utf8'),c);vm.runInContext(fs.readFileSync('examples.js','utf8'),c);return {words:c.window.WORDS,examples:c.window.WORD_EXAMPLES};}
test('every canonical word has an original or individually authored example before vocabulary updates can be published',()=>{
 const {words,examples}=inventory(),seen=new Set(),sentences=new Set(),missing=[];for(const w of words){const k=w.de.toLowerCase().trim();if(seen.has(k))continue;seen.add(k);if(w.example)continue;const choices=examples[k];if(!choices?.length){missing.push(w.de);continue;}for(const text of choices){assert.equal(typeof text,'string',w.de);assert(text.length>=20&&!/[<>]/.test(text),w.de);assert(!sentences.has(text),'Duplicate supplementary sentence: '+w.de);sentences.add(text);}}
 assert.deepEqual(missing,[],'Missing examples: '+missing.join(', '));
});
test('all previously authored supplementary examples remain unchanged and saved examples keep permanent priority',()=>{
 const {examples}=inventory(),before=JSON.parse(fs.readFileSync('tests/examples-before-20261130.json','utf8'));for(const [k,{hash,count}]of Object.entries(before)){assert(examples[k],k);assert.equal(crypto.createHash('sha256').update(JSON.stringify(examples[k].slice(0,count))).digest('hex'),hash,k);}
 const html=fs.readFileSync('index.html','utf8');assert(html.includes('if(w.example)return w.example;'));assert(html.includes("w.example?'Gespeichertes Beispiel'"));
});
test('the reported personal words have distinct professional examples without altering the vocabulary corpus',()=>{
 const {examples}=inventory();for(const k of ['etw. auswerten','die ladestation']){assert(examples[k].length>=2);assert.notEqual(examples[k][0],examples[k][1]);}assert(examples['etw. auswerten'][0].includes('Kundenservice'));assert(examples['etw. auswerten'][1].includes('Personalabteilung'));assert(examples['die ladestation'][0].includes('Betriebsgelände'));
});
