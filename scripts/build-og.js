// Renders scripts/og.html to og.png (1200x630) with headless Chrome. Run: node scripts/build-og.js
// Needs puppeteer-core and Chrome (same as tests/e2e); not part of the deployed site (scripts/ is in .vercelignore).
const path=require('path');const root=path.resolve(__dirname,'..');
const puppeteer=require(path.join(root,'tests/e2e/node_modules/puppeteer-core'));
(async()=>{const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox'],defaultViewport:{width:1200,height:630}});
 const p=await b.newPage();await p.goto('file://'+path.join(__dirname,'og.html'));await p.screenshot({path:path.join(root,'og.png')});await b.close();console.log('wrote og.png')})();
