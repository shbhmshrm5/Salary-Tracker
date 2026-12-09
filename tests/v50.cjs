const {chromium}=require('playwright'),assert=require('assert'),path=require('path'),fs=require('fs');
// 6.6: Wealth is hidden everywhere (net worth is in the Networth app); the Bold look joins the other five.
(async()=>{
 fs.mkdirSync('previews',{recursive:true});const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Asia/Kolkata'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto('file://'+path.resolve('app/src/main/assets/index.html'));
 await p.evaluate(()=>{update({accounts:[{id:'bank',bank:'HDFC',name:'Salary account',opening:10000000,date:'2020-01-01'}],defaultAccount:'bank',
  records:[{id:'i1',category:'SIP',note:'SIP',amount:20000,accountId:'bank',date:today(),paidBy:'me',createdAt:1,investment:{amc:'HDFC AMC',scheme:'Index',group:'Mutual funds'}}],
  holdings:[{id:'h1',category:'Investments',name:'Flexi cap',provider:'Zerodha',value:24500000,date:today()}]});render();show('home')});

 // Menu ends with Settings, and Wealth is nowhere in the app: net worth lives in the Networth app (6.6).
 assert.deepEqual((await p.locator('nav[data-modern] button').allInnerTexts()).map(t=>t.trim()),['Home','Activity','Add','Leave','Settings']);
 await p.locator('nav').getByRole('button',{name:'Settings',exact:true}).click();assert.equal(await p.evaluate(()=>page),'more');
 assert.equal(await p.locator('nav [aria-current=page]').count(),1);
 assert.equal(await p.locator('#v10InvestSection').count(),0);
 assert(!(await p.locator('#more').innerText()).includes('Wealth'));
 await p.screenshot({path:'previews/v50-settings.png',fullPage:true});
 // An old "show Wealth" choice no longer brings it back; saved investments stay in the data.
 await p.evaluate(()=>{localStorage.setItem('salary-wealth-tab','show');localStorage.removeItem('salary-wealth-hidden-v11')});await p.reload();
 assert.equal((await p.locator('nav[data-modern] button').allInnerTexts()).at(-1).trim(),'Settings');
 assert.equal(await p.evaluate(()=>state.holdings.length),1);

 // Bold look: offered once, listed with the other five in Appearance.
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'bold');
 await p.evaluate(()=>modernAppearance());await p.waitForTimeout(200);
 const looks=(await p.locator('.v8-theme-choice strong').allInnerTexts()).map(t=>t.trim());
 assert.deepEqual(looks,['Paper','Ocean','Night','AMOLED','Bold','Auto']);
 await p.screenshot({path:'previews/v50-appearance.png'});
 await p.locator('.v8-theme-choice',{hasText:'Paper'}).click();assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'blue');
 await p.reload();assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'blue');

 assert.deepEqual(errors,[]);await b.close();console.log('v50 ok');
})().catch(e=>{console.error(e);process.exit(1)});
