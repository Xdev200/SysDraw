// Reload the landing page with a test value for the support link.
const fs=require('fs'),path=require('path');
const SUPPORT_URL='https://support.test/offer';
async function loadSupport(page,url=SUPPORT_URL){
 await page.setCacheEnabled(false);
 await page.setRequestInterception(true);
 page.on('request',req=>{
  if(new URL(req.url()).pathname==='/js/config.js'){
   const body=fs.readFileSync(path.join(__dirname,'../../js/config.js'),'utf8')+'\nCONFIG.GURU_DAKSHINA_URL='+JSON.stringify(url)+';\n';
   req.respond({status:200,contentType:'application/javascript',body}).catch(()=>{});
  }else req.continue().catch(()=>{});
 });
 await page.reload();
 await page.waitForSelector('#landing.on');
}
module.exports={loadSupport,SUPPORT_URL};
