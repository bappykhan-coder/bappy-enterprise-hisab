"use strict";
const CFG=window.APP_CONFIG||null;
const $=s=>document.querySelector(s), fmt=n=>Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const today=()=>new Date().toISOString().slice(0,10), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let S=JSON.parse(localStorage.getItem("be_state")||"null")||{products:["ভুট্টা","ধান","গম","সরিষা"].map(name=>({id:uid(),name})),parties:[],entries:[],orders:[],deals:[],cpay:[],receiptNo:1,opening:{cash:0,bank:0}};
let tab="home",user=null,token=localStorage.getItem("be_token")||"";
const saveLocal=()=>localStorage.setItem("be_state",JSON.stringify(S));
async function sb(path,opt={}){const r=await fetch(CFG.supabaseUrl+path,{...opt,headers:{apikey:CFG.supabaseAnonKey,Authorization:"Bearer "+(token||CFG.supabaseAnonKey),"Content-Type":"application/json",Prefer:"return=representation",...(opt.headers||{})}});if(!r.ok)throw new Error(await r.text());return r.status===204?null:r.json()}
async function syncPull(){if(!CFG||!token)return;const rows=await sb("/rest/v1/app_state?select=data");if(rows[0]){S=rows[0].data;saveLocal()}}
let syncTimer;function save(){saveLocal();if(!CFG||!token)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>sb("/rest/v1/app_state",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({owner_id:user.id,data:S,updated_at:new Date().toISOString()})}).catch(e=>alert("সিঙ্ক হয়নি: "+e.message)),400)}
async function login(e){e.preventDefault();const f=new FormData(e.target);
 if(!CFG){alert("ডেমো মোড: config.js বসালে আসল লগইন চালু হবে");return}
 try{const r=await sb("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:f.get("email"),password:f.get("password")})});token=r.access_token;user=r.user;localStorage.setItem("be_token",token);await syncPull();render()}catch(err){alert("লগইন হয়নি")}}
function authRender(){$("#authBox").innerHTML=CFG?(token?`<button onclick="logout()">লগআউট</button>`:`<form onsubmit="login(event)"><input name="email" type="email" placeholder="ইমেইল" required> <input name="password" type="password" placeholder="পাসওয়ার্ড" required> <button class="primary">লগইন</button></form>`):"<b>ডেমো মোড</b> (এই ডিভাইসেই ডেটা)"}
window.logout=()=>{token="";user=null;localStorage.removeItem("be_token");render()};
const tabs=[["home","হোম"],["entry","কেনা-বেচা"],["khata","খাতা"],["stock","স্টক"],["orders","অর্ডার"],["commission","কমিশন"],["insight","ইনসাইট"],["history","ইতিহাস"]];
function totals(){let cash=+S.opening.cash,bank=+S.opening.bank,capital=0,sales=0,purchases=0,expense=0;const stock={},due={};
 const move=(e,amt)=>{if(e.method==="bank")bank+=amt;else cash+=amt};
 for(const e of S.entries){const a=+e.amount||0,paid=+e.paid||0;
  if(e.type==="purchase"){purchases+=a;stock[e.product]=(stock[e.product]||0)+(+e.kg||0);move(e,-paid);if(e.party)due[e.party]=(due[e.party]||0)-(a-paid)}
  if(e.type==="sale"){sales+=a;stock[e.product]=(stock[e.product]||0)-(+e.kg||0);move(e,paid);if(e.party)due[e.party]=(due[e.party]||0)+(a-paid)}
  if(e.type==="payment_in"){move(e,a);if(e.party)due[e.party]=(due[e.party]||0)-a}
  if(e.type==="payment_out"){move(e,-a);if(e.party)due[e.party]=(due[e.party]||0)+a}
  if(e.type==="expense"){expense+=a;move(e,-a)}
  if(e.type==="bank_deposit"){cash-=a;bank+=a} if(e.type==="bank_withdraw"){bank-=a;cash+=a}
  if(e.type==="capital_in"){capital+=a;move(e,a)} if(e.type==="capital_out"){capital-=a;move(e,-a)}}
 let cprofit=0;const cdue={};
 for(const d of S.deals){const buy=d.kg*d.buyRate,sell=d.kg*d.sellRate;cprofit+=sell-buy;
  if(d.seller)cdue[d.seller]=(cdue[d.seller]||0)-(buy-(+d.sellerPaid||0));
  if(d.buyer)cdue[d.buyer]=(cdue[d.buyer]||0)+(sell-(+d.buyerPaid||0));cash+=(+d.buyerPaid||0)-(+d.sellerPaid||0)}
 for(const p of S.cpay){const a=+p.amount||0;if(p.direction==="in"){cash+=a;cdue[p.party]=(cdue[p.party]||0)-a}else{cash-=a;cdue[p.party]=(cdue[p.party]||0)+a}}
 return{cash,bank,capital,sales,purchases,expense,stock,due,cprofit,cdue,profit:sales-purchases-expense+cprofit}}
const card=(t,v)=>`<div class="card"><div>${t}</div><div class="big">৳ ${fmt(v)}</div></div>`;
const opts=(arr,sel="")=>arr.map(x=>`<option ${x===sel?"selected":""}>${x}</option>`).join("");
function render(){authRender();$("#tabs").innerHTML=tabs.map(([k,t])=>`<button class="${tab===k?"on":""}" onclick="go('${k}')">${t}</button>`).join("");
 ({home,entry,khata,stock:stockView,orders,commission,insight,history}[tab])()}
window.go=k=>{tab=k;render()};
function home(){const t=totals();$("#app").innerHTML=`<div class="grid">${card("হাতে নগদ",t.cash)}${card("ব্যাংক",t.bank)}${card("মোট মূলধন",t.capital)}${card("মোট বিক্রি",t.sales)}${card("মোট কেনা",t.purchases)}${card("খরচ",t.expense)}${card("লাভ (আনুমানিক)",t.profit)}${card("কমিশন লাভ",t.cprofit)}</div>
 <form class="card" onsubmit="setOpening(event)"><label>শুরুর নগদ<input name="cash" type="number" step="any" value="${S.opening.cash}"></label><label>শুরুর ব্যাংক<input name="bank" type="number" step="any" value="${S.opening.bank}"></label><button class="primary">সেভ</button></form>`}
window.setOpening=e=>{e.preventDefault();const f=new FormData(e.target);S.opening={cash:+f.get("cash"),bank:+f.get("bank")};save();render()};
function entry(){const names=S.parties.map(p=>p.name),prods=S.products.map(p=>p.name);
 $("#app").innerHTML=`<h2>কেনা-বেচা / হিসাব যোগ</h2><form class="card" onsubmit="addEntry(event)">
 <label>তারিখ<input name="date" type="date" value="${today()}"></label>
 <label>ধরন<select name="type" id="etype" onchange="calc()"><option value="purchase">কেনা</option><option value="sale">বেচা</option><option value="payment_in">টাকা পেলাম</option><option value="payment_out">টাকা দিলাম</option><option value="expense">খরচ</option><option value="bank_deposit">ব্যাংকে জমা</option><option value="bank_withdraw">ব্যাংক থেকে তোলা</option><option value="capital_in">মূলধনে টাকা যোগ</option><option value="capital_out">মূলধন থেকে টাকা বের</option></select></label>
 <label>পণ্য<select name="product">${opts(prods,"ভুট্টা")}</select></label>
 <label>নাম (ক্রেতা/বিক্রেতা)<input name="party" list="parties"><datalist id="parties">${opts(names)}</datalist></label>
 <label>পরিমাণ<input name="qty" id="qty" type="number" step="any" value="0" oninput="calc()"></label>
 <label>একক<select name="unit" id="unit" onchange="calc()"><option value="kg">কেজি</option><option value="mon">মন</option><option value="bosta">বস্তা</option></select></label>
 <label>দর (প্রতি মন)<input name="rate" id="rate" type="number" step="any" value="0" oninput="calc()"></label>
 <label>মোট টাকা<input name="amount" id="amount" type="number" step="any"></label>
 <label>পরিশোধ<input name="paid" type="number" step="any" value="0"></label>
 <label>মাধ্যম<select name="method"><option value="cash">নগদ</option><option value="bank">ব্যাংক</option></select></label>
 <label>খরচের খাত<select name="category"><option></option>${opts(["বস্তা","লেবার","গাড়ি ভাড়া","প্রোডাক্টের দাম","হাটে জমা","খাওয়ার খরচ","অতিরিক্ত"])}</select></label>
 <label>গাড়ি নম্বর<input name="vehicle"></label><label>নোট<input name="note"></label>
 <button class="primary">যোগ করো</button></form>
 <p id="calcNote"></p>${entryTable(S.entries.slice().reverse())}`;calc()}
window.calc=()=>{const q=+$("#qty")?.value||0,r=+$("#rate")?.value||0,u=$("#unit")?.value,type=$("#etype")?.value;if(!$("#amount"))return;
 // কেনা: মন=৪১কেজি নেওয়া, টাকা ৪০কেজির; বস্তা=৮২/৮০। বেচা: মন=৪০, বস্তা=৮০।
 let kg=u==="mon"?q*(type==="purchase"?41:40):u==="bosta"?q*(type==="purchase"?82:80):q;
 let payKg=type==="purchase"?kg*40/41:kg;const amount=payKg/40*r;
 if(r)$("#amount").value=amount.toFixed(2);
 $("#calcNote").textContent=`স্টকে যাবে/কমবে ${fmt(kg)} কেজি, টাকা হিসাব হবে ${fmt(payKg)} কেজির (${fmt(payKg/40)} মন × দর)`};
window.addEntry=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const q=+f.qty||0;
 f.kg=f.unit==="mon"?q*(f.type==="purchase"?41:40):f.unit==="bosta"?q*(f.type==="purchase"?82:80):q;
 f.id=uid();S.entries.push(f);if(f.party&&!S.parties.some(p=>p.name===f.party))S.parties.push({id:uid(),name:f.party});save();render()};
const typeBn={purchase:"কেনা",sale:"বেচা",payment_in:"টাকা পেলাম",payment_out:"টাকা দিলাম",expense:"খরচ",bank_deposit:"ব্যাংকে জমা",bank_withdraw:"ব্যাংক থেকে তোলা",capital_in:"মূলধন যোগ",capital_out:"মূলধন বের"};
function entryTable(rows){return `<table><tr><th>তারিখ</th><th>ধরন</th><th>নাম/পণ্য</th><th>কেজি</th><th>মোট</th><th>পরিশোধ</th><th></th></tr>${rows.map(e=>`<tr><td>${e.date}</td><td>${typeBn[e.type]||e.type}</td><td>${e.party||""} ${e.product||""}</td><td>${fmt(e.kg)}</td><td>${fmt(e.amount)}</td><td>${fmt(e.paid)}</td><td><button onclick="receipt('${e.id}')">রশিদ</button> <button class="danger" onclick="delEntry('${e.id}')">মুছো</button></td></tr>`).join("")}</table>`}
window.delEntry=id=>{if(confirm("মুছে ফেলব?")){S.entries=S.entries.filter(e=>e.id!==id);save();render()}};
window.receipt=id=>{const e=S.entries.find(x=>x.id===id);const m=$("#modal");m.hidden=false;
 m.innerHTML=`<div class="receipt"><h2>বাপ্পী এন্টারপ্রাইজ</h2><p>ধান, গম, ভুট্টা, সরিষা ইত্যাদির সাধারণ ব্যবসায়ী ও কমিশন এজেন্ট<br>গনিরহাট, পীরগঞ্জ, ঠাকুরগাঁও<br>হামিদুর: 01744-864335<br>বাপ্পী: 01315-663119</p>
 <p>রশিদ নং ${S.receiptNo} | তারিখ ${e.date} | ${typeBn[e.type]}</p>
 <table><tr><td>নাম</td><td>${e.party||"-"}</td></tr><tr><td>পণ্য</td><td>${e.product||"-"}</td></tr><tr><td>পরিমাণ</td><td>${fmt(e.kg)} কেজি</td></tr><tr><td>মোট</td><td>৳ ${fmt(e.amount)}</td></tr><tr><td>পরিশোধ</td><td>৳ ${fmt(e.paid)}</td></tr><tr><td>বাকি</td><td>৳ ${fmt((+e.amount||0)-(+e.paid||0))}</td></tr></table>
 <button class="primary" onclick="window.print()">প্রিন্ট / PDF</button> <button onclick="closeModal()">বন্ধ</button></div>`;S.receiptNo++;save()};
window.closeModal=()=>{$("#modal").hidden=true};
function khata(){const t=totals();$("#app").innerHTML=`<h2>খাতা (বাকি)</h2><p>ধনাত্মক = পাবো, ঋণাত্মক = দিবো</p><table><tr><th>নাম</th><th>বাকি</th></tr>${Object.entries(t.due).map(([n,v])=>`<tr><td>${n}</td><td>${fmt(v)}</td></tr>`).join("")}</table>
 <form class="card" onsubmit="addParty(event)"><label>নতুন নাম<input name="name" required></label><label>ফোন<input name="phone"></label><button class="primary">যোগ</button></form>`}
window.addParty=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));S.parties.push({id:uid(),...f});save();render()};
function stockView(){const t=totals();$("#app").innerHTML=`<h2>গুদামের স্টক</h2><div class="grid">${S.products.map(p=>`<div class="card"><div>${p.name}</div><div class="big">${fmt(t.stock[p.name]||0)} কেজি</div><div>${fmt((t.stock[p.name]||0)/40)} মন</div></div>`).join("")}</div>
 <form class="card" onsubmit="addProduct(event)"><label>নতুন পণ্য<input name="name" required></label><button class="primary">যোগ</button></form>`}
