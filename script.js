const STORAGE_KEY = "cuanly_transactions_v1";
const categories = {
  income: ["Penjualan","Modal usaha","Pendapatan lain","Pengembalian dana"],
  expense: ["Belanja stok","Bahan baku","Operasional","Gaji","Transportasi","Sewa","Tagihan","Peralatan","Pengeluaran lain"]
};
const $ = (id) => document.getElementById(id);
let transactions = loadTransactions();
let currentView = "home";
let toastTimer;

function loadTransactions(){
  try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(data) ? data : []; }
  catch { return []; }
}
function saveTransactions(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }
function rupiah(value){ return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(value)||0); }
function dateToday(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function formatDate(value){ if(!value)return "-"; return new Date(value+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}); }
function escapeHTML(value=""){ return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function showToast(message){ const el=$("toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2400); }
function getPeriodItems(){ if($("periodSelect").value==="all") return transactions; const now=new Date(); return transactions.filter(t=>{const d=new Date(t.date+"T00:00:00");return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();}); }
function totals(items){ return items.reduce((a,t)=>{a[t.type]+=Number(t.amount)||0;return a;},{income:0,expense:0}); }
function transactionMarkup(t,showActions=false){
  const isIn=t.type==="income";
  return `<tr><td><div class="transaction-name"><span class="transaction-symbol ${isIn?"symbol-income":"symbol-expense"}">${isIn?"↙":"↗"}</span>${escapeHTML(t.description)}</div></td><td>${escapeHTML(t.category)}</td><td>${formatDate(t.date)}</td>${showActions?`<td>${escapeHTML(t.note||"—")}</td>`:""}<td class="align-right ${isIn?"amount-income":"amount-expense"}">${isIn?"+":"−"} ${rupiah(t.amount)}</td>${showActions?`<td><div class="row-actions"><button class="row-action" data-edit="${t.id}">Edit</button><button class="row-action delete" data-delete="${t.id}">Hapus</button></div></td>`:""}</tr>`;
}
function renderHome(){
  const sums=totals(transactions), balance=sums.income-sums.expense, items=getPeriodItems(), p=totals(items), total=p.income+p.expense;
  $("currentBalance").textContent=rupiah(balance);
  $("incomeTotal").textContent=rupiah(p.income); $("expenseTotal").textContent=rupiah(p.expense);
  const inPct=total?p.income/total*100:0, outPct=total?p.expense/total*100:0;
  $("incomePercent").textContent=Math.round(inPct)+"%"; $("expensePercent").textContent=Math.round(outPct)+"%";
  $("incomeBar").style.width=inPct+"%"; $("expenseBar").style.width=outPct+"%";
  $("chartIncome").textContent=rupiah(p.income); $("chartExpense").textContent=rupiah(p.expense);
  $("stackIncome").style.width=inPct+"%"; $("stackExpense").style.width=outPct+"%";
  $("incomeShare").textContent=Math.round(inPct)+"% kas masuk"; $("expenseShare").textContent=Math.round(outPct)+"% kas keluar";
  $("chartPeriod").textContent=$("periodSelect").value==="all"?"Semua waktu":"Bulan ini";
  const latest=[...transactions].sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt).slice(0,5);
  $("recentRows").innerHTML=latest.map(t=>transactionMarkup(t)).join("");
  $("recentEmpty").classList.toggle("show",latest.length===0);
}
function renderTransactions(){
  const query=$("searchInput").value.trim().toLowerCase(), type=$("typeFilter").value, category=$("categoryFilter").value;
  const items=[...transactions].filter(t=>(type==="all"||t.type===type)&&(category==="all"||t.category===category)&&(`${t.description} ${t.category} ${t.note||""}`).toLowerCase().includes(query)).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
  $("allRows").innerHTML=items.map(t=>transactionMarkup(t,true)).join("");
  $("allEmpty").classList.toggle("show",items.length===0);
}
function renderReport(){
  const sums=totals(transactions), net=sums.income-sums.expense;
  $("reportIncome").textContent=rupiah(sums.income); $("reportExpense").textContent=rupiah(sums.expense); $("reportNet").textContent=rupiah(net);
  $("reportNet").className=net>=0?"green-text":"red-text";
  const grouped={}; transactions.forEach(t=>{const key=`${t.type}|${t.category}`;grouped[key]=(grouped[key]||0)+Number(t.amount);});
  const entries=Object.entries(grouped).sort((a,b)=>b[1]-a[1]), max=Math.max(1,...entries.map(x=>x[1]));
  $("categoryReport").innerHTML=entries.map(([key,value])=>{const [type,cat]=key.split("|");return `<div class="category-line"><span>${type==="income"?"Kas masuk":"Kas keluar"} · ${escapeHTML(cat)}</span><b class="${type==="income"?"green-text":"red-text"}">${rupiah(value)}</b><div class="category-bar"><i style="width:${value/max*100}%;background:${type==="income"?"#18bd8b":"#f07880"}"></i></div></div>`;}).join("");
  $("reportEmpty").classList.toggle("show",entries.length===0);
}
function renderAll(){renderHome();renderTransactions();renderReport();}
function setView(view){
  currentView=view;
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));
  $(`${view}Page`).classList.add("active-page");
  document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $("pageTitle").textContent=({home:"Beranda",transactions:"Semua Transaksi",reports:"Laporan"})[view];
  $("floatingAdd").style.display=view==="reports"?"none":"grid";
  window.scrollTo({top:0,behavior:"smooth"});
}
function fillCategories(type,selected){
  const list=categories[type]; $("category").innerHTML=list.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  if(selected&&list.includes(selected)) $("category").value=selected;
}
function updateCategoryFilter(){
  const current=$("categoryFilter").value;
  const all=[...new Set(transactions.map(t=>t.category))].sort();
  $("categoryFilter").innerHTML='<option value="all">Semua kategori</option>'+all.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  if(all.includes(current)) $("categoryFilter").value=current;
}
function setModalType(type){
  $("transactionType").value=type;
  document.querySelectorAll("[data-modal-type]").forEach(b=>{b.classList.remove("selected-income","selected-expense");if(b.dataset.modalType===type)b.classList.add(type==="income"?"selected-income":"selected-expense");});
  fillCategories(type);
}
function openModal(type="income",transaction=null){
  $("transactionForm").reset(); $("editId").value=""; $("date").value=dateToday(); $("modalTitle").textContent=transaction?"Edit catatan":"Tambah catatan"; $("saveButton").textContent=transaction?"Simpan Perubahan":"Simpan Catatan";
  setModalType(transaction?.type||type);
  if(transaction){$("editId").value=transaction.id;$("amount").value=transaction.amount;$("date").value=transaction.date;$("description").value=transaction.description;$("note").value=transaction.note||"";fillCategories(transaction.type,transaction.category);}
  $("transactionModal").classList.add("open"); $("transactionModal").setAttribute("aria-hidden","false"); setTimeout(()=>$("amount").focus(),80);
}
function closeModal(){$("transactionModal").classList.remove("open");$("transactionModal").setAttribute("aria-hidden","true");}
function exportPDF(){
  if(!transactions.length){showToast("Belum ada transaksi untuk dibuatkan PDF.");return;}
  const previousView=currentView;
  setView("reports");
  // Let the report view update before opening the browser print dialog.
  window.setTimeout(()=>{
    window.print();
    if(previousView!=="reports") setView(previousView);
  },180);
}

