// 6.6 "Bold" look: strong outlined blocks with a hard shadow, the same style as the Networth app.
// It sits next to Paper, Ocean, Night, AMOLED and Auto in Settings → Appearance. Ledger data is untouched.
v8Themes.bold={label:'Bold',note:'Light · bold blocks',dark:false,bar:'#F6F4EF'};
v8Palettes.bold=['#14161A','#E0B53A','#1D6B43','#B42318','#4B4F58','#C9C4B8'];
function initV11Bold(){
 v11HideWealthOnce();
 // Show Bold once after this update, so the new look is seen; Appearance can switch back any time.
 try{if(!localStorage.getItem('salary-bold-offered')){localStorage.setItem('salary-bold-offered','1');setTheme('bold')}}catch{}
}

// 6.6: Money Map is only for salary and spending; net worth lives in the Networth app. The Wealth
// screen leaves Settings too, and is taken out of the menu once. Saved investment records are kept.
v10Settings=function(){$('v10InvestSection')?.remove()};
v10SettingsValues=function(){};
function v11HideWealthOnce(){try{if(!localStorage.getItem('salary-wealth-hidden-v11')){localStorage.setItem('salary-wealth-hidden-v11','1');localStorage.setItem('salary-wealth-tab','hide');v10Nav()}}catch{}}