window.addProduct=e=>{e.preventDefault();S.products.push({id:uid(),name:new FormData(e.target).get("name")});save();render()};
function orders(){$("#app").innerHTML=`<h2>অর্ডার</h2><form class="card" onsubmit="addOrder(event)">
 <label>তারিখ<input name="date" type="date" value="${today()}"></label><label>ধরন<select name="kind"><option value="received">ক্রেতার অর্ডার</option><option value="placed">সাপ্লায়ারকে অর্ডার</option></select></label>
 <label>নাম<input name="party" required></label><label>পণ্য<select name="product">${opts(S.products.map(p=>p.name))}</select></label>
 <label>কেজি<input name="kg" type="number" step="any"></label><label>দর/মন<input name="rate" type="number" step="any"></label>
 <label>অগ্রিম<input name="advance" type="number" step="any" value="0"></label><label>ডেলিভারি তারিখ<input name="delivery" type="date"></label>
 <button class="primary">যোগ</button></form>
 <table><tr><th>তারিখ</th><th>নাম</th><th>পণ্য</th><th>কেজি</th><th>অবস্থা</th><th></th></tr>
 ${S.orders.map(o=>`<tr><td>${o.date}</td><td>${o.party}</td><td>${o.product}</td><td>${fmt(o.kg)}</td><td>${o.status||"pending"}</td><td><button onclick="convertOrder('${o.id}')">হিসাবে নাও</button></td></tr>`).join("")}</table>`}
