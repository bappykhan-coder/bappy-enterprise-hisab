"use strict";
const CFG=window.APP_CONFIG||null,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const bn=n=>Number(n||0).toLocaleString("bn-BD",{maximumFractionDigits:2});
const money=n=>(n<0?"−":"")+"৳"+bn(Math.abs(n));
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MONTHS=["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
const fmtDate=d=>{if(!d)return"";const[y,m,dd]=d.split("-").map(Number);const t=today(),yest=new Date(Date.now()-864e5).toISOString().slice(0,10);
 return (d===t?"আজ, ":d===yest?"গতকাল, ":"")+bn(dd)+" "+MONTHS[m-1]+" "+bn(y)};
let S;try{S=JSON.parse(localStorage.getItem("be_state"))}catch(e){}
if(!S||!S.products)S={products:["ভুট্টা","ধান","গম","সরিষা"].map(name=>({id:uid(),name,unit:"কেজি",photo:({"ভুট্টা":"img/bhutta.jpg","ধান":"img/dhan.jpg","গম":"img/gom.jpg","সরিষা":"img/sorisha.jpg"}[name]||"")})),parties:[],entries:[],orders:[],deals:[],cpay:[],receiptNo:1,opening:{cash:0,bank:0},targets:{ms:0,mp:0,ys:0,yp:0}};
S.targets=S.targets||{ms:0,mp:0,ys:0,yp:0};S.opening=S.opening||{cash:0,bank:0};
let tab="home",user=null,token=localStorage.getItem("be_token")||"",period="day",cperiod="month",orderDir="received",orderStatus="open",histFilter="all",calcTarget=null;
const saveLocal=()=>{try{localStorage.setItem("be_state",JSON.stringify(S))}catch(e){}};
async function sb(path,opt={}){const r=await fetch(CFG.supabaseUrl+path,{...opt,headers:{apikey:CFG.supabaseAnonKey,Authorization:"Bearer "+(token||CFG.supabaseAnonKey),"Content-Type":"application/json",...(opt.headers||{})}});
 if(!r.ok){let t=await r.text();try{t=JSON.parse(t).msg||JSON.parse(t).message||t}catch(e){}throw new Error(t)}return r.status===204?null:r.json().catch(()=>null)}
async function syncPull(){const rows=await sb("/rest/v1/app_state?select=data");if(rows&&rows[0]&&rows[0].data&&rows[0].data.products){S=rows[0].data;S.targets=S.targets||{ms:0,mp:0,ys:0,yp:0};saveLocal()}else await syncPush()}
async function syncPush(){if(!CFG||!token||!user)return;await sb("/rest/v1/app_state",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({owner_id:user.id,data:S,updated_at:new Date().toISOString()})})}
let syncTimer;function save(){saveLocal();if(!CFG||!token)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncPush().catch(e=>toast("সিঙ্ক হয়নি: "+e.message)),350)}
function toast(m){const d=document.createElement("div");d.textContent=m;d.style.cssText="position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#10231a;color:#fff;padding:12px 18px;border-radius:999px;z-index:99;font-weight:700";document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
const LOGO=`<svg class="logo" viewBox="0 0 96 96"><rect x="4" y="4" width="88" height="88" rx="26" fill="#14532d" stroke="#e8a812" stroke-width="3"/><ellipse cx="48" cy="42" rx="15" ry="27" fill="#e8a812"/><path d="M38 25q10 8 20 0M36 40q12 8 24 0M38 55q10 8 20 0M48 16v52" stroke="#b97a06" fill="none" stroke-width="2.5"/><path d="M34 66Q18 58 22 38Q36 48 40 68Z" fill="#2e7d4f"/><path d="M62 66Q78 58 74 38Q60 48 56 68Z" fill="#3f9d63"/></svg>`;
const header=(home,chipsHtml="")=>`<div class="header"><div class="header-in">${LOGO}<div><h1>বাপ্পী এন্টারপ্রাইজ</h1><p style="color:#ffffffd9">ধান · গম · ভুট্টা · সরিষা</p>${home?'<p style="color:#ffffffb3;font-size:14px">কেনা-বেচা, গুদামের মজুদ আর বাকির হিসাব</p>':""}<p style="font-weight:600;color:#ffffffd9">অফিস: গনিরহাট, পীরগঞ্জ, ঠাকুরগাঁও</p></div></div>${chipsHtml}</div>`;
function lockScreen(err=""){$("#root").innerHTML=`<div class="lockwrap">${header(false)}
 <section class="card lockcard"><h2>পাসওয়ার্ড দিয়ে ঢুকুন</h2><p class="dim" style="font-size:15px">হিসাব দেখতে আপনার ইমেইল ও পাসওয়ার্ড দিন। ভুল পাসওয়ার্ডে ঢোকা যাবে না।</p>
 <form id="loginForm" style="display:grid;gap:16px;margin-top:16px">
 <div><label>ইমেইল</label><input name="email" type="email" required autocomplete="username" value="bk1138119@gmail.com"></div>
 <div><label>পাসওয়ার্ড/PIN</label><div class="pwwrap"><input name="password" type="password" required autocomplete="current-password" placeholder="••••"><button type="button" class="pillbtn" onclick="togglePw(this)">দেখুন</button></div></div>
 ${err?`<div class="err">${esc(err)}</div>`:""}
 <button class="btn accent" id="loginBtn">ঢুকুন</button></form>
 <p class="dim" style="font-size:14px;margin-top:16px">পাসওয়ার্ড ভুলে গেলে Muse-কে বলুন, রিসেট করে দেওয়া যাবে।</p></section></div>`;
 $("#loginForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),b=$("#loginBtn");b.disabled=true;b.textContent="একটু অপেক্ষা করুন…";
  try{if(!CFG)throw new Error("config নেই");const r=await sb("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:String(f.get("email")).trim(),password:f.get("password")})});
   token=r.access_token;user=r.user;localStorage.setItem("be_token",token);await syncPull();render()}
  catch(err){lockScreen("লগইন হয়নি — ইমেইল/পাসওয়ার্ড ঠিক আছে কিনা দেখুন। ("+err.message+")")}}}
window.togglePw=b=>{const i=b.parentElement.querySelector("input");i.type=i.type==="password"?"text":"password";b.textContent=i.type==="password"?"দেখুন":"লুকান"};
window.lockApp=()=>{token="";user=null;localStorage.removeItem("be_token");closeSheet();lockScreen()};
function totals(){let cash=+S.opening.cash||0,bank=+S.opening.bank||0,sales=0,purchases=0,expense=0;const stock={},avg={},due={};
 const move=(e,a)=>{if(e.method==="bank")bank+=a;else cash+=a};
 for(const e of S.entries){const a=+e.amount||0,paid=e.paid===""||e.paid==null?a:+e.paid;
  if(e.type==="purchase"){purchases+=a;stock[e.product]=(stock[e.product]||0)+(+e.kg||0);avg[e.product]=(avg[e.product]||0)+a;move(e,-paid);if(e.party)due[e.party]=(due[e.party]||0)-(a-paid)}
  else if(e.type==="sale"){sales+=a;stock[e.product]=(stock[e.product]||0)-(+e.kg||0);move(e,paid);if(e.party)due[e.party]=(due[e.party]||0)+(a-paid)}
  else if(e.type==="payment_in"){move(e,a);if(e.party)due[e.party]=(due[e.party]||0)-a}
  else if(e.type==="payment_out"){move(e,-a);if(e.party)due[e.party]=(due[e.party]||0)+a}
  else if(e.type==="expense"){expense+=a;move(e,-a)}
  else if(e.type==="bank_deposit"){cash-=a;bank+=a}else if(e.type==="bank_withdraw"){bank-=a;cash+=a}
  else if(e.type==="capital_in")move(e,a);else if(e.type==="capital_out")move(e,-a)}
 let cprofit=0;const cdue={};
 for(const d of S.deals){const buy=d.kg*d.buyRate,sell=d.kg*d.sellRate;cprofit+=sell-buy;
  if(d.seller)cdue[d.seller]=(cdue[d.seller]||0)-(buy-(+d.sellerPaid||0));
  if(d.buyer)cdue[d.buyer]=(cdue[d.buyer]||0)+(sell-(+d.buyerPaid||0));
  const mv=a=>{if(d.method==="bank")bank+=a;else cash+=a};mv((+d.buyerPaid||0)-(+d.sellerPaid||0))}
 for(const p of S.cpay){const a=+p.amount||0;const mv=x=>{if(p.method==="bank")bank+=x;else cash+=x};
  if(p.direction==="in"){mv(a);cdue[p.party]=(cdue[p.party]||0)-a}else{mv(-a);cdue[p.party]=(cdue[p.party]||0)+a}}
 const capital=(+S.opening.cash||0)+(+S.opening.bank||0)+S.entries.filter(e=>e.type==="capital_in").reduce((s,e)=>s+(+e.amount||0),0)-S.entries.filter(e=>e.type==="capital_out").reduce((s,e)=>s+(+e.amount||0),0);
 const avgRate={};for(const p of S.products){const q=S.entries.filter(e=>e.type==="purchase"&&e.product===p.name).reduce((s,e)=>s+(+e.kg||0),0);avgRate[p.name]=q?(avg[p.name]||0)/q:0}
 return{cash,bank,capital,sales,purchases,expense,stock,due,cdue,cprofit,avgRate,profit:profitFor(null)}}
function inPeriod(date,p){if(!date)return false;const d=new Date(date+"T00:00"),n=new Date();n.setHours(0,0,0,0);
 if(p==="day")return date===today();if(p==="month")return date.slice(0,7)===today().slice(0,7);if(p==="year")return date.slice(0,4)===today().slice(0,4);
 const dow=(n.getDay()+1)%7,start=new Date(n-dow*864e5);return d>=start&&d<new Date(+start+7*864e5)}
function profitFor(p){let sale=0,exp=0;const t0={}; // avg cost
 const pc={},pq={};for(const e of S.entries)if(e.type==="purchase"){pc[e.product]=(pc[e.product]||0)+(+e.amount||0);pq[e.product]=(pq[e.product]||0)+(+e.kg||0)}
 let margin=0;for(const e of S.entries){if(p&&!inPeriod(e.date,p))continue;
  if(e.type==="sale"){sale+=+e.amount||0;const avg=pq[e.product]?pc[e.product]/pq[e.product]:0;margin+=(+e.amount||0)-avg*(+e.kg||0)}
  if(e.type==="expense")exp+=+e.amount||0}
 let cp=0;for(const d of S.deals)if(!p||inPeriod(d.date,p))cp+=d.kg*(d.sellRate-d.buyRate);
 return{margin,exp,cp,total:margin+cp-exp,sale}}
const ICONS={home:"M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",commission:"M2 6h12v10H2zM14 10h4l3 3v3h-7z",orders:"M8 6h13M8 12h13M8 18h13M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2",khata:"M4 19V5a2 2 0 012-2h14v16H6a2 2 0 00-2 2zm0 0a2 2 0 002 2h14",hisab:"M8 6h13M8 12h13M8 18h13M4 6h.01M4 12h.01M4 18h.01",insight:"M3 3v18h18M7 15l4-5 3 3 5-7",products:"M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"};
const TABS=[["home","হোম"],["commission","কমিশন"],["orders","অর্ডার"],["khata","খাতা"],["hisab","হিসাব"],["insight","ইনসাইট"],["products","পণ্য"]];
function render(){if(CFG&&!token)return lockScreen();
 const view={home:homeView,commission:commissionView,orders:ordersView,khata:khataView,hisab:hisabView,insight:insightView,products:productsView}[tab];
 $("#root").innerHTML=`<div class="wrap">${view()}</div>
 <nav class="bottom"><div class="in">${TABS.map(([k,t])=>`<button class="${tab===k?"on":""}" onclick="go('${k}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[k]}"/></svg>${t}</button>`).join("")}</div></nav>`}
window.go=k=>{tab=k;render();scrollTo(0,0)};
const _render=render;render=function(){_render();if(tab==="hisab")renderHist();
 const f=document.getElementById("newProdForm");if(f){window._prodPhoto="";window._setImg=v=>window._prodPhoto=v;
 f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
 S.products.push({id:uid(),name:d.name,unit:d.unit,photo:window._prodPhoto||""});save();render();toast("পণ্য যোগ হয়েছে ✓")}}}
const sec=(t,link="")=>`<div class="sec">${t}${link}</div>`;
const typeBn={purchase:"কেনা",sale:"বেচা",payment_in:"টাকা পেলাম",payment_out:"টাকা দিলাম",expense:"খরচ",bank_deposit:"ব্যাংকে জমা",bank_withdraw:"ব্যাংক থেকে তোলা",capital_in:"মূলধনে টাকা যোগ",capital_out:"মূলধন থেকে টাকা বের"};
function entryRow(e){const a=+e.amount||0;const sign=["sale","payment_in","capital_in"].includes(e.type)?"+":(["bank_deposit","bank_withdraw"].includes(e.type)?"":"−");
 const title=e.type==="purchase"||e.type==="sale"?`${e.party||""} — ${e.product||""} ${typeBn[e.type]}`:e.type==="expense"?`খরচ — ${e.category||""}`:e.type==="payment_in"?`${e.party} টাকা দিলেন`:e.type==="payment_out"?`${e.party}-কে টাকা দিলাম`:typeBn[e.type];
 const det=[e.kg?bn(e.kg)+" কেজি":"",e.method==="bank"?"ব্যাংকে":"নগদ",e.note||"",fmtDate(e.date)].filter(Boolean).join(" · ");
 return `<div class="row"><button class="grow" style="text-align:left;padding:0" onclick="openEntry('${e.type}','${e.id}')"><div class="t">${esc(title)}</div><div class="d">${esc(det)}</div></button>
 <div class="amt-r ${sign==="+"?"pos":e.type==="capital_out"?"neg":""}">${sign}${money(a)}</div>
 ${["purchase","sale"].includes(e.type)?`<button class="printpill" onclick="openReceipt('${e.id}')">প্রিন্ট</button>`:""}</div>`}
function dealRow(d){const profit=d.kg*(d.sellRate-d.buyRate);return `<div class="row"><button class="grow" style="text-align:left;padding:0" onclick="openDeal('${d.id}')">
 <div class="t"><span class="badge">কমিশন</span> ${esc(d.product)} · ${bn(d.kg/1000)} টন (${bn(d.kg)} কেজি)</div>
 <div class="d">${esc(d.seller)} → ${esc(d.buyer)}${d.vehicle?" · গাড়ি "+esc(d.vehicle):""}</div>
 <div class="d">কেনা ${money(d.buyRate)}/কেজি · বেচা ${money(d.sellRate)}/কেজি · ${fmtDate(d.date)}</div></button>
 <div class="amt-r"><small class="dim">লাভ/ক্ষতি</small><br><span class="${profit>=0?"pos":"neg"}">${profit>=0?"+":"−"}${money(Math.abs(profit))}</span></div></div>`}
function cpayRow(p){return `<div class="row"><button class="grow" style="text-align:left;padding:0" onclick="openCpay('${p.direction}','${p.id}')">
 <div class="t"><span class="badge">কমিশন</span> ${p.direction==="in"?esc(p.party)+" টাকা দিলেন":esc(p.party)+"-কে টাকা দিলাম"}</div>
 <div class="d">কমিশনের খাতা · ${p.method==="bank"?"ব্যাংকে":"নগদে"} · ${fmtDate(p.date)}</div></button>
 <div class="amt-r ${p.direction==="in"?"pos":""}">${p.direction==="in"?"+":"−"}${money(p.amount)}</div></div>`}
const allRows=()=>[...S.entries.map(e=>({date:e.date,html:()=>entryRow(e),kind:e.type})),...S.deals.map(d=>({date:d.date,html:()=>dealRow(d),kind:"commission"})),...S.cpay.map(p=>({date:p.date,html:()=>cpayRow(p),kind:"commission"}))].sort((a,b)=>b.date.localeCompare(a.date));
function periodToggle(cur,fn){return `<div class="toggle">${[["day","দিন"],["week","সপ্তাহ"],["month","মাস"],["year","বছর"]].map(([k,t])=>`<button class="${cur===k?"on":""}" onclick="${fn}('${k}')">${t}</button>`).join("")}</div>`}
window.setPeriod=p=>{period=p;render()};
function summaryGrid(p){const buy=S.entries.filter(e=>e.type==="purchase"&&inPeriod(e.date,p)).reduce((s,e)=>s+(+e.amount||0),0);
 const pr=profitFor(p);return `<div class="sumgrid" style="margin-top:12px">
 <div><span class="dim">বেচা</span><b class="pos">${money(pr.sale)}</b></div><div><span class="dim">কেনা</span><b>${money(buy)}</b></div>
 <div><span class="dim">খরচ</span><b>${money(pr.exp)}</b></div><div><span class="dim">লাভ/ক্ষতি (আনুমানিক)</span><b class="${pr.total>=0?"pos":"neg"}">${money(pr.total)}</b></div></div>
 <p class="dim" style="font-size:14px">লাভ ধরা হয়েছে গড় কেনা দাম অনুযায়ী, খরচ বাদ দিয়ে।${pr.cp?" কমিশন লাভ "+money(pr.cp)+" যোগ আছে।":""}</p>`}
function homeView(){const t=totals(),todayRows=allRows().filter(r=>r.date===today());
 const pawna=Object.values(t.due).filter(v=>v>0).reduce((a,b)=>a+b,0),dena=-Object.values(t.due).filter(v=>v<0).reduce((a,b)=>a+b,0);
 const cpawna=Object.values(t.cdue).filter(v=>v>0).reduce((a,b)=>a+b,0),cdena=-Object.values(t.cdue).filter(v=>v<0).reduce((a,b)=>a+b,0);
 const open=S.orders.filter(o=>o.status==="pending"||o.status==="confirmed");
 const monthDeals=S.deals.filter(d=>inPeriod(d.date,"month"));
 return `${header(true,`<div class="chips">${S.products.slice(0,4).map(p=>`<span class="chip"><img src="${({"ভুট্টা":"img/bhutta.jpg","ধান":"img/dhan.jpg","গম":"img/gom.jpg","সরিষা":"img/sorisha.jpg"}[p.name]||"")}" style="width:22px;height:22px;border-radius:50%;object-fit:cover;vertical-align:-6px;margin-right:6px">${esc(p.name)} · ${bn(t.stock[p.name]||0)} ${esc(p.unit||"কেজি")}</span>`).join("")}<span class="chip date">আজ, ${bn(new Date().getDate())} ${MONTHS[new Date().getMonth()]}</span></div>`)}
 <div class="hero"><div style="display:flex;justify-content:space-between;gap:12px"><div><div style="opacity:.8;font-size:14px">হাতে নগদ</div><div class="amt">${money(t.cash)}</div></div>
 <div class="pills"><button onclick="openSettings()">মূলধন ও টার্গেট</button><button class="y" onclick="openReceipt('test')">প্রিন্টার টেস্ট</button><button onclick="lockApp()">লক করুন</button></div></div>
 <div class="hero-grid"><div><small>ব্যাংকে টাকা</small><b>${money(t.bank)}</b></div><div><small>সাধারণ পাওনা</small><b>${money(pawna)}</b></div><div><small>সাধারণ দেনা</small><b>${money(dena)}</b></div></div></div>
 <div class="big2"><button class="cornb" onclick="openEntry('purchase')">কেনা লিখুন</button><button class="greenb" onclick="openEntry('sale')">বেচা লিখুন</button></div>
 <div class="quick4"><button onclick="openEntry('payment_in')">টাকা পেলাম</button><button onclick="openEntry('payment_out')">টাকা দিলাম</button><button onclick="openEntry('expense')">খরচ</button><button onclick="openEntry('bank_deposit')">ব্যাংক</button></div>
 <div class="banner"><button style="text-align:left;color:#fff;padding:0" onclick="go('commission')"><h2>কমিশন ব্যবসা</h2><div>পুরা গাড়ি স্কেল ওজনে কেনা-বেচা · ৪১ কেজির কাটা নেই</div>
 <div class="y">${monthDeals.length?`এই মাসে ${bn(monthDeals.length)} গাড়ি · লাভ/ক্ষতি ${money(monthDeals.reduce((s,d)=>s+d.kg*(d.sellRate-d.buyRate),0))}`:"১০–৩০ টনের গাড়ি কিনে সাথে সাথে বেচার হিসাব"}</div>
 ${(cpawna||cdena)?`<div>কমিশনের আলাদা খাতায় পাওনা ${money(cpawna)} · দেনা ${money(cdena)}</div>`:""}</button>
 <button class="btn cornb" style="width:auto" onclick="openDeal()">＋ গাড়ি লিখুন</button></div>
 <div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between"><b style="font-size:18px">মোট মূলধন</b><b style="font-size:24px">${money(t.capital)}</b></div>
 <div class="grid2" style="margin-top:10px"><button class="btn accent" style="padding:12px" onclick="openEntry('capital_in')">＋ মূলধনে টাকা যোগ</button>
 <button class="btn redsoft" style="padding:12px" onclick="openEntry('capital_out')">− মূলধন থেকে বের</button></div></div>
 <button class="btn" style="margin-top:12px;border:2px solid var(--corn);background:var(--corn-soft);font-weight:800" onclick="openCalc()">ক্যালকুলেটর — হিসাব করুন</button>
 ${!S.entries.length&&!S.deals.length?`<div class="cornbox" style="margin-top:12px"><b>নতুন হিসাব শুরু করুন</b><p style="margin:4px 0">কেনা লিখুন চেপে প্রথম কেনাটা লিখুন, মজুদ আর খাতা নিজে নিজেই তৈরি হয়ে যাবে।</p></div>`:""}
 ${open.length?`<button class="cornbox" style="width:100%;text-align:left;margin-top:12px" onclick="go('orders')"><b>চলমান অর্ডার ${bn(open.length)}টি</b> · দেখুন →</button>`:""}
 ${sec("ইনসাইট · লাভ-ক্ষতি",`<a href="#" onclick="go('insight');return false">পুরো ইনসাইট দেখুন →</a>`)}${periodToggle(period,"setPeriod")}${summaryGrid(period)}
 ${sec("গুদামে মজুদ",`<a href="#" onclick="go('products');return false">সব পণ্য →</a>`)}
 <div class="prodgrid">${S.products.map(p=>prodCard(p,t)).join("")||'<div class="card">এখনো কোনো পণ্য নেই।</div>'}</div>
 ${sec("আজকের লেনদেন",todayRows.length?`<button class="printpill" onclick="openDay('${today()}')">প্রিন্ট / ডাউনলোড</button>`:"")}
 <div class="list">${todayRows.length?todayRows.map(r=>r.html()).join(""):'<div class="row">আজ এখনো কোনো হিসাব লেখা হয়নি।</div>'}</div>
 ${sec("আজকের হিসাব মিলানো")}${dayCard(today())}`}
function prodCard(p,t){return `<div class="prod"><div class="phwrap"><span class="namechip">${esc(p.name)}</span>${(p.photo||({"ভুট্টা":"img/bhutta.jpg","ধান":"img/dhan.jpg","গম":"img/gom.jpg","সরিষা":"img/sorisha.jpg"}[p.name]))?`<img class="ph" src="${p.photo||({"ভুট্টা":"img/bhutta.jpg","ধান":"img/dhan.jpg","গম":"img/gom.jpg","সরিষা":"img/sorisha.jpg"}[p.name])}">`:`<div class="ph">${esc(p.name[0]||"প")}</div>`}</div>
 <div class="bd"><b style="font-size:18px">${esc(p.name)}</b><div class="dim" style="font-size:14px">গুদামে মজুদ</div>
 <div class="stock" style="${(t.stock[p.name]||0)<0?"color:var(--red)":""}">${bn(t.stock[p.name]||0)} <small>${esc(p.unit||"কেজি")}</small></div>
 <div class="dim" style="font-size:14px">${t.avgRate[p.name]?"গড় কেনা দর "+money(t.avgRate[p.name])+"/"+esc(p.unit||"কেজি"):"এখনো কেনা হয়নি"}</div></div></div>`}
function dayCard(date){const rows=allRows().filter(r=>r.date===date),t=totals();
 const exp=S.entries.filter(e=>e.date===date&&e.type==="expense").reduce((s,e)=>s+(+e.amount||0),0);
 const wd=S.entries.filter(e=>e.date===date&&e.type==="bank_withdraw").reduce((s,e)=>s+(+e.amount||0),0);
 return `<div class="card"><div class="grid2" style="text-align:center">
 ${[["ব্যাংক থেকে তোলা",wd],["মোট খরচ",exp],["লাভ/ক্ষতি (আনুমানিক)",profitFor("day").total],["হাতে বাকি",t.cash]].map(([l,v],i)=>`<div style="background:${i===3?"var(--green-soft)":"var(--bg)"};border-radius:16px;padding:12px"><small class="dim">${l}</small><br><b style="font-size:${i===3?22:18}px" class="${i===3?"pos":""}">${money(v)}</b></div>`).join("")}
 </div><p class="dim" style="text-align:center;font-size:14px">হাতে ও ব্যাংকে মোট ${money(t.cash+t.bank)} · লেনদেন ${bn(rows.length)}টি</p></div>`}
function openSheet(title,body){const s=$("#sheet");s.hidden=false;s.innerHTML=`<div class="sheet"><div class="sheet-h"><h2>${title}</h2><button class="x" onclick="closeSheet()">×</button></div><div class="sheet-b">${body}</div></div>`;
 s.onclick=e=>{if(e.target===s)closeSheet()}}
window.closeSheet=()=>{$("#sheet").hidden=true;$("#sheet").innerHTML=""};
const partyList=()=>`<datalist id="parties">${S.parties.map(p=>`<option value="${esc(p.name)}">`).join("")}</datalist>`;
function ensureParty(name,phone){if(!name)return;let p=S.parties.find(x=>x.name===name);if(!p){p={id:uid(),name,phone:phone||""};S.parties.push(p)}else if(phone)p.phone=phone}
function ensureProduct(name){if(!name)return;if(!S.products.some(p=>p.name===name))S.products.push({id:uid(),name,unit:"কেজি",photo:""})}
const KINDS=[["purchase","কেনা"],["sale","বেচা"],["payment_in","টাকা পেলাম"],["payment_out","টাকা দিলাম"],["expense","খরচ"],["bank_deposit","ব্যাংকে জমা"],["bank_withdraw","ব্যাংক থেকে তোলা"],["capital_in","মূলধনে টাকা যোগ"],["capital_out","মূলধন থেকে টাকা বের"]];
window.openEntry=(kind,id="")=>{const e=id?S.entries.find(x=>x.id===id):null;kind=e?e.type:kind;
 const trade=kind==="purchase"||kind==="sale";
 openSheet(e?"হিসাব বদলান":"নতুন হিসাব",`
 ${e&&trade?`<div class="cornbox"><b>কাস্টমারের ${kind==="sale"?"বিক্রয়":"ক্রয়"} রসিদ</b><br><button class="btn cornb" style="margin-top:8px;padding:12px" onclick="openReceipt('${e.id}')">রসিদ প্রিন্ট / ডাউনলোড করুন</button></div>`:""}
 <div class="chipsel">${KINDS.map(([k,t])=>`<button class="${k===kind?"on":""}" onclick="openEntry('${k}','${id}')">${t}</button>`).join("")}</div>
 <form id="ef" style="display:grid;gap:16px">
 <div><label>তারিখ</label><input name="date" type="date" value="${e?e.date:today()}" required></div>
 ${(trade||kind.startsWith("payment"))?`<div><label>${kind==="purchase"?"কার কাছ থেকে কিনলেন":kind==="sale"?"কার কাছে বেচলেন":"কার নামে টাকা"}</label>
 <input name="party" list="parties" placeholder="নাম লিখুন" value="${esc(e?.party||"")}" required>${partyList()}</div>
 <div><label>মোবাইল নম্বর (ঐচ্ছিক)</label><input name="phone" type="tel" placeholder="01XXXXXXXXX" value="${esc(S.parties.find(p=>p.name===e?.party)?.phone||"")}"></div>`:""}
 ${trade?`<div><label>পণ্য</label><select name="product" id="prodSel">${S.products.map(p=>`<option ${p.name===(e?.product||"ভুট্টা")?"selected":""}>${esc(p.name)}</option>`).join("")}<option value="__new">＋ নতুন পণ্য যোগ করুন</option></select>
 <input name="newProduct" id="newProd" placeholder="নতুন পণ্যের নাম লিখুন" style="display:none;margin-top:8px"></div>
 <div><label>হিসাব কীভাবে করবেন ${kind==="purchase"?"(কেনায় প্রতি ৪১ কেজি নিলে টাকা ৪০ কেজির)":"(বেচায় ১ মন = ৪০ কেজি, ১ বস্তা = ৮০ কেজি)"}</label>
 <div class="toggle" id="modeT">${[["mon","মন হিসেবে"],["bosta","বস্তা হিসেবে"],["kg","কেজি হিসেবে"]].map(([k,t])=>`<button type="button" data-m="${k}" class="${k===(e?"kg":"mon")?"on":""}">${t}</button>`).join("")}</div></div>
 <div class="fgrid"><div><label id="qLabel">পরিমাণ (মন)</label><input name="qty" id="qty" type="number" step="any" min="0" value="${e?e.kg||"":""}" style="font-weight:800;font-size:20px"></div>
 <div><label id="extraLabel">বাড়তি কেজি</label><input name="extra" id="extra" type="number" step="any" min="0" value="0"></div>
 <div><label>দর (টাকা/কেজি)</label><input name="rateKg" id="rateKg" type="number" step="any" min="0" value="${e&&e.kg?((+e.amount)/(kind==="purchase"?e.kg*40/41:e.kg)).toFixed(2):""}" style="font-weight:800;font-size:20px"></div></div>
 <div class="calcbox" id="calcBox"></div>`:""}
 ${kind==="expense"?`<div><label>খরচের ধরন</label><div class="chipsel" id="catChips">${["বস্তা","লেবার","গাড়ি ভাড়া","প্রোডাক্টের দাম","হাটে জমা","খাওয়ার খরচ","অন্যান্য"].map(c=>`<button type="button" data-c="${c}" class="${c===(e?.category||"গাড়ি ভাড়া")?"on":""}">${c}</button>`).join("")}</div>
 <input name="category" id="catInput" value="${esc(e?.category||"গাড়ি ভাড়া")}" style="margin-top:8px" placeholder="কীসের খরচ লিখুন"></div>`:""}
 <div><div style="display:flex;justify-content:space-between;align-items:center"><label>${kind==="expense"?"খরচের পরিমাণ":kind==="capital_in"?"কত টাকা মূলধনে যোগ করবেন":kind==="capital_out"?"কত টাকা মূলধন থেকে বের করবেন":"মোট টাকা"}</label>
 <button type="button" class="pillbtn" onclick="openCalc('amount')">ক্যালকুলেটর</button></div>
 <input name="amount" id="amount" type="number" step="any" min="0" required placeholder="০" value="${e?e.amount:""}" style="font-size:20px;font-weight:800"></div>
 ${trade?`<div><label>এখন কত টাকা ${kind==="purchase"?"দিলেন":"পেলেন"} (খালি রাখলে পুরোটা)</label><input name="paid" id="paid" type="number" step="any" min="0" value="${e?e.paid:""}"><div id="dueNote" style="margin-top:6px;font-weight:600"></div></div>`:""}
 ${!["bank_deposit","bank_withdraw"].includes(kind)?`<div><label>টাকা কীভাবে</label><div class="toggle" id="methodT">
 <button type="button" data-v="cash" class="${(e?.method||"cash")==="cash"?"on":""}">নগদ</button><button type="button" data-v="bank" class="${e?.method==="bank"?"on":""}">ব্যাংক</button></div></div>`:""}
 <div><label>${kind==="expense"?"বিস্তারিত (ঐচ্ছিক)":"নোট (ঐচ্ছিক)"}</label><input name="note" value="${esc(e?.note||"")}"></div>
 <div><label>রসিদ / প্রমাণের ছবি (ঐচ্ছিক)</label><div id="imgPrev">${e?.image?`<img src="${e.image}" style="max-width:100%;max-height:256px;border-radius:16px">`:""}</div>
 <label class="btn whiteb" style="padding:12px">ছবি যোগ করুন<input type="file" accept="image/*" hidden onchange="readImg(this,'imgPrev')"></label></div>
 <div id="efErr"></div>
 ${trade?`<div class="grid2"><button class="btn accent">${e?"বদলে সেভ করুন":"হিসাব সেভ করুন"}</button><button class="btn cornb" type="button" id="savePrint">সেভ করে রসিদ প্রিন্ট</button></div>`
 :`<button class="btn accent">${e?"বদলে সেভ করুন":"হিসাব সেভ করুন"}</button>`}
 </form>
 ${e?`<button style="color:var(--red);font-weight:700" onclick="delEntry('${e.id}')">এই হিসাব মুছে ফেলুন</button>`:""}`);
 let mode=e?"kg":"mon",method=e?.method||"cash",image=e?.image||"";
 window._setImg=v=>image=v;
 const calc=()=>{if(!trade)return;const q=+$("#qty").value||0,ex=+$("#extra").value||0,r=+$("#rateKg").value||0;
  let taken,payable;
  if(mode==="mon"){taken=kind==="purchase"?q*41+ex:q*40+ex;payable=kind==="purchase"?q*40+ex*40/41:q*40+ex}
  else if(mode==="bosta"){const per=ex||2;taken=q*per*(kind==="purchase"?41:40);payable=q*per*40}
  else{taken=q;payable=kind==="purchase"?q*40/41:q}
  const total=payable*r;if(r&&q)$("#amount").value=total.toFixed(2);
  $("#qLabel").textContent=mode==="mon"?"পরিমাণ (মন)":mode==="bosta"?"বস্তার সংখ্যা":(kind==="purchase"?"নেওয়া ওজন (কেজি)":"পরিমাণ (কেজি)");
  $("#extraLabel").textContent=mode==="mon"?"বাড়তি কেজি":mode==="bosta"?"বস্তায় মন":"—";$("#extra").disabled=mode==="kg";
  $("#calcBox").innerHTML=q&&r?`নেওয়া ${bn(taken)} কেজি · টাকা হবে ${bn(payable)} কেজির<div class="eq">${bn(payable)} কেজি × ${money(r)} = মোট টাকা ${money(total)}</div><small class="dim">${kind==="purchase"?"প্রতি ৪১ কেজিতে ১ কেজি বাদ":"বেচায় কাটা নেই"}</small>`
   :`<small>${kind==="purchase"?"১ মন = ৪১ কেজি নেওয়া, টাকা ৪০ কেজির; ১ বস্তা = ৮২/৮০":"১ মন = ৪০ কেজি, ১ বস্তা = ৮০ কেজি"}</small>`;
  due()};
 const due=()=>{if(!trade)return;const total=+$("#amount").value||0,paid=$("#paid").value===""?total:+$("#paid").value;
  $("#dueNote").innerHTML=total-paid>0?`<span class="neg">বাকি থাকবে ${money(total-paid)} — সাধারণ খাতায় উঠবে</span>`:`<span class="pos">পুরো টাকা পরিশোধ, বাকি নেই</span>`};
 if(trade){["qty","extra","rateKg"].forEach(i=>$("#"+i).oninput=calc);$("#amount").oninput=due;$("#paid").oninput=due;
  $$("#modeT button").forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$("#modeT button").forEach(x=>x.classList.toggle("on",x===b));if(mode==="bosta"&&!+$("#extra").value)$("#extra").value=2;calc()});
  $("#prodSel").onchange=()=>$("#newProd").style.display=$("#prodSel").value==="__new"?"block":"none";calc()}
 const mt=$("#methodT");if(mt)$$("#methodT button").forEach(b=>b.onclick=()=>{method=b.dataset.v;$$("#methodT button").forEach(x=>x.classList.toggle("on",x===b))});
 const cc=$("#catChips");if(cc)$$("#catChips button").forEach(b=>b.onclick=()=>{$$("#catChips button").forEach(x=>x.classList.toggle("on",x===b));$("#catInput").value=b.dataset.c==="অন্যান্য"?"":b.dataset.c;if(b.dataset.c==="অন্যান্য")$("#catInput").focus()});
 const submit=print=>{const f=Object.fromEntries(new FormData($("#ef")));
  if(trade){f.product=f.product==="__new"?f.newProduct.trim():f.product;if(!f.product)return err("পণ্য বেছে নিন");
   const q=+f.qty||0,ex=+f.extra||0;
   f.kg=mode==="mon"?(kind==="purchase"?q*41+ex:q*40+ex):mode==="bosta"?q*(ex||2)*(kind==="purchase"?41:40):q;
   if(!f.kg)return err("পরিমাণ লিখুন");f.rate=+f.rateKg||0;ensureProduct(f.product)}
  if(!(+f.amount>0))return err("টাকার পরিমাণ লিখুন");
  if(trade&&f.paid!==""&&+f.paid>+f.amount)return err("পরিশোধ মোট টাকার বেশি হতে পারে না");
  const rec={id:e?e.id:uid(),date:f.date,type:kind,party:f.party||"",product:f.product||"",kg:+f.kg||0,rate:+f.rate||0,
   amount:+f.amount,paid:trade?(f.paid===""?+f.amount:+f.paid):+f.amount,method:["bank_deposit","bank_withdraw"].includes(kind)?"bank":method,
   category:f.category||"",note:f.note||"",image};
  ensureParty(rec.party,f.phone);
  if(e)S.entries=S.entries.map(x=>x.id===e.id?rec:x);else S.entries.push(rec);
  save();closeSheet();render();toast("হিসাব সেভ হয়েছে ✓");if(print&&trade)openReceipt(rec.id)};
 const err=m=>{$("#efErr").innerHTML=`<div class="err">${m}</div>`;return false};
 $("#ef").onsubmit=ev=>{ev.preventDefault();submit(false)};
 const sp=$("#savePrint");if(sp)sp.onclick=()=>submit(true)};
