// v6.5 Wealth stays, but leaves the bottom menu by default.
// Settings → Investments opens it, or puts it back in the menu. Nothing about investments is removed.
const V10_WEALTH_KEY='salary-wealth-tab';
function v10WealthInMenu(){try{return localStorage.getItem(V10_WEALTH_KEY)==='show'}catch{return false}}
function v10SetWealthInMenu(on){try{localStorage.setItem(V10_WEALTH_KEY,on?'show':'hide')}catch{}v10Nav();v10SettingsValues();message(on?'Wealth is back in the menu':'Wealth moved to Settings → Investments')}

/* ---------- Menu: Wealth or Settings in the last slot ---------- */
function v10Nav(){
 const nav=document.querySelector('nav[data-modern]'),b=nav?.querySelector('[data-page="invest"],[data-page="more"]');if(!b)return;
 const wealth=v10WealthInMenu(),label=wealth?'Wealth':'Settings';
 b.dataset.page=wealth?'invest':'more';b.setAttribute('aria-label',label);b.onclick=()=>show(wealth?'invest':'more');
 b.querySelector('.modern-nav-icon').innerHTML=icon(wealth?'Investments':'settings');b.querySelector('span:last-child').textContent=label;
}

/* ---------- Settings: an Investments section ---------- */
function v10Settings(){
 if($('v10InvestSection'))return;const first=document.querySelector('#more .v8-settings-section');if(!first)return;
 const section=node('section','settings-section v8-settings-section'),list=node('div','settings-list');section.id='v10InvestSection';
 const wealth=settingsLink('Wealth & investments','',()=>{closeDialogs();show('invest')},'Investments','green');wealth.id='setting-wealth';
 const menu=settingsLink('Show Wealth in the menu','',()=>v10SetWealthInMenu(!v10WealthInMenu()),'settings','grey');menu.id='setting-wealthmenu';
 list.append(wealth,menu);section.append(node('h2','settings-section-title','Investments'),list);first.after(section);
 for(const el of [wealth,menu])settingsRows.push({el,search:'Investments '+el.textContent+' wealth net worth sip holdings'});
 v10SettingsValues();
}
function v10SettingsValues(){
 if(!$('setting-wealth')||!state)return;
 const n=v9NetWorth().invest;settingValue('wealth',n?money(n):'');settingValue('wealthmenu',v10WealthInMenu()?'On':'Off');
}

function initV10Wealth(){
 v10Nav();
 const priorShow=show;show=function(next){const r=priorShow(next);v10Nav();if(next==='more'){v10Settings();v10SettingsValues()}return r};
}