window.addOrder=e=>{e.preventDefault();S.orders.push({id:uid(),status:"pending",...Object.fromEntries(new FormData(e.target))});save();render()};
window.convertOrder=id=>{const o=S.orders.find(x=>x.id===id);o.status="done";
 S.entries.push({id:uid(),date:today(),type:o.kind==="received"?"sale":"purchase",party:o.party,product:o.product,kg:+o.kg,amount:(+o.kg/40)*(+o.rate||0),paid:+o.advance||0,method:"cash"});save();render()};
function commission(){const t=totals();$("#app").innerHTML=`<h2>কমিশন ব্যবসা (আলাদা খাতা)</h2><div class="grid">${card("কমিশন লাভ",t.cprofit)}</div>
 <form class="card" onsubmit="addDeal(event)"><label>তারিখ<input name="date" type="date" value="${today()}"></label>
 <label>বিক্রেতা<input name="seller" required></label><label>ক্রেতা<input name="buyer" required></label>
 <label>পণ্য<select name="product">${opts(S.products.map(p=>p.name))}</select></label><label>গাড়ি নম্বর<input name="vehicle"></label>
 <label>স্কেল ওজন (কেজি)<input name="kg" type="number" step="any" required></label>
 <label>কেনা দর/কেজি<input name="buyRate" type="number" step="any" required></label>
 <label>বেচা দর/কেজি<input name="sellRate" type="number" step="any" required></label>
 <label>বিক্রেতাকে দেওয়া<input name="sellerPaid" type="number" step="any" value="0"></label>
 <label>ক্রেতা থেকে পাওয়া<input name="buyerPaid" type="number" step="any" value="0"></label>
 <button class="primary">ডিল যোগ</button></form>
 <table><tr><th>তারিখ</th><th>বিক্রেতা→ক্রেতা</th><th>কেজি</th><th>লাভ</th></tr>
 ${S.deals.map(d=>`<tr><td>${d.date}</td><td>${d.seller}→${d.buyer}</td><td>${fmt(d.kg)}</td><td>${fmt(d.kg*(d.sellRate-d.buyRate))}</td></tr>`).join("")}</table>
 <h3>কমিশনের বাকি</h3><table><tr><th>নাম</th><th>বাকি</th></tr>${Object.entries(t.cdue).map(([n,v])=>`<tr><td>${n}</td><td>${fmt(v)}</td></tr>`).join("")}</table>
 <form class="card" onsubmit="addCpay(event)"><label>তারিখ<input name="date" type="date" value="${today()}"></label><label>নাম<input name="party" required></label>
 <label>ধরন<select name="direction"><option value="in">টাকা পেলাম</option><option value="out">টাকা দিলাম</option></select></label>
 <label>টাকা<input name="amount" type="number" step="any" required></label><button class="primary">যোগ</button></form>`}