window.readImg=(input,prevId)=>{const file=input.files[0];if(!file)return;if(file.size>8*1024*1024)return toast("ছবি ৮MB-এর বেশি");
 const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const c=document.createElement("canvas"),sc=Math.min(1,900/img.width);
  c.width=img.width*sc;c.height=img.height*sc;c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  const url=c.toDataURL("image/jpeg",.82);window._setImg&&window._setImg(url);
  const p=document.getElementById(prevId);if(p)p.innerHTML=`<img src="${url}" style="max-width:100%;max-height:256px;border-radius:16px">`};img.src=r.result};r.readAsDataURL(file)};
window.delEntry=id=>{if(confirm("হ্যাঁ, মুছে ফেলুন?")){S.entries=S.entries.filter(e=>e.id!==id);save();closeSheet();render();toast("মুছে ফেলা হয়েছে")}};
window.setCperiod=p=>{cperiod=p;render()};
function commissionView(){const t=totals();const deals=S.deals.filter(d=>cperiod==="day"?d.date===today():inPeriod(d.date,cperiod));
 const pawna=Object.values(t.cdue).filter(v=>v>0).reduce((a,b)=>a+b,0),dena=-Object.values(t.cdue).filter(v=>v<0).reduce((a,b)=>a+b,0);
 const byDate={};S.deals.forEach(d=>{(byDate[d.date]=byDate[d.date]||[]).push(d)});
 return `${sec("কমিশন ব্যবসা — পুরা গাড়ি স্কেল ওজনে")}
 <div class="cornbox">স্কেল ওজনে পুরা গাড়ি কেনা-বেচা, ৪১ কেজির কাটা নেই। লাভ ইনসাইটে যোগ হয়, বাকি থাকে কমিশনের আলাদা খাতায়, গুদামের মজুদে মেশে না।</div>
 <button class="btn cornb" style="margin-top:12px;padding:20px;font-size:24px" onclick="openDeal()">＋ নতুন গাড়ি লিখুন</button>
 ${sec("কমিশন ইনসাইট — লাভ হচ্ছে, না ক্ষতি?")}
 <div class="toggle">${[["day","আজ"],["month","এই মাস"],["year","এই বছর"]].map(([k,l])=>`<button class="${cperiod===k?"on":""}" onclick="setCperiod('${k}')">${l}</button>`).join("")}</div>
 <div class="sumgrid" style="margin-top:12px"><div><span class="dim">গাড়ি</span><b>${bn(deals.length)}টি</b><small class="dim">সব সময়ে মোট ${bn(S.deals.length)}টি</small></div>
 <div><span class="dim">মোট ওজন</span><b>${bn(deals.reduce((s,d)=>s+d.kg,0)/1000)} টন</b></div>
 <div><span class="dim">বেচা মোট</span><b>${money(deals.reduce((s,d)=>s+d.kg*d.sellRate,0))}</b><small class="dim">কেনা মোট ${money(deals.reduce((s,d)=>s+d.kg*d.buyRate,0))}</small></div>
 <div><span class="dim">লাভ/ক্ষতি</span><b class="${t.cprofit>=0?"pos":"neg"}">${money(deals.reduce((s,d)=>s+d.kg*(d.sellRate-d.buyRate),0))}</b></div></div>
 ${chartCard("কমিশন লাভের আপ-ডাউন গ্রাফ",monthlyProfit())}
 <div class="grid2" style="margin-top:12px"><div class="card" style="background:var(--green-soft)"><span class="dim">কমিশনে পাওনা বাকি</span><br><b class="pos" style="font-size:24px">${money(pawna)}</b></div>
 <div class="card" style="background:var(--red-soft)"><span class="dim">কমিশনে দেনা বাকি</span><br><b class="neg" style="font-size:24px">${money(dena)}</b></div></div>
 ${sec("কমিশনের খাতা — কার কাছে কত বাকি")}
 <input placeholder="কমিশনের খাতায় নাম খুঁজুন" oninput="filterList(this,'cList')">
 <div class="grid2" style="margin:12px 0"><button class="btn accent" style="padding:14px" onclick="openCpay('in')">কমিশনে টাকা পেলাম</button>
 <button class="btn cornb" style="padding:14px" onclick="openCpay('out')">কমিশনে টাকা দিলাম</button></div>
 <div class="list" id="cList">${partyRows(t.cdue,"commission")||'<div class="row">কমিশনের খাতায় এখনো কেউ নেই।</div>'}</div>
 ${sec("গাড়ির হিসাব")}
 ${Object.keys(byDate).length?Object.entries(byDate).sort().reverse().map(([d,ds])=>`<p class="dim" style="font-weight:700">${fmtDate(d)}</p><div class="list">${ds.map(dealRow).join("")}</div>`).join(""):'<div class="card">এখনো কোনো গাড়ি লেখা হয়নি। ＋ নতুন গাড়ি লিখুন চাপুন।</div>'}`}
