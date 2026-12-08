const {chromium}=require('playwright'),assert=require('assert'),path=require('path'),fs=require('fs');
// 6.5: Wealth leaves the bottom menu by default but nothing is removed: Settings → Investments opens it or puts it back.
(async()=>{
 fs.mkdirSync('previews',{recursive:true});const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Asia/Kolkata'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto('file://'+path.resolve('app/src/main/assets/index.html'));
 await p.evaluate(()=>{update({accounts:[{id:'bank',bank:'HDFC',name:'Salary account',opening:10000000,date:'2020-01-01'}],defaultAccount:'bank',
  records:[{id:'i1',category:'SIP',note:'SIP',amount:20000,accountId:'bank',date:today(),paidBy:'me',createdAt:1,investment:{amc:'HDFC AMC',scheme:'Index',group:'Mutual funds'}}],
  holdings:[{id:'h1',category:'Investments',name:'Flexi cap',provider:'Zerodha',value:24500000,date:today()}]});render();show('home')});

 // Menu ends with Settings; Wealth is one tap away in Settings → Investments.
 assert.deepEqual((await p.locator('nav[data-modern] button').allInnerTexts()).map(t=>t.trim()),['Home','Activity','Add','Leave','Settings']);
 await p.locator('nav').getByRole('button',{name:'Settings',exact:true}).click();assert.equal(await p.evaluate(()=>page),'more');
 assert.equal(await p.locator('nav [aria-current=page]').count(),1);
 assert.deepEqual(await p.locator('#v10InvestSection .setting-title').allInnerTexts(),['Wealth & investments','Show Wealth in the menu']);
 assert.equal((await p.locator('#setting-wealth .setting-value').innerText()).trim(),'₹2,65,000');
 assert.equal((await p.locator('#setting-wealthmenu .setting-value').innerText()).trim(),'Off');
 await p.screenshot({path:'previews/v50-settings.png',fullPage:true});

 // Everything about investments is still there.
 await p.locator('#setting-wealth').click();assert.equal(await p.evaluate(()=>page),'invest');
 const wealth=await p.locator('#invest').innerText();assert(wealth.includes('Investments you hold'));assert(wealth.includes('Flexi cap'));assert(wealth.includes('Net worth'));

 // Turning Wealth back on puts it in the menu, and it stays after a restart; turning it off again works.
 await p.evaluate(()=>show('more'));await p.locator('#setting-wealthmenu').click();
 assert.deepEqual((await p.locator('nav[data-modern] button').allInnerTexts()).map(t=>t.trim()),['Home','Activity','Add','Leave','Wealth']);
 assert.equal((await p.locator('#setting-wealthmenu .setting-value').innerText()).trim(),'On');
 await p.reload();assert.equal((await p.locator('nav[data-modern] button').allInnerTexts()).at(-1).trim(),'Wealth');
 await p.locator('nav').getByRole('button',{name:'Wealth',exact:true}).click();assert.equal(await p.evaluate(()=>page),'invest');assert.equal(await p.locator('nav [aria-current=page]').count(),1);
 await p.evaluate(()=>v10SetWealthInMenu(false));assert.equal((await p.locator('nav[data-modern] button').allInnerTexts()).at(-1).trim(),'Settings');

 assert.deepEqual(errors,[]);await b.close();console.log('v50 ok');
})().catch(e=>{console.error(e);process.exit(1)});
