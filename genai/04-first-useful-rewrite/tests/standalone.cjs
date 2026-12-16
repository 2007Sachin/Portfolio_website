const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage();const net=[];
    page.on('request',r=>{if(r.url().startsWith('http'))net.push(r.url())});
    await page.goto(pathToFileURL(resolve('First_Useful_Rewrite_Demo.html')).href);
    await page.getByRole('button',{name:'Generate draft'}).click();
    await page.getByRole('button',{name:'Accept draft'}).click();
    await page.getByText('Draft accepted for this session.',{exact:false}).waitFor();
    await page.getByRole('button',{name:'Measurement preview'}).click();
    assert.match(await page.locator('#report').innerText(),/17 · 71%/);
    assert.deepEqual(net,[]);
    console.log('PASS standalone file: generate + accept + measurement preview, zero HTTP requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