function partyRows(due,ledger){return Object.entries(due).filter(([,v])=>Math.abs(v)>0.004).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
 .map(([n,v])=>`<button class="row" data-name="${esc(n)}" onclick="openParty('${esc(n).replace(/'/g,"\\'")}','${ledger}')"><span class="grow"><span class="t">${esc(n)}</span><br><span class="d">${esc(S.parties.find(p=>p.name===n)?.phone||"")}</span></span>
 <b class="${v>0?"pos":"neg"}">${v>0?"পাবেন "+money(v):"দিতে হবে "+money(-v)}</b></button>`).join("")}
window.filterList=(input,id)=>{const q=input.value;$$("#"+id+" .row").forEach(r=>r.style.display=(r.dataset.name||r.textContent).includes(q)?"":"none")};
function monthlyProfit(){const m={};for(let i=11;i>=0;i--){const d=new Date();d.setMonth(d.getMonth()-i);m[d.toISOString().slice(0,7)]=0}
 for(const d of S.deals){const k=d.date.slice(0,7);if(k in m)m[k]+=d.kg*(d.sellRate-d.buyRate)}
 return Object.entries(m).map(([k,v])=>({label:MONTHS[+k.slice(5)-1].slice(0,4),value:v}))}
function chartCard(title,data){const max=Math.max(1,...data.map(d=>Math.abs(d.value))),w=640,h=260,mid=h/2;
 const pts=data.map((d,i)=>[40+i*(w-70)/Math.max(1,data.length-1),mid-d.value/max*(mid-30)]);
 const line=pts.map(p=>p.join(",")).join(" ");
 return `<div class="card" style="margin-top:12px"><b>${title}</b><div class="dim" style="font-size:14px">শেষ ১২ মাসের</div>
 ${data.every(d=>!d.value)?'<div class="cornbox" style="margin-top:10px">হিসাব লিখলেই গ্রাফে আপ-ডাউন দেখা যাবে।</div>':""}
 <svg viewBox="0 0 ${w} ${h}" style="width:100%"><line x1="35" y1="${mid}" x2="${w-10}" y2="${mid}" stroke="#999" stroke-dasharray="5 5"/>
 <polyline points="${line}" fill="none" stroke="#1a7a43" stroke-width="3"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${data[i].value>=0?"#1a7a43":"#c0392b"}"/><text x="${p[0]}" y="${h-8}" font-size="13" text-anchor="middle" fill="currentColor">${data[i].label}</text>`).join("")}</svg>
 <div style="display:flex;gap:16px"><span class="pos">— সবুজ লাইন = লাভ</span><span class="neg">— লাল লাইন = ক্ষতি (লস)</span></div></div>`}
window.openDeal=id=>{const d=id?S.deals.find(x=>x.id===id):null;
 openSheet(d?"কমিশন গাড়ি বদলান":"কমিশন ব্যবসা — নতুন গাড়ি",`
 <div class="cornbox">পুরা গাড়ি স্কেল ওজনে — ৪১ কেজির কাটা নেই, বাকি কমিশনের আলাদা খাতায়।</div>
 <form id="df" style="display:grid;gap:16px">
 <div><label>তারিখ</label><input name="date" type="date" value="${d?d.date:today()}" required></div>
 <div><label>পণ্য</label><select name="product">${S.products.map(p=>`<option ${p.name===(d?.product||"ভুট্টা")?"selected":""}>${esc(p.name)}</option>`).join("")}</select></div>
 <div class="card"><b>কার কাছ থেকে কিনলাম</b><div style="display:grid;gap:10px;margin-top:10px">
 <div><label>বিক্রেতার নাম</label><input name="seller" list="parties" required value="${esc(d?.seller||"")}">${partyList()}</div>
 <div><label>মোবাইল (ঐচ্ছিক)</label><input name="sellerPhone" type="tel"></div></div></div>
 <div class="card"><b>কার কাছে বেচলাম</b><div style="display:grid;gap:10px;margin-top:10px">
 <div><label>ক্রেতার নাম</label><input name="buyer" list="parties" required value="${esc(d?.buyer||"")}"></div>
 <div><label>মোবাইল (ঐচ্ছিক)</label><input name="buyerPhone" type="tel"></div></div></div>
 <div><label>গাড়ি নম্বর (ঐচ্ছিক)</label><input name="vehicle" placeholder="যেমন: ঠাকুরগাঁও-ট ১১-২২৩৩" value="${esc(d?.vehicle||"")}"></div>
 <div><label>স্কেল ওজন কীভাবে লিখবেন</label><div class="toggle" id="unitT"><button type="button" data-u="ton" class="on">টন হিসেবে</button><button type="button" data-u="kg">কেজি হিসেবে</button></div></div>
 <div class="fgrid"><div><label id="wLabel">স্কেল ওজন (টন)</label><input name="weight" id="weight" type="number" step="any" required placeholder="যেমন: ১০" value="${d?d.kg/1000:""}" style="font-weight:800;font-size:20px"></div>
 <div><label>কেনা দর (টাকা/কেজি)</label><input name="buyRate" id="buyRate" type="number" step="any" required value="${d?d.buyRate:""}" style="font-weight:800;font-size:20px"></div>
 <div><label>বেচা দর (টাকা/কেজি)</label><input name="sellRate" id="sellRate" type="number" step="any" required value="${d?d.sellRate:""}" style="font-weight:800;font-size:20px"></div></div>
 <div class="calcbox" id="dealCalc"></div>
 <div class="card"><b>কেনার পরিশোধ</b><div style="margin-top:10px"><label>বিক্রেতাকে এখন কত টাকা দিলেন (খালি রাখলে পুরোটা)</label>
 <input name="sellerPaid" id="sellerPaid" type="number" step="any" value="${d?d.sellerPaid:""}"><div id="sDue"></div></div></div>
 <div class="card"><b>বেচার পরিশোধ</b><div style="margin-top:10px"><label>ক্রেতার কাছ থেকে এখন কত টাকা পেলেন (খালি রাখলে পুরোটা)</label>
 <input name="buyerPaid" id="buyerPaid" type="number" step="any" value="${d?d.buyerPaid:""}"><div id="bDue"></div></div></div>
 <div><label>টাকা কীভাবে</label><div class="toggle" id="dMethod"><button type="button" data-v="cash" class="${(d?.method||"cash")==="cash"?"on":""}">নগদ</button><button type="button" data-v="bank" class="${d?.method==="bank"?"on":""}">ব্যাংক</button></div></div>
 <div><label>নোট (ঐচ্ছিক)</label><input name="note" placeholder="যেমন: স্কেলের স্লিপ নম্বর, কোন হাট থেকে" value="${esc(d?.note||"")}"></div>
 <div id="dfErr"></div><button class="btn accent">${d?"বদলে সেভ করুন":"কমিশন গাড়ি সেভ করুন"}</button></form>
 ${d?`<button style="color:var(--red);font-weight:700" onclick="delDeal('${d.id}')">এই গাড়ির হিসাব মুছে ফেলুন</button>`:""}`);
 let unit="ton",method=d?.method||"cash";
 const kg=()=>(+$("#weight").value||0)*(unit==="ton"?1000:1);
 const calc=()=>{const k=kg(),b=+$("#buyRate").value||0,s=+$("#sellRate").value||0,buy=k*b,sell=k*s,profit=sell-buy;
  $("#dealCalc").innerHTML=k&&b&&s?`মোট ওজন ${bn(k)} কেজি — পুরো ওজনেরই টাকা হবে<br>কেনা: ${bn(k)} × ${money(b)} = <b>${money(buy)}</b><br>বেচা: ${bn(k)} × ${money(s)} = <b>${money(sell)}</b>
  <div style="font-size:30px;font-weight:800" class="${profit>=0?"pos":"neg"}">লাভ/ক্ষতি ${money(profit)}</div>`
  :`যেমন: ১০ টনে কেজিতে ২০ পয়সা পার্থক্য = ${money(2000)} লাভ`;
  const sp=$("#sellerPaid").value===""?buy:+$("#sellerPaid").value,bp=$("#buyerPaid").value===""?sell:+$("#buyerPaid").value;
  $("#sDue").innerHTML=buy-sp>0?`<span class="neg">বাকি ${money(buy-sp)} কমিশনের খাতায় উঠবে</span>`:`<span class="pos">পুরো পরিশোধ</span>`;
  $("#bDue").innerHTML=sell-bp>0?`<span class="neg">বাকি ${money(sell-bp)} কমিশনের খাতায় উঠবে</span>`:`<span class="pos">পুরো পাওয়া গেছে</span>`};
 ["weight","buyRate","sellRate","sellerPaid","buyerPaid"].forEach(i=>$("#"+i).oninput=calc);calc();
 $$("#unitT button").forEach(b=>b.onclick=()=>{const cur=kg();unit=b.dataset.u;$$("#unitT button").forEach(x=>x.classList.toggle("on",x===b));
  $("#wLabel").textContent=unit==="ton"?"স্কেল ওজন (টন)":"স্কেল ওজন (কেজি)";if(cur)$("#weight").value=unit==="ton"?cur/1000:cur;calc()});
 $$("#dMethod button").forEach(b=>b.onclick=()=>{method=b.dataset.v;$$("#dMethod button").forEach(x=>x.classList.toggle("on",x===b))});
 $("#df").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),k=kg();
  if(!k)return $("#dfErr").innerHTML='<div class="err">ওজন লিখুন</div>';
  const buy=k*(+f.buyRate),sell=k*(+f.sellRate);
  const rec={id:d?d.id:uid(),date:f.date,product:f.product,seller:f.seller,buyer:f.buyer,vehicle:f.vehicle,kg:k,
   buyRate:+f.buyRate,sellRate:+f.sellRate,sellerPaid:f.sellerPaid===""?buy:+f.sellerPaid,buyerPaid:f.buyerPaid===""?sell:+f.buyerPaid,method,note:f.note};
  ensureParty(rec.seller,f.sellerPhone);ensureParty(rec.buyer,f.buyerPhone);
  if(d)S.deals=S.deals.map(x=>x.id===d.id?rec:x);else S.deals.push(rec);
  save();closeSheet();tab="commission";render();toast("কমিশন গাড়ি সেভ হয়েছে ✓")}};
window.delDeal=id=>{if(confirm("হ্যাঁ, মুছে ফেলুন?")){S.deals=S.deals.filter(d=>d.id!==id);save();closeSheet();render()}};
window.openCpay=(dir,id="")=>{const p=id?S.cpay.find(x=>x.id===id):null;dir=p?p.direction:dir;const t=totals();
 openSheet(p?"কমিশনের টাকা বদলান":dir==="in"?"কমিশনে টাকা পেলাম":"কমিশনে টাকা দিলাম",`
 <div class="cornbox">এই টাকা শুধু কমিশনের আলাদা খাতায় উঠবে — সাধারণ কেনা-বেচার খাতায় মিশবে না।</div>
 <div class="toggle" id="dirT"><button data-v="in" class="${dir==="in"?"on":""}">টাকা পেলাম</button><button data-v="out" class="${dir==="out"?"on":""}">টাকা দিলাম</button></div>
 <form id="cf" style="display:grid;gap:16px">
 <div><label>তারিখ</label><input name="date" type="date" value="${p?p.date:today()}" required></div>
 <div><label id="cpLabel">${dir==="in"?"কার কাছ থেকে টাকা পেলেন (ক্রেতা)":"কাকে টাকা দিলেন (বিক্রেতা)"}</label>
 <input name="party" id="cpParty" list="parties" required value="${esc(p?.party||"")}">${partyList()}<div id="cpBal" class="dim" style="margin-top:6px"></div></div>
 <div><label>টাকার পরিমাণ</label><input name="amount" type="number" step="any" required value="${p?p.amount:""}" style="font-weight:800;font-size:20px"></div>
 <div><label>টাকা কীভাবে</label><div class="toggle" id="cpMethod"><button type="button" data-v="cash" class="${(p?.method||"cash")==="cash"?"on":""}">নগদ</button><button type="button" data-v="bank" class="${p?.method==="bank"?"on":""}">ব্যাংক</button></div></div>
 <div><label>নোট (ঐচ্ছিক)</label><input name="note" placeholder="যেমন: কোন গাড়ির বাকি শোধ" value="${esc(p?.note||"")}"></div>
 <button class="btn accent">${p?"বদলে সেভ করুন":"কমিশনের খাতায় সেভ করুন"}</button></form>
 ${p?`<button style="color:var(--red);font-weight:700" onclick="delCpay('${p.id}')">এই টাকার হিসাব মুছে ফেলুন</button>`:""}`);
 let method=p?.method||"cash";
 const bal=()=>{const n=$("#cpParty").value,v=t.cdue[n];$("#cpBal").textContent=n&&v!==undefined?`কমিশনের খাতায় এখন বাকি: ${v>0?"পাবেন "+money(v):v<0?"দিতে হবে "+money(-v):"শোধ"}`:""};
 $("#cpParty").oninput=bal;bal();
 $$("#dirT button").forEach(b=>b.onclick=()=>openCpay(b.dataset.v,id));
 $$("#cpMethod button").forEach(b=>b.onclick=()=>{method=b.dataset.v;$$("#cpMethod button").forEach(x=>x.classList.toggle("on",x===b))});
 $("#cf").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  const rec={id:p?p.id:uid(),date:f.date,party:f.party,direction:dir,amount:+f.amount,method,note:f.note};
  ensureParty(rec.party);if(p)S.cpay=S.cpay.map(x=>x.id===p.id?rec:x);else S.cpay.push(rec);
  save();closeSheet();tab="commission";render();toast("সেভ হয়েছে ✓")}};
window.delCpay=id=>{if(confirm("হ্যাঁ, মুছে ফেলুন?")){S.cpay=S.cpay.filter(p=>p.id!==id);save();closeSheet();render()}};
window.setOrderDir=d=>{orderDir=d;render()};window.setOrderStatus=s=>{orderStatus=s;render()};
function ordersView(){const t=totals();let list=S.orders.filter(o=>o.direction===orderDir);
 if(orderStatus==="open")list=list.filter(o=>o.status==="pending"||o.status==="confirmed");
 else if(orderStatus!=="all")list=list.filter(o=>o.status===orderStatus);
 const st={pending:"অপেক্ষমাণ",confirmed:"নিশ্চিত",done:"সম্পন্ন",cancelled:"বাতিল"};
 return `${sec("অর্ডার")}<div class="grid2"><button class="btn accent" style="border-radius:24px" onclick="openOrder('received')">অর্ডার নিলাম</button>
 <button class="btn cornb" style="border-radius:24px" onclick="openOrder('placed')">অর্ডার দিলাম</button></div>
 <div class="toggle" style="margin-top:12px"><button class="${orderDir==="received"?"on":""}" onclick="setOrderDir('received')">নেওয়া অর্ডার (বেচার)</button>
 <button class="${orderDir==="placed"?"on":""}" onclick="setOrderDir('placed')">দেওয়া অর্ডার (কেনার)</button></div>
 <div class="chipsel" style="margin-top:12px">${[["open","চলমান"],["done","সম্পন্ন"],["cancelled","বাতিল"],["all","সব"]].map(([k,l])=>`<button class="${orderStatus===k?"on":""}" onclick="setOrderStatus('${k}')">${l}</button>`).join("")}</div>
 <div style="display:grid;gap:12px;margin-top:16px">${list.length?list.slice().reverse().map(o=>{const total=o.kg*o.rate,stock=t.stock[o.product]||0;
  return `<div class="card"><div style="display:flex;justify-content:space-between"><b style="font-size:18px">${esc(o.party)}</b><span class="badge">${st[o.status]||o.status}</span></div>
  <div>${esc(o.product)} ${bn(o.kg)} কেজি · দর ${money(o.rate)}/কেজি</div>
  <div class="dim">অর্ডার ${fmtDate(o.date)}${o.delivery?" · ডেলিভারি "+fmtDate(o.delivery):""}${o.note?" · "+esc(o.note):""}</div>
  <div>মোট <b>${money(total)}</b>${o.advance?` · অগ্রিম ${money(o.advance)} · <span class="neg">বাকি ${money(total-o.advance)}</span>`:""}</div>
  ${o.direction==="received"&&o.status!=="done"?`<div class="${stock>=o.kg?"pos":"neg"}" style="font-weight:600">${stock>=o.kg?`গুদামে মজুদ আছে ${bn(stock)} কেজি — ডেলিভারি দেওয়া যাবে`:`গুদামে মজুদ মাত্র ${bn(stock)} কেজি — অর্ডারের চেয়ে ${bn(o.kg-stock)} কেজি কম`}</div>`:""}
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
  ${o.status==="pending"||o.status==="confirmed"?`<button class="btn accent" style="width:auto;padding:10px 16px" onclick="convertOrder('${o.id}')">${o.direction==="received"?"ডেলিভারি দিয়ে বেচায় তুলুন":"মাল পেয়ে কেনায় তুলুন"}</button>
  ${o.status==="pending"?`<button class="soft" style="border-radius:12px;padding:10px 16px" onclick="setStatus('${o.id}','confirmed')">নিশ্চিত করুন</button>`:""}
  <button class="soft" style="border-radius:12px;padding:10px 16px" onclick="openOrder('${o.direction}','${o.id}')">বদলান</button>
  <button class="redsoft" style="border-radius:12px;padding:10px 16px" onclick="setStatus('${o.id}','cancelled')">বাতিল</button>`:""}
  ${o.status==="cancelled"?`<button class="soft" style="border-radius:12px;padding:10px 16px" onclick="setStatus('${o.id}','pending')">আবার চালু করুন</button>`:""}
  </div></div>`}).join(""):`<div class="card">${orderDir==="received"?"এখনো কোনো অর্ডার নেওয়া হয়নি।":"এখনো কোনো অর্ডার দেওয়া হয়নি।"}</div>`}</div>`}
window.setStatus=(id,s)=>{S.orders.find(o=>o.id===id).status=s;save();render()};
window.convertOrder=id=>{const o=S.orders.find(x=>x.id===id);if(!o||o.status==="done")return;o.status="done";
 S.entries.push({id:uid(),date:today(),type:o.direction==="received"?"sale":"purchase",party:o.party,product:o.product,kg:+o.kg,rate:+o.rate,amount:o.kg*o.rate,paid:+o.advance||0,method:o.method||"cash",note:"অর্ডার থেকে"});
 save();render();toast("হিসাবে তোলা হয়েছে ✓")};
window.openOrder=(dir,id="")=>{const o=id?S.orders.find(x=>x.id===id):null;dir=o?o.direction:dir;const t=totals();
 openSheet(o?"অর্ডার বদলান":dir==="received"?"অর্ডার নিলাম":"অর্ডার দিলাম",`
 <div class="toggle"><button class="${dir==="received"?"on":""}" onclick="openOrder('received','${id}')">অর্ডার নিলাম (বেচার)</button>
 <button class="${dir==="placed"?"on":""}" onclick="openOrder('placed','${id}')">অর্ডার দিলাম (কেনার)</button></div>
 <form id="of" style="display:grid;gap:16px">
 <div><label>${dir==="received"?"কার কাছ থেকে অর্ডার পেলেন (ক্রেতা)":"কাকে অর্ডার দিলেন (বিক্রেতা)"}</label>
 <input name="party" list="parties" required value="${esc(o?.party||"")}">${partyList()}</div>
 <div><label>মোবাইল (ঐচ্ছিক)</label><input name="phone" type="tel"></div>
 <div><label>পণ্য</label><select name="product" id="oProd">${S.products.map(p=>`<option ${p.name===(o?.product||"ভুট্টা")?"selected":""}>${esc(p.name)}</option>`).join("")}</select>
 <div id="oStock" class="dim" style="margin-top:6px"></div></div>
 <div class="fgrid2"><div><label>পরিমাণ (কেজি)</label><input name="kg" id="oKg" type="number" step="any" required value="${o?o.kg:""}"></div>
 <div><label>দর (টাকা/কেজি)</label><input name="rate" id="oRate" type="number" step="any" required value="${o?o.rate:""}"></div></div>
 <div><label>মোট টাকা</label><input id="oTotal" type="number" step="any" style="font-weight:800;font-size:20px"></div>
 <div><label>অগ্রিম কত ${dir==="received"?"পেলেন":"দিলেন"} (না থাকলে খালি রাখুন)</label><input name="advance" id="oAdv" type="number" step="any" value="${o?o.advance:""}"><div id="oDue"></div></div>
 <div><label>অগ্রিম কীভাবে</label><div class="toggle" id="oMethod"><button type="button" data-v="cash" class="on">নগদ</button><button type="button" data-v="bank">ব্যাংক</button></div></div>
 <div class="fgrid2"><div><label>অর্ডারের তারিখ</label><input name="date" type="date" value="${o?o.date:today()}"></div>
 <div><label>ডেলিভারির তারিখ (ঐচ্ছিক)</label><input name="delivery" type="date" value="${o?o.delivery||"":""}"></div></div>
 <div><label>নোট (ঐচ্ছিক)</label><input name="note" placeholder="যেমন: গুদামে পৌঁছে দিতে হবে" value="${esc(o?.note||"")}"></div>
 <button class="btn accent">${o?"বদলে সেভ করুন":"অর্ডার সেভ করুন"}</button></form>
 ${o?`<button style="color:var(--red);font-weight:700" onclick="delOrder('${o.id}')">এই অর্ডার মুছে ফেলুন</button>`:""}`);
 let method="cash";
 const calc=()=>{const total=(+$("#oKg").value||0)*(+$("#oRate").value||0);$("#oTotal").value=total?total.toFixed(2):"";
  $("#oStock").textContent=dir==="received"?`গুদামে মজুদ ${bn(t.stock[$("#oProd").value]||0)} কেজি`:"";
  const adv=+$("#oAdv").value||0;$("#oDue").innerHTML=total?`ডেলিভারির সময় বাকি থাকবে <b>${money(total-adv)}</b>`:""};
 ["oKg","oRate","oAdv"].forEach(i=>$("#"+i).oninput=calc);$("#oProd").onchange=calc;calc();
 $$("#oMethod button").forEach(b=>b.onclick=()=>{method=b.dataset.v;$$("#oMethod button").forEach(x=>x.classList.toggle("on",x===b))});
 $("#of").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  const rec={id:o?o.id:uid(),direction:dir,status:o?o.status:"pending",party:f.party,product:f.product,kg:+f.kg,rate:+f.rate,advance:+f.advance||0,method,date:f.date,delivery:f.delivery,note:f.note};
  ensureParty(rec.party,f.phone);if(o)S.orders=S.orders.map(x=>x.id===o.id?rec:x);else S.orders.push(rec);
  save();closeSheet();tab="orders";orderDir=dir;render();toast("অর্ডার সেভ হয়েছে ✓")}};
window.delOrder=id=>{if(confirm("হ্যাঁ, মুছে ফেলুন?")){S.orders=S.orders.filter(o=>o.id!==id);save();closeSheet();render()}};
function khataView(){const t=totals();
 const pawna=Object.values(t.due).filter(v=>v>0).reduce((a,b)=>a+b,0),dena=-Object.values(t.due).filter(v=>v<0).reduce((a,b)=>a+b,0);
 const cp=Object.values(t.cdue).filter(v=>v>0).reduce((a,b)=>a+b,0),cd=-Object.values(t.cdue).filter(v=>v<0).reduce((a,b)=>a+b,0);
 return `${sec("সাধারণ খাতা — কেনা-বেচার বাকি")}
 <button class="cornbox" style="width:100%;text-align:left" onclick="go('commission')"><b>কমিশনের খাতা আলাদা</b><br>কমিশনে পাওনা ${money(cp)} · দেনা ${money(cd)} — এই খাতায় মেশে না · দেখুন →</button>
 <input placeholder="নাম খুঁজুন" style="margin-top:12px" oninput="filterList(this,'kList')">
 <div class="grid2" style="margin:12px 0"><div class="card" style="background:var(--green-soft)"><span class="dim">সাধারণ খাতায় মোট পাওনা</span><br><b class="pos" style="font-size:24px">${money(pawna)}</b></div>
 <div class="card" style="background:var(--red-soft)"><span class="dim">সাধারণ খাতায় মোট দেনা</span><br><b class="neg" style="font-size:24px">${money(dena)}</b></div></div>
 <div class="list" id="kList">${partyRows(t.due,"general")||'<div class="row">সাধারণ খাতায় এখনো বাকি নেই। কমিশনের নাম এখানে মেশে না।</div>'}</div>`}
window.openParty=(name,ledger)=>{const t=totals(),v=(ledger==="commission"?t.cdue:t.due)[name]||0;
 const other=(ledger==="commission"?t.due:t.cdue)[name]||0,phone=S.parties.find(p=>p.name===name)?.phone||"";
 const hist=ledger==="commission"
  ?[...S.deals.filter(d=>d.seller===name||d.buyer===name).map(d=>dealRow(d)),...S.cpay.filter(p=>p.party===name).map(cpayRow)]
  :S.entries.filter(e=>e.party===name).slice().reverse().map(entryRow);
 openSheet(`${name} — ${ledger==="commission"?"কমিশনের খাতা":"সাধারণ খাতা"}`,`
 <div class="card" style="text-align:center"><small style="font-weight:700">${ledger==="commission"?"কমিশনের খাতায় বাকি":"সাধারণ খাতায় (কেনা-বেচা) বাকি"}</small>
 <div style="font-size:30px;font-weight:800" class="${v>0?"pos":v<0?"neg":"pos"}">${v>0?"তাঁর কাছে পাবেন "+money(v):v<0?"ওনাকে দিতে হবে "+money(-v):"হিসাব শোধ, বাকি নেই"}</div>
 ${other?`<div class="dim">${ledger==="commission"?"সাধারণ খাতায়":"কমিশনের খাতায়"} আলাদা বাকি: ${other>0?"পাবেন "+money(other):"দিতে হবে "+money(-other)} — দুই খাতা মেশে না</div>`:""}
 ${phone?`<a href="tel:${esc(phone)}" style="color:var(--accent);font-weight:700">📞 ${esc(phone)}</a>`:""}</div>
 <div class="grid2">${ledger==="commission"
  ?`<button class="btn accent" style="padding:14px" onclick="openCpay('in')">কমিশনে টাকা পেলাম</button><button class="btn cornb" style="padding:14px" onclick="openCpay('out')">কমিশনে টাকা দিলাম</button>`
  :`<button class="btn accent" style="padding:14px" onclick="openEntry('payment_in')">টাকা পেলাম</button><button class="btn whiteb" style="padding:14px" onclick="openEntry('payment_out')">টাকা দিলাম</button>
    <button class="btn whiteb" style="padding:14px" onclick="openEntry('purchase')">তাঁর কাছ থেকে কেনা</button><button class="btn whiteb" style="padding:14px" onclick="openEntry('sale')">তাঁর কাছে বেচা</button>`}</div>
 <h3 style="margin:0">${ledger==="commission"?"কমিশনের লেনদেন":"লেনদেনের হিসাব"}</h3>
 <div class="list">${hist.length?hist.join(""):'<div class="row">এখনো কোনো লেনদেন নেই।</div>'}</div>
 <form id="partyEdit" style="display:grid;gap:10px"><div><label>নাম</label><input name="name" value="${esc(name)}"></div>
 <div><label>মোবাইল নম্বর</label><input name="phone" value="${esc(phone)}"></div><button class="btn accent" style="padding:12px">নাম/নম্বর সেভ করুন</button></form>`);
 $("#partyEdit").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  const p=S.parties.find(x=>x.name===name);if(p){p.name=f.name;p.phone=f.phone}
  S.entries.forEach(x=>{if(x.party===name)x.party=f.name});S.cpay.forEach(x=>{if(x.party===name)x.party=f.name});
  S.deals.forEach(x=>{if(x.seller===name)x.seller=f.name;if(x.buyer===name)x.buyer=f.name});
  S.orders.forEach(x=>{if(x.party===name)x.party=f.name});save();closeSheet();render();toast("সেভ হয়েছে ✓")}};
window.setHistFilter=f=>{histFilter=f;render()};
function hisabView(){return `${sec("সব হিসাব")}
 <input id="hSearch" placeholder="নাম, পণ্য, নোট বা তারিখ খুঁজুন" oninput="renderHist()">
 <div style="display:flex;gap:10px;align-items:end;margin-top:12px"><div style="flex:1"><label>তারিখ দিয়ে খুঁজুন</label><input id="hDate" type="date" onchange="renderHist()"></div>
 <button class="whiteb" style="border-radius:12px;padding:12px 16px" onclick="document.getElementById('hDate').value='';renderHist()">সব তারিখ দেখুন</button></div>
 <div class="chipsel" style="margin-top:12px">${[["all","সব"],["commission","কমিশন ব্যবসা"],["purchase","কেনা"],["sale","বেচা"],["payment","টাকা লেনদেন"],["expense","খরচ"],["capital","মূলধন যোগ/বের"],["bank","ব্যাংক"]]
 .map(([k,l])=>`<button class="${histFilter===k?"on":""}" onclick="setHistFilter('${k}')">${l}</button>`).join("")}</div>
 <div id="histList" style="margin-top:8px"></div>`}
window.renderHist=()=>{const el=$("#histList");if(!el)return;const q=($("#hSearch")?.value||"").trim(),date=$("#hDate")?.value||"";
 let rows=allRows().filter(r=>{
  if(date&&r.date!==date)return false;
  if(histFilter==="commission"&&r.kind!=="commission")return false;
  if(["purchase","sale","expense"].includes(histFilter)&&r.kind!==histFilter)return false;
  if(histFilter==="payment"&&!["payment_in","payment_out"].includes(r.kind))return false;
  if(histFilter==="capital"&&!["capital_in","capital_out"].includes(r.kind))return false;
  if(histFilter==="bank"&&!["bank_deposit","bank_withdraw"].includes(r.kind))return false;
  return true});
 if(q)rows=rows.filter(r=>r.html().includes(q)||r.date.includes(q));
 const byDate={};rows.forEach(r=>{(byDate[r.date]=byDate[r.date]||[]).push(r)});
 el.innerHTML=(date?`<div class="cornbox" style="margin:12px 0"><b>${fmtDate(date)} · মোট ${bn(rows.length)}টি লেনদেন</b>
  <button class="printpill" style="float:right" onclick="openDay('${date}')">এই দিনের প্রিন্ট / ডাউনলোড</button></div>`:"")+
 (rows.length?Object.entries(byDate).sort().reverse().map(([d,rs])=>`<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px">
  <b class="dim">${fmtDate(d)}</b><button class="printpill" onclick="openDay('${d}')">দিনের প্রিন্ট</button></div>
  <div class="list">${rs.map(r=>r.html()).join("")}</div>`).join("")
 :'<div class="card" style="margin-top:12px">কোনো হিসাব পাওয়া যায়নি।</div>')};
function insightView(){const pr=profitFor(period),t=totals();
 const labels={day:"আজকের",week:"এই সপ্তাহের",month:"এই মাসের",year:"এই বছরের"};
 const buy=S.entries.filter(e=>e.type==="purchase"&&inPeriod(e.date,period)).reduce((s,e)=>s+(+e.amount||0),0);
 const expCat={};S.entries.filter(e=>e.type==="expense"&&inPeriod(e.date,period)).forEach(e=>expCat[e.category||"অন্যান্য"]=(expCat[e.category||"অন্যান্য"]||0)+(+e.amount||0));
 const tg=S.targets,monthSale=S.entries.filter(e=>e.type==="sale"&&inPeriod(e.date,"month")).reduce((s,e)=>s+(+e.amount||0),0);
 const yearSale=S.entries.filter(e=>e.type==="sale"&&inPeriod(e.date,"year")).reduce((s,e)=>s+(+e.amount||0),0);
 const tbar=(label,cur,target)=>target>0?`<div class="card" style="margin-top:10px"><div style="display:flex;justify-content:space-between"><b>${label}</b><span class="dim">${money(cur)} / ${money(target)}</span></div>
  <div class="bar" style="margin:10px 0"><i style="width:${Math.min(100,cur/target*100)}%"></i></div>
  <span class="dim">${bn(Math.round(cur/target*100))}% হয়েছে${cur<target?" · আর বাকি "+money(target-cur):" · টার্গেট পূরণ হয়েছে"}</span></div></div></div>`:"";
 return `${sec("ইনসাইট — লাভ হচ্ছে, না ক্ষতি?")}${periodToggle(period,"setPeriod")}
 <div style="margin-top:12px;border-radius:24px;padding:20px;text-align:center;color:#fff;background:${pr.total>=0?"var(--accent)":"var(--red)"}">
 <div>${labels[period]} লাভ/ক্ষতি (আনুমানিক)</div><div style="font-size:48px;font-weight:800">${money(pr.total)}</div>
 <div>বেচা ${money(pr.sale)} · কেনা ${money(buy)} · খরচ ${money(pr.exp)}</div></div>
 ${pr.cp?`<button class="cornbox" style="width:100%;text-align:left;margin-top:12px;border:1px solid var(--corn)" onclick="go('commission')">
 <b>কমিশন ব্যবসা</b> — উপরের লাভে যোগ আছে, মজুদে নেই · লাভ/ক্ষতি <b>${money(pr.cp)}</b></button>`:""}
 ${chartCard("গত ১২ মাসের আপ-ডাউন",monthlyProfit())}
 ${Object.keys(expCat).length?`${sec(labels[period]+" খরচের ধরন অনুযায়ী")}<div class="list">
  ${Object.entries(expCat).map(([c,v])=>`<div class="row"><span class="grow t">${esc(c)}</span><b>${money(v)}</b></div>`).join("")}
  <div class="row"><span class="grow t">মোট খরচ</span><b class="neg">${money(pr.exp)}</b></div></div>`:""}
 ${sec("টার্গেটের অগ্রগতি",`<a href="#" onclick="openSettings();return false">টার্গেট বসান</a>`)}
 ${tbar("এই মাসের বিক্রি",monthSale,tg.ms)}${tbar("এই মাসের লাভ",profitFor("month").total,tg.mp)}
 ${tbar("এই বছরের বিক্রি",yearSale,tg.ys)}${tbar("এই বছরের লাভ",profitFor("year").total,tg.yp)}
 ${!(tg.ms||tg.mp||tg.ys||tg.yp)?'<div class="card">টার্গেট বসালে এখানে অগ্রগতি দেখা যাবে।</div>':""}
 ${sec("পণ্য অনুযায়ী মজুদ ও গড় দর")}<div class="list">${S.products.map(p=>`<div class="row"><span class="grow t">${esc(p.name)}</span>
 <span style="text-align:right"><b class="pos">${bn(t.stock[p.name]||0)} ${esc(p.unit||"কেজি")}</b><br><small class="dim">${t.avgRate[p.name]?"গড় কেনা "+money(t.avgRate[p.name])+"/"+esc(p.unit||"কেজি"):"এখনো কেনা হয়নি"}</small></span></div>`).join("")}</div>`}
function productsView(){const t=totals();return `${sec("পণ্য ও মজুদ")}
 <div style="display:grid;gap:12px">${S.products.map(p=>`<div class="prod">${(p.photo||({"ভুট্টা":"img/bhutta.jpg","ধান":"img/dhan.jpg","গম":"img/gom.jpg","সরিষা":"img/sorisha.jpg"}[p.name]))?`<img class="ph" style="height:160px" src="${p.photo||({"ভুট্টা":"img/bhutta.jpg","ধান":"img/dhan.jpg","গম":"img/gom.jpg","সরিষা":"img/sorisha.jpg"}[p.name])}">`:`<div class="ph" style="height:160px">${esc(p.name[0]||"প")}</div>`}
 <div class="bd" style="display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:18px">${esc(p.name)}</b>
 <div>মজুদ <b class="pos">${bn(t.stock[p.name]||0)} ${esc(p.unit||"কেজি")}</b>${t.avgRate[p.name]?" · গড় কেনা দর "+money(t.avgRate[p.name])+"/"+esc(p.unit||"কেজি"):""}</div></div>
 <button class="soft" style="border-radius:999px;padding:8px 16px" onclick="openProduct('${p.id}')">বদলান</button></div></div>`).join("")}</div>
 <div class="card" style="margin-top:16px"><b>নতুন পণ্য যোগ করুন</b>
 <form id="newProdForm" style="display:grid;gap:12px;margin-top:12px"><div class="fgrid2">
 <div><label>নাম</label><input name="name" required placeholder="যেমন: ভুট্টা"></div>
 <div><label>একক</label><select name="unit">${["কেজি","মন","বস্তা","পিস","লিটার"].map(u=>`<option>${u}</option>`).join("")}</select></div></div>
 <div><label>পণ্যের ছবি (ঐচ্ছিক)</label><div id="npPrev"></div>
 <label class="btn soft" style="padding:12px">ছবি যোগ করুন<input type="file" accept="image/*" hidden onchange="readImg(this,'npPrev')"></label></div>
 <button class="btn accent" style="padding:14px">পণ্য যোগ করুন</button></form></div>`}
window.openProduct=id=>{const p=S.products.find(x=>x.id===id);let photo=p.photo||"";window._setImg=v=>photo=v;
 openSheet("পণ্য বদলান",`<form id="pf" style="display:grid;gap:14px">
 <div class="fgrid2"><div><label>পণ্যের নাম</label><input name="name" value="${esc(p.name)}" required></div>
 <div><label>একক</label><select name="unit">${["কেজি","মন","বস্তা","পিস","লিটার"].map(u=>`<option ${u===p.unit?"selected":""}>${u}</option>`).join("")}</select></div></div>
 <div><label>পণ্যের ছবি</label><div id="pPrev">${photo?`<img src="${photo}" style="width:100%;height:128px;object-fit:cover;border-radius:16px">`:""}</div>
 <label class="btn soft" style="padding:12px">${photo?"অন্য ছবি দিন":"ছবি যোগ করুন"}<input type="file" accept="image/*" hidden onchange="readImg(this,'pPrev')"></label>
 ${photo?`<button type="button" class="btn redsoft" style="padding:12px;margin-top:8px" onclick="window._setImg('');document.getElementById('pPrev').innerHTML=''">ছবি সরিয়ে ফেলুন</button>`:""}</div>
 <button class="btn accent">সেভ করুন</button></form>
 <button class="btn redsoft" onclick="delProduct('${p.id}')">পণ্য মুছুন</button>`);
 $("#pf").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),old=p.name;
  p.name=f.name;p.unit=f.unit;p.photo=photo;
  if(old!==f.name){S.entries.forEach(x=>{if(x.product===old)x.product=f.name});S.deals.forEach(x=>{if(x.product===old)x.product=f.name});S.orders.forEach(x=>{if(x.product===old)x.product=f.name})}
  save();closeSheet();render();toast("সেভ হয়েছে ✓")}};
window.delProduct=id=>{const p=S.products.find(x=>x.id===id);
 if(S.entries.some(e=>e.product===p.name))return toast("এই পণ্যের হিসাব আছে, মোছা যাবে না");
 if(confirm("পণ্য মুছে ফেলুন?")){S.products=S.products.filter(x=>x.id!==id);save();closeSheet();render()}};
window.openSettings=()=>{openSheet("শুরুর মূলধন, টার্গেট ও পাসওয়ার্ড",`
 <p class="dim" style="margin:0">শুরুর টাকা আর বিক্রি/লাভের টার্গেট এখানে বসান।</p>
 <form id="sf" style="display:grid;gap:14px">
 <div><label>শুরুর নগদ টাকা</label><input name="cash" type="number" step="any" placeholder="০" value="${S.opening.cash||""}"></div>
 <div><label>শুরুর ব্যাংকের টাকা</label><input name="bank" type="number" step="any" placeholder="০" value="${S.opening.bank||""}"></div>
 <div class="fgrid2"><div><label>মাসিক বিক্রির টার্গেট</label><input name="ms" type="number" step="any" placeholder="০" value="${S.targets.ms||""}"></div>
 <div><label>মাসিক লাভের টার্গেট</label><input name="mp" type="number" step="any" placeholder="০" value="${S.targets.mp||""}"></div>
 <div><label>বাৎসরিক বিক্রির টার্গেট</label><input name="ys" type="number" step="any" placeholder="০" value="${S.targets.ys||""}"></div>
 <div><label>বাৎসরিক লাভের টার্গেট</label><input name="yp" type="number" step="any" placeholder="০" value="${S.targets.yp||""}"></div></div>
 <button class="btn accent">সেভ করুন</button></form>
 <div style="border-top:1px solid var(--border);padding-top:16px"><b style="font-size:18px">পাসওয়ার্ড বদলান</b>
 <p class="dim">নতুন পাসওয়ার্ড বসালে পরেরবার থেকে ওটা দিয়েই ঢুকতে হবে।</p>
 <form id="pwf" style="display:grid;gap:12px">
 <div><label>নতুন পাসওয়ার্ড</label><div class="pwwrap"><input name="pw" type="password" placeholder="••••" required><button type="button" class="pillbtn" onclick="togglePw(this)">দেখুন</button></div></div>
 <div><label>নতুন পাসওয়ার্ডটা আবার লিখুন</label><div class="pwwrap"><input name="pw2" type="password" placeholder="••••" required><button type="button" class="pillbtn" onclick="togglePw(this)">দেখুন</button></div></div>
 <div id="pwMsg"></div><button class="btn whiteb" style="border:2px solid var(--accent);color:var(--accent)">পাসওয়ার্ড বদলান</button></form></div>`);
 $("#sf").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  S.opening={cash:+f.cash||0,bank:+f.bank||0};S.targets={ms:+f.ms||0,mp:+f.mp||0,ys:+f.ys||0,yp:+f.yp||0};
  save();closeSheet();render();toast("সেভ হয়েছে ✓")};
 $("#pwf").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
  if(f.get("pw").length<6)return $("#pwMsg").innerHTML='<div class="err">পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে</div>';
  if(f.get("pw")!==f.get("pw2"))return $("#pwMsg").innerHTML='<div class="err">দুইবারের পাসওয়ার্ড মিলছে না, আবার লিখুন</div>';
  try{await sb("/auth/v1/user",{method:"PUT",body:JSON.stringify({password:f.get("pw")})});
   $("#pwMsg").innerHTML='<div class="calcbox">পাসওয়ার্ড বদলে গেছে ✓ পরেরবার থেকে নতুন পাসওয়ার্ড দিয়ে ঢুকবেন।</div>'}
  catch(err){$("#pwMsg").innerHTML=`<div class="err">বদলানো যায়নি: ${esc(err.message)}</div>`}}};
window.openCalc=target=>{calcTarget=target||null;let expr="";
 openSheet("ক্যালকুলেটর",`<div class="calc-disp"><div class="expr" id="cExpr">০</div>
 <div style="border-top:1px solid #ffffff40;margin-top:10px;padding-top:10px;display:flex;justify-content:space-between;align-items:center">
 <span class="badge" style="background:#e8a812;color:#2a1d00">উত্তর</span><span class="ans" id="cAns">—</span></div></div>
 <div class="keys" id="keys"></div>
 ${calcTarget?`<button class="btn accent" id="cUse">এই ফলাফল মোট টাকায় বসান</button>`:""}`);
 const keys=["মুছুন","⌫","%","÷","৭","৮","৯","×","৪","৫","৬","−","১","২","৩","+","০","০০",".","="];
 const toBn=s=>s.replace(/[0-9]/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
 const evaluate=()=>{try{const js=expr.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/%/g,"/100");
   if(!/^[0-9+\-*/.() ]+$/.test(js)||!js)return null;const v=Function('"use strict";return('+js+')')();
   return isFinite(v)?Math.round(v*100)/100:null}catch(e){return null}};
 const draw=()=>{$("#cExpr").textContent=expr?toBn(expr):"০";const v=evaluate();$("#cAns").textContent=v===null?"—":bn(v);
  const u=$("#cUse");if(u){u.disabled=v===null;u.textContent=v===null?"এই ফলাফল মোট টাকায় বসান":`এই ফলাফল মোট টাকায় বসান (উত্তর ${bn(v)})`}};
 $("#keys").innerHTML=keys.map(k=>`<button class="${k==="মুছুন"?"del":["÷","×","−","+"].includes(k)?"op":k==="="?"eqb":""}" data-k="${k}">${k}</button>`).join("");
 $$("#keys button").forEach(b=>b.onclick=()=>{const k=b.dataset.k;
  if(k==="মুছুন")expr="";else if(k==="⌫")expr=expr.slice(0,-1);
  else if(k==="="){const v=evaluate();if(v!==null)expr=String(v)}
  else expr+=k.replace(/[০-৯]/g,d=>"০১২৩৪৫৬৭৮৯".indexOf(d));draw()});
 const u=$("#cUse");if(u)u.onclick=()=>{const v=evaluate();closeSheet();
  const el=document.getElementById(calcTarget);if(el&&v!==null){el.value=v;el.dispatchEvent(new Event("input"))}};
 draw()};
function receiptHTML(e){const due=(+e.amount||0)-(+e.paid||0);
 return `<div class="receipt" id="receiptBox">
 <div style="background:#14532d;color:#fff;margin:-20px -20px 14px;padding:18px;border-bottom:4px solid #e8a812">
 <div style="font-size:26px;font-weight:800">বাপ্পী এন্টারপ্রাইজ</div>
 <div>ধান, গম, ভুট্টা, সরিষা ইত্যাদির<br>সাধারণ ব্যবসায়ী ও কমিশন এজেন্ট</div>
 <div>গনিরহাট, পীরগঞ্জ, ঠাকুরগাঁও</div><div>প্রোঃ মোঃ হামিদুর রহমান</div>
 <div>হামিদুর: 01744-864335</div><div>বাপ্পী: 01315-663119</div>
 <div style="color:#ffd34d;font-weight:800;font-size:20px;margin-top:8px">${e.type==="sale"?"বিক্রয় রসিদ":"ক্রয় রসিদ"}</div></div>
 <div style="display:flex;justify-content:space-between"><span>রসিদ নং ${bn(e.receiptNo||S.receiptNo)}</span><span>${fmtDate(e.date)}</span></div>
 <table><tr><td>নাম</td><td><b>${esc(e.party||"-")}</b></td></tr>
 <tr><td>পণ্য</td><td>${esc(e.product||"-")}</td></tr>
 <tr><td>পরিমাণ</td><td>${bn(e.kg)} কেজি</td></tr>
 ${e.rate?`<tr><td>দর</td><td>${money(e.rate)}/কেজি</td></tr>`:""}
 <tr><td>মোট টাকা</td><td><b>${money(e.amount)}</b></td></tr>
 <tr><td>পরিশোধ ${e.type==="sale"?"পেয়েছি":"দিয়েছি"} (${e.method==="bank"?"ব্যাংক":"নগদ"})</td><td>${money(e.paid)}</td></tr>
 <tr><td>বাকি</td><td style="color:${due>0?"#c0392b":"inherit"}"><b>${due>0?money(due):"বাকি নেই"}</b></td></tr>
 ${e.note?`<tr><td>নোট</td><td>${esc(e.note)}</td></tr>`:""}</table>
 <p style="margin:14px 0 0">ধন্যবাদ</p></div>`}
window.openReceipt=id=>{let e=id==="test"?{type:"sale",party:"টেস্ট কাস্টমার",product:"ভুট্টা",kg:40,rate:25,amount:1000,paid:1000,date:today(),method:"cash",receiptNo:0}
 :S.entries.find(x=>x.id===id);if(!e)return;
 if(id!=="test"&&!e.receiptNo){e.receiptNo=S.receiptNo++;save()}
 openSheet(id==="test"?"প্রিন্টার টেস্ট — টেস্ট রসিদ প্রিন্ট করুন":"রসিদ প্রিন্ট করুন",`
 ${receiptHTML(e)}
 <button class="btn accent noprint" onclick="window.print()">প্রিন্ট করুন</button>
 <div class="grid2 noprint"><button class="btn whiteb" onclick="downloadReceipt('${id}')">রসিদ ছবি ডাউনলোড</button>
 <button class="btn whiteb" onclick="shareReceipt('${id}')">শেয়ার / প্রিন্টার অ্যাপে পাঠান</button></div>
 <p class="dim noprint" style="font-size:14px">ব্লুটুথ প্রিন্টারের জন্য RawBT জাতীয় প্রিন্টার অ্যাপে শেয়ার করুন, অথবা ছবি ডাউনলোড করে প্রিন্ট করুন।</p>`);
 window._receiptEntry=e};
function receiptCanvas(e){const c=document.createElement("canvas");c.width=720;c.height=980;const x=c.getContext("2d");
 x.fillStyle="#fff";x.fillRect(0,0,720,980);x.fillStyle="#14532d";x.fillRect(0,0,720,300);
 x.fillStyle="#e8a812";x.fillRect(0,300,720,8);x.textAlign="center";x.fillStyle="#fff";
 x.font="800 52px 'Noto Sans Bengali',sans-serif";x.fillText("বাপ্পী এন্টারপ্রাইজ",360,70);
 x.font="30px 'Noto Sans Bengali',sans-serif";
 ["ধান, গম, ভুট্টা, সরিষা ইত্যাদির","সাধারণ ব্যবসায়ী ও কমিশন এজেন্ট","গনিরহাট, পীরগঞ্জ, ঠাকুরগাঁও","প্রোঃ মোঃ হামিদুর রহমান","হামিদুর: 01744-864335 · বাপ্পী: 01315-663119"]
 .forEach((l,i)=>x.fillText(l,360,118+i*38));
 x.fillStyle="#10231a";x.font="700 36px 'Noto Sans Bengali',sans-serif";
 x.fillText(e.type==="sale"?"বিক্রয় রসিদ":"ক্রয় রসিদ",360,365);
 x.font="30px 'Noto Sans Bengali',sans-serif";x.textAlign="left";
 const rows=[["নাম",e.party||"-"],["পণ্য",e.product||"-"],["পরিমাণ",bn(e.kg)+" কেজি"],["মোট টাকা",money(e.amount)],
 ["পরিশোধ",money(e.paid)],["বাকি",(+e.amount-+e.paid)>0?money(+e.amount-+e.paid):"বাকি নেই"],["তারিখ",fmtDate(e.date)]];
 rows.forEach((r,i)=>{x.fillText(r[0],60,440+i*62);x.textAlign="right";x.fillText(String(r[1]),660,440+i*62);x.textAlign="left";
  x.strokeStyle="#ccc";x.setLineDash([6,6]);x.beginPath();x.moveTo(60,458+i*62);x.lineTo(660,458+i*62);x.stroke()});
 x.textAlign="center";x.fillText("ধন্যবাদ",360,920);return c}
window.downloadReceipt=id=>{const e=window._receiptEntry;receiptCanvas(e).toBlob(b=>{const a=document.createElement("a");
 a.href=URL.createObjectURL(b);a.download=`bappy-enterprise-receipt-${id}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})};
