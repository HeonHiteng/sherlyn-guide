const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const data = JSON.parse(read('directory.js').split('window.sherlynDirectory = ')[1].trim().slice(0,-1));
const urls = new Set();
for(const {items} of data.categories){
  for(const [name,href,cost,description] of items){
    const destination = new URL(href);
    assert.equal(destination.protocol,'https:');
    assert(!destination.username && !destination.password && !urls.has(destination.href));
    assert(name && cost && description);
    urls.add(destination.href);
  }
}
assert(urls.size);
const home=read('index.html');
for(const filename of fs.readdirSync(path.join(__dirname,'..','guides')).filter(n=>n.endsWith('.html'))){
  const cover='images/editorial/'+filename.replace('.html','.webp');
  assert(home.includes('href="guides/'+filename+'"') && home.includes('src="'+cover+'"'));
  const page=read('guides/'+filename);
  assert(page.includes('src="../'+cover+'"'));
  const image = fs.readFileSync(path.join(__dirname,'..',cover));
  assert.equal(image.toString('ascii',8,12),'WEBP');
  assert(page.includes("script-src 'self'") && !/<script>/i.test(page));
}
console.log('Verified secure link format, unique resources and consistent guide covers.');