function deleteTransaction(id){
  const item=transactions.find(t=>t.id===id); if(!item)return;
  if(!confirm(`Hapus catatan "${item.description}"?`))return;
  transactions=transactions.filter(t=>t.id!==id);saveTransactions();updateCategoryFilter();renderAll();showToast("Catatan berhasil dihapus.");
}

$("todayLabel").textContent=new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
$("date").value=dateToday(); fillCategories("income"); renderAll();
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.goto)));
$("periodSelect").addEventListener("change",renderHome);
["searchInput","typeFilter","categoryFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",renderTransactions));
document.querySelectorAll("[data-modal-type]").forEach(b=>b.addEventListener("click",()=>setModalType(b.dataset.modalType)));
$("floatingAdd").addEventListener("click",()=>openModal());
$("addDesktop").addEventListener("click",()=>openModal());
$("addTransactionPage").addEventListener("click",()=>openModal());
$("emptyAdd").addEventListener("click",()=>openModal());
document.querySelectorAll(".quick-action").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.type)));
["closeModal","cancelModal"].forEach(id=>$(id).addEventListener("click",closeModal));
$("transactionModal").addEventListener("click",e=>{if(e.target===$("transactionModal"))closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
$("transactionForm").addEventListener("submit",e=>{
  e.preventDefault();
  const amount=Number($("amount").value);
  if(!Number.isFinite(amount)||amount<=0){showToast("Masukkan jumlah yang valid.");return;}
  const editId=$("editId").value;
  const old=transactions.find(t=>t.id===editId);
  const item={id:editId||`${Date.now()}-${Math.random().toString(16).slice(2)}`,type:$("transactionType").value,amount,category:$("category").value,date:$("date").value,description:$("description").value.trim(),note:$("note").value.trim(),createdAt:old?.createdAt||Date.now()};
  if(!item.description||!item.date){showToast("Lengkapi nama transaksi dan tanggal.");return;}
  if(old)transactions=transactions.map(t=>t.id===editId?item:t);else transactions.push(item);
  saveTransactions();updateCategoryFilter();renderAll();closeModal();showToast(old?"Catatan berhasil diperbarui.":"Catatan berhasil disimpan.");
});
$("allRows").addEventListener("click",e=>{
  const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
  if(edit){const t=transactions.find(x=>x.id===edit.dataset.edit);if(t)openModal(t.type,t);}
  if(del)deleteTransaction(del.dataset.delete);
});
$("exportTop").addEventListener("click",exportPDF);$("exportReport").addEventListener("click",exportPDF);

// Theme preference is saved on this browser.
function applyTheme(theme){
  const dark=theme==="dark";
  document.body.classList.toggle("dark-theme",dark);
  $("themeToggle").textContent=dark?"☀":"☾";
  $("themeToggle").title=dark?"Gunakan mode terang":"Gunakan mode gelap";
  $("themeToggle").setAttribute("aria-label",dark?"Gunakan mode terang":"Gunakan mode gelap");
}
const savedTheme=localStorage.getItem("cuanly_theme")||"light";
applyTheme(savedTheme);
$("themeToggle").addEventListener("click",()=>{
  const next=document.body.classList.contains("dark-theme")?"light":"dark";
  localStorage.setItem("cuanly_theme",next);
  applyTheme(next);
  showToast(next==="dark"?"Mode gelap aktif.":"Mode terang aktif.");
});