window.shareReceipt=async id=>{const e=window._receiptEntry;
 receiptCanvas(e).toBlob(async b=>{const file=new File([b],`receipt-${id}.png`,{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"রসিদ"})}catch(err){}}
  else downloadReceipt(id)})};
window.openDay=date=>{const rows=allRows().filter(r=>r.date===date);
 openSheet("দিনের লেনদেন প্রিন্ট করুন",`<p class="dim" style="margin:0">${fmtDate(date)} · মোট ${bn(rows.length)}টি লেনদেন</p>
 ${dayCard(date)}<div class="list">${rows.length?rows.map(r=>r.html()).join(""):'<div class="row">কোনো লেনদেন নেই।</div>'}</div>
 <button class="btn accent noprint" onclick="window.print()">প্রিন্ট / PDF ডাউনলোড</button>`)};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js?v=16").then(r=>r.update()).catch(()=>{});
(async()=>{const h=new URLSearchParams(location.hash.slice(1));if(h.get("access_token")){token=h.get("access_token");localStorage.setItem("be_token",token);history.replaceState(null,"",location.pathname);try{user=await sb("/auth/v1/user");await syncPull();render();const pw=prompt("নতুন পাসওয়ার্ড দিন");if(pw){await sb("/auth/v1/user",{method:"PUT",body:JSON.stringify({password:pw})});alert("পাসওয়ার্ড বদলে গেছে")}return}catch(e){}}if(CFG&&token){try{user=await sb("/auth/v1/user");await syncPull()}catch(e){token="";localStorage.removeItem("be_token")}}
 render()})();