window.addDeal=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));["kg","buyRate","sellRate","sellerPaid","buyerPaid"].forEach(k=>f[k]=+f[k]||0);S.deals.push({id:uid(),...f});save();render()};
window.addCpay=e=>{e.preventDefault();S.cpay.push({id:uid(),...Object.fromEntries(new FormData(e.target))});save();render()};
function insight(){const months={};for(const e of S.entries){const m=(e.date||"").slice(0,7);months[m]=months[m]||{sales:0,profit:0};
  if(e.type==="sale"){months[m].sales+=+e.amount||0;months[m].profit+=+e.amount||0} if(e.type==="purchase"||e.type==="expense")months[m].profit-=(+e.amount||0)}
 const rows=Object.entries(months).sort().slice(-12),max=Math.max(1,...rows.map(r=>Math.abs(r[1].profit)));
 $("#app").innerHTML=`<h2>ইনসাইট (শেষ ১২ মাস)</h2>${rows.length?rows.map(([m,v])=>`<div class="card">${m} বিক্রি ৳${fmt(v.sales)} লাভ ৳${fmt(v.profit)}<div style="height:16px;width:${Math.abs(v.profit)/max*100}%;background:${v.profit>=0?"#16a34a":"#dc2626"}"></div></div>`).join(""):"<div class='card'>হিসাব শূন্য — এন্ট্রি যোগ করলে গ্রাফ আসবে</div>"}`}
function history(){$("#app").innerHTML=`<h2>ইতিহাস</h2><input placeholder="তারিখ / নাম / পণ্য খুঁজো" oninput="filterHist(this.value)"><div id="hist">${entryTable(S.entries.slice().reverse())}</div>`}
window.filterHist=q=>{$("#hist").innerHTML=entryTable(S.entries.filter(e=>JSON.stringify(e).includes(q)).reverse())};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
(async()=>{if(CFG&&token){try{const u=await sb("/auth/v1/user");user=u;await syncPull()}catch{token=""}}render()})();
