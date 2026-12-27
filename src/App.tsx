import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, ReceiptText, FileText, Package, Users, BarChart3, Settings as SettingsIcon,
  Plus, Search, Pencil, Trash2, X, Check, AlertTriangle, IndianRupee,
  Minus, Eye, Store, Save, ArrowRight, LogOut, Wallet, TrendingUp, Sparkles,
  Banknote, Smartphone, CreditCard, Landmark, CalendarDays, MoreHorizontal,
  UserPlus, PackagePlus, Boxes, ChevronRight, CircleAlert,
  Truck, ClipboardList, ShieldCheck, NotebookText, CircleDollarSign, HandCoins
} from "lucide-react";

type Product = { id:string; name:string; sku:string; category:string; purchase:number; price:number; gst:number; stock:number; unit:string };
type Customer = { id:string; name:string; phone:string; email:string; address:string; gstin:string };
type Line = { productId:string; name:string; qty:number; price:number; gst:number; discount:number; amount:number; gstAmt:number };
type Invoice = { id:string; number:string; date:string; customerId:string; customerName:string; phone:string; items:Line[];
  subtotal:number; discountAmt:number; gstTotal:number; total:number; paid:number; balance:number; status:string; method:string };
type Shop = { shopName:string; owner:string; phone:string; address:string; gstin:string; prefix:string;
  bankName?:string; accountNo?:string; ifsc?:string; upiId?:string };
type Supplier = { id:string; name:string; phone:string; gstin:string; address:string };
type Purchase = { id:string; date:string; supplierId:string; supplierName:string; productId:string; productName:string; qty:number; rate:number; total:number };
type Expense = { id:string; date:string; category:string; note:string; amount:number; method:string };
type Staff = { id:string; name:string; phone:string; role:string };
type Payment = { id:string; date:string; customerId:string; customerName:string; amount:number; method:string; note:string };
type Activity = { id:string; date:string; action:string; detail:string };

const inr = (n:number) => "₹" + Math.round(n).toLocaleString("en-IN");
const inr2 = (n:number) => "₹" + n.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const todayStr = (offset=0) => { const d=new Date(); d.setDate(d.getDate()-offset); return d.toISOString().slice(0,10); };
const fmtDate = (s:string) => new Date(s+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});

function words(n:number):string{
  const a=["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"];
  const b=["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
  const two=(x:number)=> x<20?a[x]:b[Math.floor(x/10)]+(x%10?" "+a[x%10]:"");
  const three=(x:number)=> (Math.floor(x/100)?a[Math.floor(x/100)]+" Hundred"+(x%100?" ":""):"")+(x%100?two(x%100):"");
  n=Math.round(n); if(!n) return "Zero Rupees Only";
  let out="";
  const cr=Math.floor(n/10000000); n%=10000000;
  const lk=Math.floor(n/100000); n%=100000;
  const th=Math.floor(n/1000); n%=1000;
  if(cr) out+=three(cr)+" Crore ";
  if(lk) out+=two(lk)+" Lakh ";
  if(th) out+=two(th)+" Thousand ";
  if(n) out+=three(n);
  return out.trim()+" Rupees Only";
}

const seedProducts: Product[] = [
  {id:"seed-p1",name:"Tata Salt 1kg",sku:"8904043901015",category:"Grocery",purchase:22,price:28,gst:0,stock:120,unit:"pkt"},
  {id:"seed-p2",name:"Aashirvaad Atta 10kg",sku:"8901725121016",category:"Grocery",purchase:380,price:445,gst:0,stock:34,unit:"bag"},
  {id:"seed-p3",name:"Amul Taaza Milk 500ml",sku:"8901262150114",category:"Dairy",purchase:24,price:27,gst:0,stock:8,unit:"pkt"},
  {id:"seed-p4",name:"Fortune Sunflower Oil 1L",sku:"8906007280018",category:"Grocery",purchase:128,price:149,gst:5,stock:56,unit:"btl"},
  {id:"seed-p5",name:"Maggi Noodles 12-pack",sku:"8901058002317",category:"Snacks",purchase:132,price:168,gst:18,stock:42,unit:"pack"},
  {id:"seed-p6",name:"Parle-G Biscuits 800g",sku:"8901719101014",category:"Snacks",purchase:72,price:90,gst:18,stock:65,unit:"pkt"},
  {id:"seed-p7",name:"Surf Excel 1kg",sku:"8901030865412",category:"Household",purchase:98,price:125,gst:18,stock:7,unit:"pkt"},
  {id:"seed-p8",name:"boAt Airdopes 141",sku:"8904130849012",category:"Electronics",purchase:899,price:1299,gst:18,stock:15,unit:"pc"},
  {id:"seed-p9",name:"Mi Power Bank 10000mAh",sku:"6934177720018",category:"Electronics",purchase:749,price:999,gst:18,stock:11,unit:"pc"},
  {id:"seed-p10",name:"LED Bulb 9W (Pack of 4)",sku:"8908001234567",category:"Electronics",purchase:240,price:349,gst:12,stock:28,unit:"pack"},
];
const seedCustomers: Customer[] = [
  {id:"seed-c1",name:"Ramesh Gupta",phone:"9811045678",email:"ramesh.gupta@gmail.com",address:"12, MG Road, Indore",gstin:"23ABCDE1234F1Z5"},
  {id:"seed-c2",name:"Priya Sharma",phone:"9926012345",email:"priya.sharma@yahoo.in",address:"Flat 4B, Vijay Nagar, Indore",gstin:""},
  {id:"seed-c3",name:"Hotel Annapurna",phone:"0731-2548890",email:"orders@hotelannapurna.in",address:"Station Road, Indore",gstin:"23AAKCH5678P1Z2"},
  {id:"seed-c4",name:"Suresh Patel",phone:"9425087654",email:"",address:"88, Palasia Square, Indore",gstin:""},
  {id:"seed-c5",name:"Kavita Verma",phone:"9827043210",email:"kavita.v@outlook.com",address:"21, Saket Nagar, Indore",gstin:""},
];
const defaultShop: Shop = { shopName:"Sharma General Store", owner:"Rajesh Sharma", phone:"98260 12345", address:"45, Nehru Market, Indore, MP 452001", gstin:"23AAJCS1234A1Z6", prefix:"INV",
  bankName:"State Bank of India", accountNo:"30123456789", ifsc:"SBIN0001234", upiId:"sharmastore@upi" };
const seedSuppliers: Supplier[] = [
  {id:"seed-s1",name:"Indore Wholesale Traders",phone:"0731-2401122",gstin:"23AAKFI1122A1Z3",address:"Siyaganj, Indore"},
  {id:"seed-s2",name:"Malwa Distributors",phone:"9826022334",gstin:"23AAECM4455B1Z7",address:"Pithampur Road, Indore"},
  {id:"seed-s3",name:"City Electronics Supply",phone:"9425011223",gstin:"",address:"MG Road, Indore"},
];
const seedStaff: Staff[] = [
  {id:"seed-st1",name:"Rajesh Sharma",phone:"9826012345",role:"Admin"},
  {id:"seed-st2",name:"Amit Verma",phone:"9926011223",role:"Manager"},
  {id:"seed-st3",name:"Neha Gupta",phone:"9827044556",role:"Cashier"},
];
const seedPurchases = (): Purchase[] => [
  {id:"seed-pur1",date:todayStr(4),supplierId:"seed-s1",supplierName:"Indore Wholesale Traders",productId:"seed-p2",productName:"Aashirvaad Atta 10kg",qty:20,rate:380,total:7600},
  {id:"seed-pur2",date:todayStr(2),supplierId:"seed-s2",supplierName:"Malwa Distributors",productId:"seed-p4",productName:"Fortune Sunflower Oil 1L",qty:24,rate:128,total:3072},
  {id:"seed-pur3",date:todayStr(1),supplierId:"seed-s3",supplierName:"City Electronics Supply",productId:"seed-p8",productName:"boAt Airdopes 141",qty:10,rate:899,total:8990},
];
const seedExpenses = (): Expense[] => [
  {id:"seed-e1",date:todayStr(3),category:"Rent (Kiraya)",note:"Dukaan ka kiraya",amount:12000,method:"Bank"},
  {id:"seed-e2",date:todayStr(2),category:"Bijli Bill",note:"",amount:1850,method:"UPI"},
  {id:"seed-e3",date:todayStr(0),category:"Transport",note:"Samaan lana",amount:600,method:"Cash"},
];

function buildInvoice(id:string,number:string,date:string,cust:Customer,picks:[string,number][],paidRatio:number,method:string):Invoice{
  const items:Line[] = picks.map(([pid,qty])=>{
    const p = seedProducts.find(x=>x.id===pid)!;
    const amount = p.price*qty; const gstAmt = amount*p.gst/100;
    return {productId:pid,name:p.name,qty,price:p.price,gst:p.gst,discount:0,amount,gstAmt};
  });
  const subtotal = items.reduce((s,i)=>s+i.amount,0);
  const gstTotal = items.reduce((s,i)=>s+i.gstAmt,0);
  const total = Math.round(subtotal+gstTotal);
  const paid = Math.round(total*paidRatio);
  return {id,number,date,customerId:cust.id,customerName:cust.name,phone:cust.phone,items,subtotal,discountAmt:0,gstTotal,total,paid,balance:total-paid,status:paid>=total?"Paid":paid>0?"Partial":"Due",method};
}
const seedInvoices: Invoice[] = [
  buildInvoice("seed-i1","INV-1001",todayStr(5),seedCustomers[0],[["seed-p2",2],["seed-p4",3],["seed-p1",5]],1,"UPI"),
  buildInvoice("seed-i2","INV-1002",todayStr(3),seedCustomers[2],[["seed-p5",10],["seed-p6",8],["seed-p7",4]],0.5,"Bank"),
  buildInvoice("seed-i3","INV-1003",todayStr(1),seedCustomers[1],[["seed-p8",1],["seed-p10",1]],1,"Card"),
  buildInvoice("seed-i4","INV-1004",todayStr(0),seedCustomers[3],[["seed-p4",2],["seed-p3",6],["seed-p6",4]],1,"Cash"),
  buildInvoice("seed-i5","INV-1005",todayStr(0),seedCustomers[4],[["seed-p9",1],["seed-p5",2]],0,"UPI"),
];

const dbKey=(c:string)=>"billing-"+c;
const readCol=(c:string):any[]=>{ try{ return JSON.parse(localStorage.getItem(dbKey(c))||"[]"); }catch{ return []; } };
const writeCol=(c:string,rows:any[])=>localStorage.setItem(dbKey(c),JSON.stringify(rows));
const listRecs=async(collection:string)=>readCol(collection);
const createRec=async(collection:string,value:any,key?:string)=>{ const rows=readCol(collection); if(key){ const ex=rows.find(r=>r.key===key); if(ex) return ex; } const rec={id:"id-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),key,value}; rows.push(rec); writeCol(collection,rows); return rec; };
const replaceRec=async(collection:string,id:string,value:any)=>{ writeCol(collection,readCol(collection).map(r=>r.id===id?{...r,value}:r)); return {id,value}; };
const deleteRec=async(collection:string,id:string)=>{ writeCol(collection,readCol(collection).filter(r=>r.id!==id)); return {deleted:true}; };
const stripId = (o:any)=>{ const {id,...rest}=o; return rest; };

const inputCls="w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm min-w-0 shadow-[inset_0_1px_2px_rgba(12,33,26,.04)]";
const labelCls="block text-xs font-bold uppercase tracking-wide text-[var(--muted)] mb-1.5";
const cardCls="rounded-3xl bg-[var(--surface)] border border-[var(--line)] shadow-[0_10px_30px_-22px_rgba(12,33,26,.55)]";
function Field({label,children}:{label:string;children:React.ReactNode}){
  return <label className="block min-w-0"><span className={labelCls}>{label}</span>{children}</label>;
}
function StatusPill({s}:{s:string}){
  const c = s==="Paid"?"bg-[var(--ok-soft)] text-[var(--ok)]":s==="Partial"?"bg-[var(--warn-soft)] text-[var(--warn)]":"bg-[var(--danger-soft)] text-[var(--danger)]";
  const dot = s==="Paid"?"bg-[var(--ok)]":s==="Partial"?"bg-[var(--warn)]":"bg-[var(--danger)]";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${c}`}><span className={`w-1.5 h-1.5 rounded-full ${dot}`}/>{s}</span>;
}
function SearchBox({value,onChange,placeholder}:{value:string;onChange:(v:string)=>void;placeholder:string}){
  return <div className="relative flex-1 min-w-[180px]">
    <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"/>
    <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className={inputCls+" pl-10 !rounded-2xl py-3"}/>
  </div>;
}
function Chip({active,onClick,children}:{active:boolean;onClick:()=>void;children:React.ReactNode}){
  return <button onClick={onClick} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold border ${active?"bg-[var(--ink)] text-white border-[var(--ink)] shadow-lg":"bg-white border-[var(--line)] hover:border-[var(--primary)]"}`}>{children}</button>;
}
function Empty({icon:Icon,text}:{icon:any;text:string}){
  return <div className="px-5 py-12 text-center">
    <span className="mx-auto grid place-items-center w-14 h-14 rounded-2xl bg-[var(--surface2)] text-[var(--muted)]"><Icon size={26}/></span>
    <p className="mt-3 text-sm font-medium text-[var(--muted)]">{text}</p>
  </div>;
}
function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:React.ReactNode}){
  return <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0c211a]/60 backdrop-blur-sm px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">
    <div className="min-h-full flex items-start sm:items-center justify-center py-4">
      <section className="anim-pop w-full max-w-2xl rounded-3xl bg-[var(--surface)] shadow-2xl p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          <button aria-label="Band karo" onClick={onClose} className="grid place-items-center w-9 h-9 rounded-full bg-[var(--surface2)]"><X size={18}/></button>
        </div>
        {children}
      </section>
    </div>
  </div>;
}

const NAV = [
  {id:"dashboard",label:"Dashboard",hindi:"Ghar",icon:LayoutDashboard},
  {id:"create",label:"Create Bill",hindi:"Naya Bill",icon:ReceiptText},
  {id:"invoices",label:"Invoices",hindi:"Saare Bill",icon:FileText},
  {id:"products",label:"Products",hindi:"Samaan",icon:Package},
  {id:"customers",label:"Customers",hindi:"Grahak",icon:Users},
  {id:"ledger",label:"Udhaar Ledger",hindi:"Khata",icon:NotebookText},
  {id:"suppliers",label:"Suppliers",hindi:"Purchase",icon:Truck},
  {id:"expenses",label:"Expenses",hindi:"Kharcha",icon:CircleDollarSign},
  {id:"staff",label:"Staff",hindi:"Team",icon:ShieldCheck},
  {id:"reports",label:"Reports",hindi:"Hisab",icon:BarChart3},
  {id:"activity",label:"Activity Log",hindi:"Kisne Kya Kiya",icon:ClipboardList},
  {id:"settings",label:"Settings",hindi:"Shop Info",icon:SettingsIcon},
] as const;
type View = typeof NAV[number]["id"];

function BillingApp(){
  const [view,setView]=useState<View>("dashboard");
  const [products,setProducts]=useState<Product[]>(seedProducts);
  const [customers,setCustomers]=useState<Customer[]>(seedCustomers);
  const [invoices,setInvoices]=useState<Invoice[]>(seedInvoices);
  const [suppliers,setSuppliers]=useState<Supplier[]>(seedSuppliers);
  const [purchases,setPurchases]=useState<Purchase[]>(seedPurchases());
  const [expenses,setExpenses]=useState<Expense[]>(seedExpenses());
  const [staff,setStaff]=useState<Staff[]>(seedStaff);
  const [payments,setPayments]=useState<Payment[]>([]);
  const [activities,setActivities]=useState<Activity[]>([]);
  const [shop,setShop]=useState<Shop>(defaultShop);
  const [shopRecId,setShopRecId]=useState<string|null>(null);
  const [online,setOnline]=useState<boolean|null>(null);
  const [toast,setToast]=useState<{msg:string;ok:boolean}|null>(null);
  const [busy,setBusy]=useState(false);
  const [openInvId,setOpenInvId]=useState<string|null>(null);
  const [justCreated,setJustCreated]=useState<string|null>(null);
  const [entered,setEntered]=useState(true);
  const [pendingAdd,setPendingAdd]=useState<"product"|"customer"|null>(null);
  const [moreOpen,setMoreOpen]=useState(false);
  const loadedRef=useRef(false);
  const toastTimer=useRef<number|undefined>(undefined);

  const flash=(msg:string,ok=true)=>{
    window.clearTimeout(toastTimer.current);
    setToast({msg,ok});
    toastTimer.current=window.setTimeout(()=>setToast(null),4200);
  };
  const go=(v:View)=>{ setView(v); setMoreOpen(false); window.scrollTo({top:0}); };

  useEffect(()=>{
    if(loadedRef.current) return; loadedRef.current=true;
    (async()=>{
      try{
        const [meta,prods,custs,invs,shops]=await Promise.all([
          listRecs("meta"),listRecs("products"),listRecs("customers"),listRecs("invoices"),listRecs("settings"),
        ]);
        if(meta.length===0 && prods.length===0 && custs.length===0 && invs.length===0){
          const pMap:Record<string,string>={}, cMap:Record<string,string>={};
          for(const p of seedProducts){ const r=await createRec("products",stripId(p),"seed-"+p.id); pMap[p.id]=r.id; }
          for(const c of seedCustomers){ const r=await createRec("customers",stripId(c),"seed-"+c.id); cMap[c.id]=r.id; }
          for(const inv of seedInvoices){
            const v={...stripId(inv),customerId:cMap[inv.customerId]||inv.customerId,
              items:inv.items.map(i=>({...i,productId:pMap[i.productId]||i.productId}))};
            await createRec("invoices",v,"seed-"+inv.id);
          }
          await createRec("settings",defaultShop,"seed-settings");
          await createRec("meta",{seeded:true},"seed-meta");
          const [p2,c2,i2,s2]=await Promise.all([listRecs("products"),listRecs("customers"),listRecs("invoices"),listRecs("settings")]);
          setProducts(p2.map(r=>({id:r.id,...r.value})));
          setCustomers(c2.map(r=>({id:r.id,...r.value})));
          setInvoices(i2.map(r=>({id:r.id,...r.value})));
          if(s2[0]){ setShop(s2[0].value); setShopRecId(s2[0].id); }
        }else{
          setProducts(prods.map(r=>({id:r.id,...r.value})));
          setCustomers(custs.map(r=>({id:r.id,...r.value})));
          setInvoices(invs.map(r=>({id:r.id,...r.value})));
          if(shops[0]){ setShop(shops[0].value); setShopRecId(shops[0].id); }
          if(meta.length===0) createRec("meta",{seeded:true},"seed-meta").catch(()=>{});
        }
        const [sups,purs,exps,stfs,pays,acts]=await Promise.all([
          listRecs("suppliers"),listRecs("purchases"),listRecs("expenses"),listRecs("staff"),listRecs("payments"),listRecs("activity")]);
        const hasV2=meta.some((m:any)=>m.value?.seeded2);
        if(!hasV2 && sups.length===0 && purs.length===0 && exps.length===0 && stfs.length===0){
          for(const s of seedSuppliers) await createRec("suppliers",stripId(s),"seed-"+s.id);
          for(const p of seedPurchases()) await createRec("purchases",stripId(p),"seed-"+p.id);
          for(const e of seedExpenses()) await createRec("expenses",stripId(e),"seed-"+e.id);
          for(const s of seedStaff) await createRec("staff",stripId(s),"seed-"+s.id);
          await createRec("meta",{seeded2:true},"seed-meta2");
          const [s2,p2,e2,t2]=await Promise.all([listRecs("suppliers"),listRecs("purchases"),listRecs("expenses"),listRecs("staff")]);
          setSuppliers(s2.map(r=>({id:r.id,...r.value})));
          setPurchases(p2.map(r=>({id:r.id,...r.value})));
          setExpenses(e2.map(r=>({id:r.id,...r.value})));
          setStaff(t2.map(r=>({id:r.id,...r.value})));
        }else{
          setSuppliers(sups.map(r=>({id:r.id,...r.value})));
          setPurchases(purs.map(r=>({id:r.id,...r.value})));
          setExpenses(exps.map(r=>({id:r.id,...r.value})));
          setStaff(stfs.map(r=>({id:r.id,...r.value})));
        }
        setPayments(pays.map(r=>({id:r.id,...r.value})));
        setActivities(acts.map(r=>({id:r.id,...r.value})).sort((a:any,b:any)=>b.date.localeCompare(a.date)));
        setOnline(true);
      }catch{
        setOnline(false);
      }
    })();
  },[]);

  async function persistCreate(collection:string,value:any):Promise<string>{
    if(!online) return "local-"+Date.now()+"-"+Math.random().toString(36).slice(2,7);
    const r=await createRec(collection,value);
    return r.id;
  }
  async function persistReplace(collection:string,id:string,value:any){
    if(online && !id.startsWith("seed-") && !id.startsWith("local-")) await replaceRec(collection,id,value);
  }
  async function persistDelete(collection:string,id:string){
    if(online && !id.startsWith("seed-") && !id.startsWith("local-")) await deleteRec(collection,id);
  }
  async function guard(fn:()=>Promise<void>){
    setBusy(true);
    try{ await fn(); }
    catch(e:any){ flash("Save nahi hua: "+(e?.message||"phir se try karo"),false); }
    finally{ setBusy(false); }
  }

  const logActivity=(action:string,detail:string)=>{
    const entry:Activity={id:"local-"+Date.now(),date:new Date().toISOString(),action,detail};
    setActivities(a=>[entry,...a]);
    if(online) createRec("activity",stripId(entry)).then(r=>setActivities(a=>a.map(x=>x.id===entry.id?{...entry,id:r.id}:x))).catch(()=>{});
  };

  const sortedInvoices=useMemo(()=>[...invoices].sort((a,b)=>b.date.localeCompare(a.date)||b.number.localeCompare(a.number)),[invoices]);
  const nextNumber=useMemo(()=>{
    let max=1000;
    invoices.forEach(i=>{ const m=i.number.match(/(\d+)$/); if(m) max=Math.max(max,parseInt(m[1])); });
    return `${shop.prefix||"INV"}-${max+1}`;
  },[invoices,shop.prefix]);
  const title = NAV.find(n=>n.id===view)!.label;
  const lowCount = products.filter(p=>p.stock<=10).length;
  const dueTotal = invoices.reduce((s,i)=>s+i.balance,0);

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip"
      style={{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",
        background:"radial-gradient(900px 420px at 85% -10%,#f7dfae 0%,transparent 55%),radial-gradient(700px 380px at -10% 20%,#cfe8da 0%,transparent 55%),var(--paper)"}}>
      {!entered
        ? <WelcomeScreen shop={shop} online={online} invoices={invoices} products={products}
            onEnter={(v)=>{setView(v);setEntered(true);}}/>
        : <div className="flex">
        <aside className="hidden md:flex w-[264px] shrink-0 flex-col text-[#e9e2d0] sticky self-start overflow-hidden"
          data-safe-area-sticky-top
          style={{top:"var(--safe-area-inset-top)",height:"calc(100dvh - var(--safe-area-inset-top))",
            background:"linear-gradient(175deg,#16402f 0%,var(--ink) 55%,#07150f 100%)"}}>
          <div aria-hidden className="blob absolute -right-20 -top-20 w-56 h-56 rounded-full bg-[var(--accent)]/20 blur-2xl"/>
          <div className="relative px-5 pt-6 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="grid place-items-center w-11 h-11 rounded-2xl text-white shrink-0 shadow-lg"
                style={{background:"linear-gradient(135deg,var(--accent2),var(--accent))"}}><Store size={22}/></span>
              <div className="min-w-0">
                <p className="font-display font-bold leading-tight truncate text-[17px]">{shop.shopName}</p>
                <p className="text-xs text-[#a9b3a4] truncate">{shop.owner} · Billing System</p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-white/[.07] border border-white/10 px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#a9b3a4]">Baki Due Paisa</p>
              <p className="font-display text-2xl font-bold text-[var(--accent2)]">{inr(dueTotal)}</p>
            </div>
          </div>
          <nav className="relative flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {NAV.map(n=>(
              <button key={n.id} onClick={()=>go(n.id)}
                className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold text-left ${view===n.id?"text-white shadow-lg":"hover:bg-white/10 text-[#d8dfd2]"}`}
                style={view===n.id?{background:"linear-gradient(90deg,var(--primary),#12936f)"}:{}}>
                <n.icon size={19}/>
                <span className="flex-1">{n.label} <span className="opacity-60 font-medium">· {n.hindi}</span></span>
                {n.id==="products" && lowCount>0 &&
                  <span className="rounded-full bg-[var(--accent)] text-white text-[11px] font-bold px-2 py-0.5">{lowCount}</span>}
                {view===n.id && <ChevronRight size={16} className="opacity-80"/>}
              </button>
            ))}
          </nav>
          <div className="relative px-3 pb-2">
            <button onClick={()=>setEntered(false)}
              className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold text-left hover:bg-white/10">
              <LogOut size={18}/> Logout
            </button>
          </div>
          <p className="relative px-5 py-4 text-xs leading-relaxed text-[#a9b3a4] border-t border-white/10">
            {online===null?"Connect ho raha hai…":online?"Sab changes is computer me save hote hain.":"Preview mode — changes yahan save nahi honge."}
          </p>
        </aside>

        <div className="flex-1 min-w-0">
          <header className="md:hidden sticky z-30 text-[#e9e2d0] shadow-lg"
            data-safe-area-sticky-top
            style={{top:"var(--safe-area-inset-top)",background:"linear-gradient(120deg,#16402f,var(--ink))"}}>
            <div className="flex items-center gap-2.5 px-4 py-3">
              <span className="grid place-items-center w-9 h-9 rounded-xl text-white shrink-0"
                style={{background:"linear-gradient(135deg,var(--accent2),var(--accent))"}}><Store size={18}/></span>
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold truncate leading-tight">{shop.shopName}</p>
                <p className="text-[11px] text-[#a9b3a4]">Due: {inr(dueTotal)}</p>
              </div>
              <button onClick={()=>setEntered(false)}
                className="shrink-0 flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-semibold">
                <LogOut size={15}/> Logout
              </button>
            </div>
          </header>

          <main key={view} className="anim-page mx-auto max-w-6xl px-4 sm:px-6 py-6 pb-28 md:pb-16">
            {view!=="dashboard" && (
              <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
                <div>
                  <h1 className="font-display text-[clamp(1.9rem,5vw,2.7rem)] font-bold leading-none">{title}</h1>
                  <p className="text-sm text-[var(--muted)] mt-1.5">{NAV.find(n=>n.id===view)!.hindi} · {shop.shopName}</p>
                </div>
                {view!=="create" && (
                  <button onClick={()=>go("create")}
                    className="flex items-center gap-2 rounded-2xl text-white font-bold px-5 py-3 text-sm shadow-lg"
                    style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}>
                    <Plus size={17}/> Naya Bill Banao
                  </button>
                )}
              </div>
            )}

            {online===false && <div className="mb-4 rounded-2xl bg-[var(--accent-soft)] border border-[#f3d9b8] text-[var(--warn)] px-4 py-3 text-sm font-medium flex gap-2"><CircleAlert size={18} className="shrink-0"/>Preview mode: sab try kar sakte ho, lekin changes published app par hi save honge.</div>}

            {view==="dashboard" && <Dashboard shop={shop} products={products} customers={customers} invoices={sortedInvoices} go={go}
              quickAdd={(k)=>{ setPendingAdd(k); go(k==="product"?"products":"customers"); }}
              openInvoice={(id)=>{setView("invoices"); setOpenInvId(id);}} />}
            {view==="create" && <CreateBill products={products} customers={customers} nextNumber={nextNumber} busy={busy}
              onSave={(inv,stockUpdates)=>guard(async()=>{
                const id=await persistCreate("invoices",stripId(inv));
                for(const u of stockUpdates) await persistReplace("products",u.id,stripId(u));
                setProducts(ps=>ps.map(p=>stockUpdates.find(u=>u.id===p.id)||p));
                setInvoices(is=>[{...inv,id},...is]);
                logActivity("Bill banaya",`${inv.number} · ${inv.customerName} · ${inr(inv.total)}`);
                flash(`Bill ban gaya! ${inv.number} · ${inr(inv.total)}`);
                setView("invoices"); setOpenInvId(id); setJustCreated(id);
              })} />}
            {view==="invoices" && <Invoices invoices={sortedInvoices} shop={shop} busy={busy} openId={openInvId} setOpenId={setOpenInvId}
              justCreated={justCreated} clearJustCreated={()=>setJustCreated(null)}
              onMarkPaid={(inv)=>guard(async()=>{
                const upd={...inv,paid:inv.total,balance:0,status:"Paid"};
                await persistReplace("invoices",inv.id,stripId(upd));
                setInvoices(is=>is.map(i=>i.id===inv.id?upd:i)); flash(`${inv.number} paid ho gaya`);
              })}
              onDelete={(inv)=>guard(async()=>{
                await persistDelete("invoices",inv.id);
                const restored:Product[]=[];
                inv.items.forEach(li=>{
                  const p=products.find(x=>x.id===li.productId);
                  if(p){ const ex=restored.find(r=>r.id===p.id); if(ex) ex.stock+=li.qty; else restored.push({...p,stock:p.stock+li.qty}); }
                });
                for(const u of restored) await persistReplace("products",u.id,stripId(u));
                setProducts(ps=>ps.map(p=>restored.find(u=>u.id===p.id)||p));
                setInvoices(is=>is.filter(i=>i.id!==inv.id)); setOpenInvId(null);
                flash(`${inv.number} delete ho gaya · stock wapas aa gaya`);
              })} />}
            {view==="products" && <Products products={products} busy={busy}
              autoOpen={pendingAdd==="product"} onAutoOpened={()=>setPendingAdd(null)}
              onSave={(p,isNew)=>guard(async()=>{
                if(isNew){ const id=await persistCreate("products",stripId(p)); setProducts(ps=>[{...p,id},...ps]); flash("Product add ho gaya"); }
                else{ await persistReplace("products",p.id,stripId(p)); setProducts(ps=>ps.map(x=>x.id===p.id?p:x)); flash("Product update ho gaya"); }
              })}
              onDelete={(p)=>guard(async()=>{
                await persistDelete("products",p.id);
                setProducts(ps=>ps.filter(x=>x.id!==p.id)); flash("Product delete ho gaya");
              })} />}
            {view==="customers" && <Customers customers={customers} invoices={invoices} busy={busy}
              autoOpen={pendingAdd==="customer"} onAutoOpened={()=>setPendingAdd(null)}
              onSave={(c,isNew)=>guard(async()=>{
                if(isNew){ const id=await persistCreate("customers",stripId(c)); setCustomers(cs=>[{...c,id},...cs]); flash("Customer add ho gaya"); }
                else{ await persistReplace("customers",c.id,stripId(c)); setCustomers(cs=>cs.map(x=>x.id===c.id?c:x)); flash("Customer update ho gaya"); }
              })}
              onDelete={(c)=>guard(async()=>{
                await persistDelete("customers",c.id);
                setCustomers(cs=>cs.filter(x=>x.id!==c.id)); flash("Customer delete ho gaya");
              })} />}
            {view==="ledger" && <Ledger customers={customers} invoices={invoices} payments={payments} busy={busy}
              onReceive={(cust,amount,method)=>guard(async()=>{
                let left=amount; const updated:Invoice[]=[];
                const dueInvs=invoices.filter(i=>i.customerId===cust.id&&i.balance>0).sort((a,b)=>a.date.localeCompare(b.date));
                for(const inv of dueInvs){ if(left<=0) break;
                  const pay=Math.min(left,inv.balance); left-=pay;
                  updated.push({...inv,paid:inv.paid+pay,balance:inv.balance-pay,status:inv.balance-pay<=0?"Paid":"Partial",method});
                }
                for(const u of updated) await persistReplace("invoices",u.id,stripId(u));
                const rec:Payment={id:"new",date:todayStr(0),customerId:cust.id,customerName:cust.name,amount,method,note:"Udhaar payment mila"};
                const pid=await persistCreate("payments",stripId(rec));
                setInvoices(is=>is.map(i=>updated.find(u=>u.id===i.id)||i));
                setPayments(ps=>[{...rec,id:pid},...ps]);
                logActivity("Payment mila",`${cust.name} se ${inr(amount)} (${method})`);
                flash(`${cust.name} se ${inr(amount)} mil gaya`);
              })} />}
            {view==="suppliers" && <Suppliers suppliers={suppliers} purchases={purchases} products={products} busy={busy}
              onAddSupplier={(s)=>guard(async()=>{
                const id=await persistCreate("suppliers",stripId(s));
                setSuppliers(ss=>[{...s,id},...ss]); logActivity("Supplier add",s.name); flash("Supplier add ho gaya");
              })}
              onDeleteSupplier={(s)=>guard(async()=>{
                await persistDelete("suppliers",s.id);
                setSuppliers(ss=>ss.filter(x=>x.id!==s.id)); flash("Supplier delete ho gaya");
              })}
              onPurchase={(pur,prod)=>guard(async()=>{
                const id=await persistCreate("purchases",stripId(pur));
                await persistReplace("products",prod.id,stripId(prod));
                setPurchases(ps=>[{...pur,id},...ps]);
                setProducts(ps=>ps.map(p=>p.id===prod.id?prod:p));
                logActivity("Purchase entry",`${pur.productName} × ${pur.qty} — ${pur.supplierName} se ${inr(pur.total)}`);
                flash(`Purchase save! Stock badh gaya: ${prod.name} ab ${prod.stock} ${prod.unit}`);
              })} />}
            {view==="expenses" && <Expenses expenses={expenses} busy={busy}
              onAdd={(e)=>guard(async()=>{
                const id=await persistCreate("expenses",stripId(e));
                setExpenses(es=>[{...e,id},...es]); logActivity("Kharcha add",`${e.category} ${inr(e.amount)}`); flash("Kharcha add ho gaya");
              })}
              onDelete={(e)=>guard(async()=>{
                await persistDelete("expenses",e.id);
                setExpenses(es=>es.filter(x=>x.id!==e.id)); flash("Kharcha delete ho gaya");
              })} />}
            {view==="staff" && <StaffPage staff={staff} busy={busy}
              onAdd={(s)=>guard(async()=>{
                const id=await persistCreate("staff",stripId(s));
                setStaff(ss=>[{...s,id},...ss]); logActivity("Staff add",`${s.name} (${s.role})`); flash("Staff add ho gaya");
              })}
              onDelete={(s)=>guard(async()=>{
                await persistDelete("staff",s.id);
                setStaff(ss=>ss.filter(x=>x.id!==s.id)); flash("Staff hata diya");
              })} />}
            {view==="activity" && <ActivityPage activities={activities} />}
            {view==="reports" && <Reports invoices={invoices} purchases={purchases} expenses={expenses} />}
            {view==="settings" && <SettingsForm shop={shop} busy={busy}
              onSave={(s)=>guard(async()=>{
                if(online){
                  if(shopRecId) await replaceRec("settings",shopRecId,s);
                  else { const r=await createRec("settings",s); setShopRecId(r.id); }
                }
                setShop(s); flash("Shop ki jaankari save ho gayi");
              })} />}
          </main>
        </div>

        {/* Mobile bottom navigation */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3" aria-label="Main">
          {moreOpen && (
            <div className="anim-pop mb-2 rounded-3xl bg-[var(--ink)] text-white shadow-2xl p-2">
              {NAV.filter(n=>!["dashboard","create","invoices","products"].includes(n.id)).map(n=>(
                <button key={n.id} onClick={()=>go(n.id)}
                  className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-left ${view===n.id?"bg-[var(--primary)]":"hover:bg-white/10"}`}>
                  <n.icon size={18}/>{n.label} · {n.hindi}
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-5 rounded-3xl bg-[var(--ink)]/95 backdrop-blur text-[#cdd6c9] shadow-2xl border border-white/10 px-1.5 py-1.5">
            {NAV.filter(n=>["dashboard","create","invoices","products"].includes(n.id)).map(n=>(
              <button key={n.id} onClick={()=>go(n.id)}
                className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold ${view===n.id?"bg-[var(--primary)] text-white":""}`}>
                <n.icon size={20}/>{n.id==="create"?"Naya Bill":n.id==="dashboard"?"Home":n.label}
              </button>
            ))}
            <button onClick={()=>setMoreOpen(o=>!o)}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold ${!["dashboard","create","invoices","products"].includes(view)||moreOpen?"bg-[var(--primary)] text-white":""}`}>
              <MoreHorizontal size={20}/>Aur
            </button>
          </div>
        </nav>
      </div>}

      {toast && (
        <div role="status" className="anim-toast fixed z-[60] left-1/2 -translate-x-1/2 bottom-24 md:bottom-8 w-[calc(100%-2rem)] max-w-md">
          <div className={`flex items-center gap-3 rounded-2xl px-5 py-3.5 shadow-2xl text-white font-semibold text-sm ${toast.ok?"":""}`}
            style={{background:toast.ok?"linear-gradient(120deg,var(--primary-dark),var(--primary))":"linear-gradient(120deg,#8c1d13,var(--danger))"}}>
            <span className="anim-check grid place-items-center w-8 h-8 shrink-0 rounded-full bg-white/20">
              {toast.ok?<Check size={18}/>:<CircleAlert size={18}/>}
            </span>
            <span className="[overflow-wrap:anywhere]">{toast.msg}</span>
            <button aria-label="Band karo" onClick={()=>setToast(null)} className="ml-auto shrink-0 opacity-80"><X size={16}/></button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Welcome (first screen) ---------------- */
function WelcomeScreen({shop,online,invoices,products,onEnter}:{shop:Shop;online:boolean|null;invoices:Invoice[];products:Product[];onEnter:(v:View)=>void}){
  const today=todayStr(0);
  const salesToday=invoices.filter(i=>i.date===today).reduce((s,i)=>s+i.total,0);
  const due=invoices.reduce((s,i)=>s+i.balance,0);
  const features=[
    {icon:ReceiptText,title:"GST Billing",text:"CGST / SGST ke saath pakka bill, ek minute me"},
    {icon:Boxes,title:"Stock / Inventory",text:"Kitna maal bacha hai, low stock alert ke saath"},
    {icon:BarChart3,title:"Badi Company Reports",text:"GST summary, Profit/Loss, udhaar khata, supplier purchase, kharcha aur activity log"},
  ];
  const quick:{view:View;label:string;icon:any}[]=[
    {view:"create",label:"Naya Bill",icon:ReceiptText},
    {view:"products",label:"Products",icon:Package},
    {view:"reports",label:"Reports",icon:BarChart3},
  ];
  return <main className="mx-auto max-w-6xl px-4 sm:px-6 py-5 sm:py-10">
    <div className="anim-page grid lg:grid-cols-2 rounded-[2rem] overflow-hidden shadow-2xl border border-[var(--line)]">
      <section className="relative text-[#f0ead8] p-6 sm:p-10 overflow-hidden"
        style={{background:"linear-gradient(155deg,#17795c 0%,var(--primary-dark) 45%,var(--ink) 100%)"}}>
        <div aria-hidden className="blob absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[var(--accent2)]/30 blur-2xl"/>
        <div aria-hidden className="blob2 absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-emerald-300/20 blur-2xl"/>
        <div aria-hidden className="absolute inset-0 opacity-[.13]"
          style={{backgroundImage:"radial-gradient(circle at 1px 1px,#fff 1px,transparent 0)",backgroundSize:"26px 26px"}}/>
        <div className="relative">
          <span className="grid place-items-center w-16 h-16 rounded-[1.4rem] text-white shadow-xl"
            style={{background:"linear-gradient(135deg,var(--accent2),var(--accent))"}}>
            <Store size={34}/>
          </span>
          <p className="font-display text-[clamp(2rem,6vw,3.2rem)] font-bold leading-[1.05] mt-5 [overflow-wrap:anywhere]">{shop.shopName}</p>
          <p className="text-[#cfe0d4] mt-2 [overflow-wrap:anywhere]">
            {shop.owner}{shop.phone?` · ${shop.phone}`:""}
          </p>
          {shop.address && <p className="text-sm text-[#a9c4b2] mt-1 [overflow-wrap:anywhere]">{shop.address}</p>}

          <div className="grid grid-cols-3 gap-2.5 mt-7">
            {[{label:"Aaj ki Sale",value:inr(salesToday)},{label:"Baki Due",value:inr(due)},{label:"Products",value:String(products.length)}].map(s=>(
              <div key={s.label} className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur px-3 py-3 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#bcd6c6]">{s.label}</p>
                <p className="font-display text-lg sm:text-xl font-bold truncate">{s.value}</p>
              </div>
            ))}
          </div>

          <ul className="mt-8 space-y-4">
            {features.map(f=>(
              <li key={f.title} className="flex items-start gap-3.5">
                <span className="grid place-items-center w-11 h-11 shrink-0 rounded-2xl bg-white/10 border border-white/15 backdrop-blur">
                  <f.icon size={21}/>
                </span>
                <span className="min-w-0">
                  <span className="block font-bold">{f.title}</span>
                  <span className="block text-sm text-[#cfe0d4]">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative bg-white/80 backdrop-blur p-6 sm:p-10 flex flex-col justify-center overflow-hidden">
        <div aria-hidden className="blob2 absolute -right-24 -bottom-24 w-64 h-64 rounded-full bg-[var(--accent-soft)] blur-2xl"/>
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ok-soft)] text-[var(--ok)] text-xs font-bold px-3 py-1.5">
            <Sparkles size={14}/> Billing System · Sabse Achha Version
          </span>
          <h1 className="font-display text-[clamp(2.2rem,7vw,3.2rem)] font-bold leading-none mt-4">Welcome Back</h1>
          <p className="text-[var(--muted)] mt-3 leading-relaxed">Aapki dukaan ka poora hisab — bill, stock, grahak aur due paisa. Neeche wala bada button dabao, seedha dashboard khul jayega.</p>

          <div className="mt-6 rounded-3xl bg-[var(--accent-soft)]/80 border border-[#f3d9b8] px-5 py-4 backdrop-blur">
            <p className="font-bold text-[var(--warn)] flex items-center gap-2">
              <Check size={19} className="shrink-0"/> ID aur Password se Login Karo
            </p>
            <p className="text-sm text-[var(--warn)] mt-1.5 leading-relaxed">
              Apni ID aur password dalo, phir hi dashboard khulega. </p>
          </div>

          <div className="mt-4 rounded-3xl border border-[var(--line)] bg-white/70 backdrop-blur px-5 py-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Apki Shop</p>
            <p className="font-display text-xl font-bold mt-1 [overflow-wrap:anywhere]">{shop.shopName}</p>
            <p className="text-sm text-[var(--muted)] [overflow-wrap:anywhere]">
              {shop.owner}{shop.gstin?` · GSTIN ${shop.gstin}`:""}
            </p>
            <button onClick={()=>onEnter("settings")}
              className="mt-2 text-sm font-bold text-[var(--primary)] underline underline-offset-2">
              Shop ka naam / jaankari badlo (Settings)
            </button>
          </div>

          <button autoFocus onClick={()=>onEnter("dashboard")}
            className="mt-6 w-full flex items-center justify-center gap-2.5 rounded-3xl text-white text-lg font-bold py-4 shadow-xl"
            style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}>
            Dashboard Kholo <ArrowRight size={22}/>
          </button>

          <div className="grid grid-cols-3 gap-2.5 mt-3">
            {quick.map(q=>(
              <button key={q.view} onClick={()=>onEnter(q.view)}
                className="card-hover flex flex-col items-center gap-1.5 rounded-3xl border border-[var(--line)] bg-white font-bold text-sm px-2 py-4">
                <q.icon size={21} className="text-[var(--primary)]"/> {q.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-[var(--muted)] mt-5 text-center">
            {online===null?"Connect ho raha hai…":online?"Sab changes save hote hain aur link wale sab logo ko dikhte hain.":"Preview mode — changes yahan save nahi honge."}
          </p>
        </div>
      </section>
    </div>
  </main>;
}

/* ---------------- Dashboard ---------------- */
function Dashboard({shop,products,customers,invoices,go,quickAdd,openInvoice}:{shop:Shop;products:Product[];customers:Customer[];invoices:Invoice[];
  go:(v:View)=>void;quickAdd:(k:"product"|"customer")=>void;openInvoice:(id:string)=>void}){
  const today=todayStr(0);
  const salesToday=invoices.filter(i=>i.date===today).reduce((s,i)=>s+i.total,0);
  const revenue=invoices.reduce((s,i)=>s+i.total,0);
  const due=invoices.reduce((s,i)=>s+i.balance,0);
  const low=products.filter(p=>p.stock<=10).sort((a,b)=>a.stock-b.stock);
  const days=Array.from({length:7},(_,k)=>{ const d=todayStr(6-k);
    return {date:d,label:new Date(d+"T00:00:00").toLocaleDateString("en-IN",{weekday:"short"}),
      total:invoices.filter(i=>i.date===d).reduce((s,i)=>s+i.total,0)}; });
  const max=Math.max(1,...days.map(d=>d.total));
  const top=useMemo(()=>{
    const m:Record<string,{qty:number;amt:number}>={};
    invoices.forEach(i=>i.items.forEach(li=>{ if(!m[li.name]) m[li.name]={qty:0,amt:0}; m[li.name].qty+=li.qty; m[li.name].amt+=li.amount+li.gstAmt; }));
    return Object.entries(m).sort((a,b)=>b[1].amt-a[1].amt).slice(0,4);
  },[invoices]);
  const maxTop=Math.max(1,...top.map(([,v])=>v.amt));
  const hour=new Date().getHours();
  const greeting=hour<12?"Suprabhat":hour<17?"Namaste":"Shubh Sandhya";
  const dateLine=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const stats=[
    {label:"Aaj ki Sale",value:inr(salesToday),sub:invoices.filter(i=>i.date===today).length+" bill aaj bane",icon:TrendingUp,bg:"linear-gradient(135deg,#0e7a5c,#14a37a)",soft:"var(--ok-soft)"},
    {label:"Total Revenue",value:inr(revenue),sub:"saare bill mila kar",icon:Wallet,bg:"linear-gradient(135deg,#6d4fc2,#8b6fe0)",soft:"var(--violet-soft)"},
    {label:"Total Bills",value:String(invoices.length),sub:"ab tak bane bill",icon:FileText,bg:"linear-gradient(135deg,#1d6fb8,#3a93d8)",soft:"var(--blue-soft)"},
    {label:"Customers",value:String(customers.length),sub:products.length+" products list me",icon:Users,bg:"linear-gradient(135deg,#c26a00,#e08a00)",soft:"var(--accent-soft)"},
    {label:"Due Amount",value:inr(due),sub:"grahako se lena baki",icon:IndianRupee,bg:"linear-gradient(135deg,#b42318,#d94a3d)",soft:"var(--danger-soft)"},
  ];
  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-[clamp(1.9rem,5.5vw,2.9rem)] font-bold leading-tight [overflow-wrap:anywhere]">
          {greeting}, {shop.owner.split(" ")[0]||"Dost"}!
        </h1>
        <p className="text-sm text-[var(--muted)] mt-1 flex items-center gap-1.5 flex-wrap">
          <CalendarDays size={15}/> {dateLine} · <span className="[overflow-wrap:anywhere]">{shop.shopName}</span>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={()=>go("create")} className="flex items-center gap-2 rounded-2xl text-white font-bold px-4 py-3 text-sm shadow-lg"
          style={{background:"linear-gradient(120deg,var(--accent),#c26a00)"}}><ReceiptText size={17}/> Naya Bill Banao</button>
        <button onClick={()=>quickAdd("product")} className="flex items-center gap-2 rounded-2xl bg-white border border-[var(--line)] font-bold px-4 py-3 text-sm shadow-sm"><PackagePlus size={17} className="text-[var(--primary)]"/> Product Add Karo</button>
        <button onClick={()=>quickAdd("customer")} className="flex items-center gap-2 rounded-2xl bg-white border border-[var(--line)] font-bold px-4 py-3 text-sm shadow-sm"><UserPlus size={17} className="text-[var(--primary)]"/> Customer Add Karo</button>
      </div>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
      {stats.map((s,idx)=>(
        <div key={s.label} className={`${cardCls} card-hover p-4 sm:p-5 ${idx===4?"col-span-2 md:col-span-1":""}`}>
          <span className="grid place-items-center w-11 h-11 rounded-2xl text-white shadow-md" style={{background:s.bg}}><s.icon size={21}/></span>
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)] mt-3.5">{s.label}</p>
          <p className="font-display text-[clamp(1.35rem,4vw,1.9rem)] font-bold mt-0.5 leading-none">{s.value}</p>
          <p className="text-xs text-[var(--muted)] mt-1.5">{s.sub}</p>
        </div>
      ))}
    </div>

    <div className="grid lg:grid-cols-5 gap-4">
      <section className={`${cardCls} lg:col-span-3 p-5 sm:p-6`}>
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="font-display text-xl font-bold">Pichhle 7 Din ki Sale</h2>
          <button onClick={()=>go("reports")} className="text-sm font-bold text-[var(--primary)] underline underline-offset-2 shrink-0">Reports dekho</button>
        </div>
        <div className="flex items-end gap-2 sm:gap-3 h-48 border-b border-[var(--line)] pb-0">
          {days.map(d=>(
            <div key={d.date} className="flex-1 flex flex-col items-center justify-end gap-1.5 min-w-0 h-full">
              <span className="text-[11px] font-bold text-[var(--muted)] truncate max-w-full">{d.total?inr(d.total):"—"}</span>
              <div className="bar-grow w-full max-w-12 rounded-t-xl"
                style={{"--h":Math.max(5,(d.total/max)*128)+"px",height:Math.max(5,(d.total/max)*128)+"px",
                  background:d.date===today?"linear-gradient(180deg,var(--accent2),var(--accent))":"linear-gradient(180deg,#1a9c77,var(--primary-dark))",
                  opacity:d.date===today?1:.75} as React.CSSProperties}/>
              <span className={`text-xs pb-2 ${d.date===today?"font-bold":"text-[var(--muted)]"}`}>{d.date===today?"Aaj":d.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="lg:col-span-2 rounded-3xl border border-[#f3d9b8] p-5 sm:p-6 shadow-[0_10px_30px_-22px_rgba(12,33,26,.55)]"
        style={{background:"linear-gradient(160deg,#fff6e3,var(--accent-soft))"}}>
        <h2 className="font-display text-xl font-bold flex items-center gap-2"><AlertTriangle size={20} className="text-[var(--accent)]"/> Low Stock — Maal Khatam Hone Wala</h2>
        {low.length===0 ? <p className="text-sm text-[var(--muted)] mt-3">Sab samaan bharpoor hai. Badhai ho!</p> :
        <ul className="mt-4 space-y-2">
          {low.map(p=>(
            <li key={p.id} className="flex items-center justify-between gap-3 text-sm bg-white/70 rounded-2xl px-3.5 py-2.5">
              <span className="min-w-0 [overflow-wrap:anywhere] font-medium">{p.name}</span>
              <span className={`shrink-0 font-bold ${p.stock<=3?"text-[var(--danger)]":"text-[var(--warn)]"}`}>{p.stock} {p.unit} bacha</span>
            </li>
          ))}
        </ul>}
        <button onClick={()=>go("products")} className="mt-4 text-sm font-bold text-[var(--primary)] underline underline-offset-2">Inventory kholo</button>
      </section>
    </div>

    <div className="grid lg:grid-cols-5 gap-4">
      <section className={`${cardCls} lg:col-span-3 p-5 sm:p-6`}>
        <div className="flex items-center justify-between gap-3 mb-2">
          <h2 className="font-display text-xl font-bold">Recent Bills</h2>
          <button onClick={()=>go("invoices")} className="text-sm font-bold text-[var(--primary)] underline underline-offset-2 shrink-0">Saare dekho</button>
        </div>
        {invoices.length===0 ? <Empty icon={FileText} text="Abhi koi bill nahi bana. Pehla bill banao!"/> :
        <ul className="divide-y divide-[var(--line)]">
          {invoices.slice(0,5).map(i=>(
            <li key={i.id}>
              <button onClick={()=>openInvoice(i.id)} className="w-full flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5 text-left rounded-xl px-1 hover:bg-[var(--surface2)]/50">
                <span className="font-bold">{i.number}</span>
                <span className="flex-1 min-w-[120px] [overflow-wrap:anywhere]">{i.customerName}</span>
                <span className="text-sm text-[var(--muted)]">{fmtDate(i.date)}</span>
                <StatusPill s={i.status}/>
                <span className="font-display font-bold text-lg">{inr(i.total)}</span>
              </button>
            </li>
          ))}
        </ul>}
      </section>

      <section className={`${cardCls} lg:col-span-2 p-5 sm:p-6`}>
        <h2 className="font-display text-xl font-bold mb-4">Sabse Zyada Bikne Wala</h2>
        {top.length===0 ? <p className="text-sm text-[var(--muted)]">Bill bante hi yahan dikhega.</p> :
        <ul className="space-y-4">{top.map(([name,v],idx)=>(
          <li key={name}>
            <div className="flex justify-between gap-3 text-sm mb-1.5">
              <span className="min-w-0 [overflow-wrap:anywhere] font-medium"><span className="font-display font-bold text-[var(--accent)] mr-1.5">{idx+1}.</span>{name} <span className="text-[var(--muted)]">× {v.qty}</span></span>
              <span className="font-bold shrink-0">{inr(v.amt)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--surface2)] overflow-hidden">
              <div className="w-grow h-full rounded-full" style={{"--w":(v.amt/maxTop*100)+"%",width:(v.amt/maxTop*100)+"%",background:"linear-gradient(90deg,var(--accent2),var(--accent))"} as React.CSSProperties}/>
            </div>
          </li>))}</ul>}
      </section>
    </div>
  </div>;
}

/* ---------------- Create Bill ---------------- */
type CartItem={productId:string;qty:number;discount:number};
const PAY_METHODS=[
  {id:"Cash",label:"Cash",hindi:"Nakad",icon:Banknote},
  {id:"UPI",label:"UPI",hindi:"PhonePe/GPay",icon:Smartphone},
  {id:"Card",label:"Card",hindi:"Debit/Credit",icon:CreditCard},
  {id:"Bank",label:"Bank",hindi:"Transfer",icon:Landmark},
];
function CreateBill({products,customers,nextNumber,busy,onSave}:{products:Product[];customers:Customer[];nextNumber:string;busy:boolean;
  onSave:(inv:Invoice,stock:Product[])=>void}){
  const [customerId,setCustomerId]=useState("walkin");
  const [query,setQuery]=useState("");
  const [cart,setCart]=useState<CartItem[]>([]);
  const [overallDisc,setOverallDisc]=useState(0);
  const [paid,setPaid]=useState<string>("");
  const [method,setMethod]=useState("Cash");
  const [error,setError]=useState("");

  const results=useMemo(()=>{
    const q=query.trim().toLowerCase();
    if(!q) return products.slice(0,6);
    return products.filter(p=>p.name.toLowerCase().includes(q)||p.sku.includes(q)||p.category.toLowerCase().includes(q)).slice(0,8);
  },[query,products]);

  const lines=cart.map(ci=>{
    const p=products.find(x=>x.id===ci.productId)!;
    const gross=p.price*ci.qty;
    const amount=gross*(1-ci.discount/100);
    return {...ci,p,gross,amount,gstAmt:amount*p.gst/100};
  }).filter(l=>l.p);
  const subtotal=lines.reduce((s,l)=>s+l.amount,0);
  const itemDisc=lines.reduce((s,l)=>s+(l.gross-l.amount),0);
  const overallAmt=subtotal*overallDisc/100;
  const taxable=subtotal-overallAmt;
  const gstTotal=lines.reduce((s,l)=>s+l.gstAmt,0)*(1-overallDisc/100);
  const total=Math.round(taxable+gstTotal);
  const paidNum=paid===""?total:Math.max(0,Number(paid)||0);
  const balance=Math.max(0,total-paidNum);

  const add=(p:Product)=>{
    setError("");
    setCart(c=>{ const ex=c.find(x=>x.productId===p.id);
      return ex?c.map(x=>x.productId===p.id?{...x,qty:x.qty+1}:x):[...c,{productId:p.id,qty:1,discount:0}]; });
  };
  const setQty=(id:string,qty:number)=>setCart(c=>c.map(x=>x.productId===id?{...x,qty:Math.max(1,qty)}:x));
  const setDisc=(id:string,d:number)=>setCart(c=>c.map(x=>x.productId===id?{...x,discount:Math.min(100,Math.max(0,d))}:x));

  const save=()=>{
    if(lines.length===0){ setError("Pehle bill me kam se kam ek samaan add karo."); return; }
    const over=lines.find(l=>l.qty>l.p.stock);
    if(over){ setError(`Sirf ${over.p.stock} ${over.p.unit} ${over.p.name} stock me hai.`); return; }
    const cust=customers.find(c=>c.id===customerId);
    const inv:Invoice={
      id:"new",number:nextNumber,date:todayStr(0),
      customerId:cust?cust.id:"",customerName:cust?cust.name:"Walk-in Customer",phone:cust?cust.phone:"",
      items:lines.map(l=>({productId:l.p.id,name:l.p.name,qty:l.qty,price:l.p.price,gst:l.p.gst,discount:l.discount,
        amount:+(l.amount*(1-overallDisc/100)).toFixed(2),gstAmt:+(l.gstAmt*(1-overallDisc/100)).toFixed(2)})),
      subtotal:+subtotal.toFixed(2),discountAmt:+(itemDisc+overallAmt).toFixed(2),gstTotal:+gstTotal.toFixed(2),
      total,paid:Math.min(paidNum,total),balance,
      status:balance<=0?"Paid":paidNum>0?"Partial":"Due",method,
    };
    onSave(inv,lines.map(l=>({...l.p,stock:l.p.stock-l.qty})));
  };

  return <div className="grid lg:grid-cols-5 gap-4 items-start">
    <section className={`${cardCls} lg:col-span-3 p-5 sm:p-6 space-y-5`}>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Customer (Grahak)">
          <select value={customerId} onChange={e=>setCustomerId(e.target.value)} className={inputCls}>
            <option value="walkin">Walk-in Customer (bina naam)</option>
            {customers.map(c=><option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
          </select>
        </Field>
        <Field label="Bill Number">
          <input value={nextNumber} readOnly className={inputCls+" bg-[var(--surface2)] font-bold"}/>
        </Field>
      </div>

      <Field label="Samaan khojo — naam, barcode ya category">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"/>
          <input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Jaise: atta, 8901…, electronics" className={inputCls+" pl-10 !rounded-2xl py-3 text-[15px]"}/>
        </div>
      </Field>
      <ul className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-2xl overflow-hidden">
        {results.length===0 && <li className="px-4 py-4 text-sm text-[var(--muted)]">Koi samaan nahi mila. Naam check karo ya Products me add karo.</li>}
        {results.map(p=>{
          const inCart=cart.find(c=>c.productId===p.id);
          return <li key={p.id} className="flex items-center gap-3 px-4 py-3 bg-white hover:bg-[#fffaf0]">
            <span className="grid place-items-center w-10 h-10 shrink-0 rounded-xl bg-[var(--ok-soft)] text-[var(--primary)] font-display font-bold">
              {p.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold [overflow-wrap:anywhere]">{p.name}
                {inCart && <span className="ml-2 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold px-2 py-0.5">bill me {inCart.qty}</span>}</p>
              <p className="text-xs text-[var(--muted)]">{inr(p.price)} · GST {p.gst}% · <span className={p.stock<=10?"text-[var(--warn)] font-bold":""}>{p.stock} {p.unit} stock me</span></p>
            </div>
            <button onClick={()=>add(p)} disabled={p.stock<=0}
              className="shrink-0 flex items-center gap-1 rounded-xl bg-[var(--primary)] text-white text-sm font-bold px-3.5 py-2 disabled:opacity-40 shadow">
              <Plus size={15}/> Add
            </button>
          </li>;
        })}
      </ul>

      {lines.length===0
        ? <div className="rounded-2xl border-2 border-dashed border-[var(--line)] px-5 py-8 text-center">
            <ReceiptText size={30} className="mx-auto text-[var(--muted)]"/>
            <p className="mt-2 text-sm font-medium text-[var(--muted)]">Bill khaali hai — upar se samaan Add karo, total apne aap banta jayega.</p>
          </div>
        : <div className="space-y-2.5">
        <h2 className="font-display text-lg font-bold">Bill me samaan ({lines.length})</h2>
        {lines.map(l=>(
          <div key={l.productId} className="anim-pop rounded-2xl border border-[var(--line)] bg-white p-3.5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold [overflow-wrap:anywhere]">{l.p.name}</p>
                <p className="text-xs text-[var(--muted)]">{inr2(l.p.price)} × {l.qty} · GST {l.p.gst}%</p>
              </div>
              <p className="font-display font-bold text-lg">{inr(l.amount+l.gstAmt)}</p>
              <button aria-label={"Hatao "+l.p.name} onClick={()=>setCart(c=>c.filter(x=>x.productId!==l.productId))}
                className="text-[var(--danger)] p-1.5 rounded-lg hover:bg-[var(--danger-soft)]"><Trash2 size={16}/></button>
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                <button aria-label="Quantity kam karo" onClick={()=>setQty(l.productId,l.qty-1)} className="w-9 h-9 grid place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] font-bold"><Minus size={15}/></button>
                <input aria-label="Quantity" type="number" min={1} value={l.qty} onChange={e=>setQty(l.productId,Number(e.target.value)||1)}
                  className="w-16 rounded-xl border border-[var(--line)] px-2 py-2 text-sm text-center font-bold"/>
                <button aria-label="Quantity badhao" onClick={()=>setQty(l.productId,l.qty+1)} className="w-9 h-9 grid place-items-center rounded-xl bg-[var(--primary)] text-white font-bold"><Plus size={15}/></button>
              </div>
              <label className="flex items-center gap-1.5 text-xs text-[var(--muted)] font-bold">Item discount %
                <input type="number" min={0} max={100} value={l.discount} onChange={e=>setDisc(l.productId,Number(e.target.value)||0)}
                  className="w-16 rounded-xl border border-[var(--line)] px-2 py-2 text-sm"/>
              </label>
              {l.qty>l.p.stock && <span className="text-xs font-bold text-[var(--danger)]">Sirf {l.p.stock} stock me hai!</span>}
            </div>
          </div>
        ))}
      </div>}
    </section>

    <section className="lg:col-span-2 rounded-3xl text-[#f0ead8] p-5 sm:p-6 lg:sticky shadow-2xl overflow-hidden relative"
      style={{top:"calc(var(--safe-area-inset-top) + 1rem)",background:"linear-gradient(165deg,#16402f,var(--ink) 70%)"}}>
      <div aria-hidden className="blob absolute -right-16 -top-16 w-44 h-44 rounded-full bg-[var(--accent)]/25 blur-2xl"/>
      <div className="relative">
      <h2 className="font-display text-xl font-bold mb-4">Bill ka Hisab</h2>
      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between"><dt className="text-[#c9d4c4]">Subtotal</dt><dd className="font-semibold">{inr2(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-[#c9d4c4]">Item discounts</dt><dd className="font-semibold">− {inr2(itemDisc)}</dd></div>
        <div className="flex justify-between items-center gap-3">
          <dt className="text-[#c9d4c4]">Overall discount %</dt>
          <dd><input type="number" min={0} max={100} value={overallDisc} aria-label="Overall discount percent"
            onChange={e=>setOverallDisc(Math.min(100,Math.max(0,Number(e.target.value)||0)))}
            className="w-20 rounded-xl bg-white/10 border border-white/20 px-2.5 py-1.5 text-sm text-white font-bold"/></dd>
        </div>
        <div className="flex justify-between"><dt className="text-[#c9d4c4]">CGST</dt><dd className="font-semibold">{inr2(gstTotal/2)}</dd></div>
        <div className="flex justify-between"><dt className="text-[#c9d4c4]">SGST</dt><dd className="font-semibold">{inr2(gstTotal/2)}</dd></div>
        <div className="border-t border-dashed border-white/25 pt-4 flex justify-between items-baseline gap-3">
          <dt className="font-bold">Grand Total</dt>
          <dd className="font-display text-[clamp(2rem,7vw,2.7rem)] font-bold leading-none text-[var(--accent2)]">{inr(total)}</dd>
        </div>
      </dl>

      <p className="text-xs font-bold uppercase tracking-wide text-[#a9b3a4] mt-6 mb-2">Payment kaise mila?</p>
      <div className="grid grid-cols-4 gap-2">
        {PAY_METHODS.map(m=>(
          <button key={m.id} onClick={()=>setMethod(m.id)}
            className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-3 text-xs font-bold ${method===m.id?"bg-[var(--accent)] border-[var(--accent)] text-white shadow-lg":"bg-white/[.07] border-white/15 hover:bg-white/15"}`}>
            <m.icon size={20}/>{m.label}
            <span className="text-[10px] font-medium opacity-75 leading-none">{m.hindi}</span>
          </button>
        ))}
      </div>

      <label className="block mt-5"><span className="block text-xs font-bold uppercase tracking-wide text-[#a9b3a4] mb-1.5">Kitna paisa mila ₹ (khaali = poora)</span>
        <input type="number" min={0} value={paid} placeholder={String(total)} onChange={e=>setPaid(e.target.value)}
          className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-lg font-bold text-white min-w-0"/></label>
      <div className="flex flex-wrap gap-2 mt-2.5">
        <button onClick={()=>setPaid(String(total))} className="rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-bold">Poora paisa mila</button>
        <button onClick={()=>setPaid("0")} className="rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-bold">Udhar (baad me)</button>
      </div>
      <p className="text-sm mt-4 flex items-center flex-wrap gap-2">Bacha hua due:
        <strong className={balance>0?"text-[#fbbf24] text-lg":"text-lg"}>{inr(balance)}</strong>
        <StatusPill s={balance<=0?"Paid":paidNum>0?"Partial":"Due"}/></p>
      {error && <p className="mt-3 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
      <button onClick={save} disabled={busy}
        className="mt-5 w-full flex items-center justify-center gap-2 rounded-3xl text-white text-lg font-bold py-4 disabled:opacity-50 shadow-xl"
        style={{background:"linear-gradient(120deg,var(--accent2),var(--accent))"}}>
        <IndianRupee size={21}/> {busy?"Ban raha hai…":`Bill Banao · ${nextNumber}`}
      </button>
      </div>
    </section>
  </div>;
}

/* ---------------- Invoices ---------------- */
function Invoices({invoices,shop,busy,openId,setOpenId,justCreated,clearJustCreated,onMarkPaid,onDelete}:{invoices:Invoice[];shop:Shop;busy:boolean;
  openId:string|null;setOpenId:(id:string|null)=>void;justCreated:string|null;clearJustCreated:()=>void;
  onMarkPaid:(i:Invoice)=>void;onDelete:(i:Invoice)=>void}){
  const [q,setQ]=useState(""); const [status,setStatus]=useState("All"); const [range,setRange]=useState("All");
  const [confirmDel,setConfirmDel]=useState<string|null>(null);
  const filtered=invoices.filter(i=>{
    const s=q.trim().toLowerCase();
    if(s && !(i.number.toLowerCase().includes(s)||i.customerName.toLowerCase().includes(s)||i.phone.includes(s))) return false;
    if(status!=="All" && i.status!==status) return false;
    if(range==="Today" && i.date!==todayStr(0)) return false;
    if(range==="7 days" && i.date<todayStr(6)) return false;
    if(range==="30 days" && i.date<todayStr(29)) return false;
    return true;
  });
  const open=invoices.find(i=>i.id===openId)||null;
  const counts={All:invoices.length,Paid:invoices.filter(i=>i.status==="Paid").length,
    Partial:invoices.filter(i=>i.status==="Partial").length,Due:invoices.filter(i=>i.status==="Due").length};
  return <div>
    <div className="flex flex-wrap gap-2.5 mb-3">
      <SearchBox value={q} onChange={setQ} placeholder="Bill number, grahak ya phone khojo…"/>
      <select aria-label="Date range" value={range} onChange={e=>setRange(e.target.value)} className={inputCls+" w-auto !rounded-2xl"}>
        {[["All","Sab din"],["Today","Aaj"],["7 days","7 din"],["30 days","30 din"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}
      </select>
    </div>
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-4">
      {([["All","Sab"],["Paid","Paid · Paisa mil gaya"],["Partial","Partial · Aadha mila"],["Due","Due · Udhar"]] as const).map(([v,l])=>(
        <Chip key={v} active={status===v} onClick={()=>setStatus(v)}>{l} ({counts[v]})</Chip>
      ))}
    </div>
    <section className={`${cardCls} overflow-hidden`}>
      {filtered.length===0 ? <Empty icon={FileText} text="Aisa koi bill nahi mila. Filter badal kar dekho."/> :
      <ul className="divide-y divide-[var(--line)]">
        {filtered.map(i=>(
          <li key={i.id} className="px-4 sm:px-5 py-4 flex flex-wrap items-center gap-x-4 gap-y-2 hover:bg-[#fffaf0]">
            <span className="grid place-items-center w-11 h-11 shrink-0 rounded-2xl bg-[var(--blue-soft)] text-[var(--blue)]"><FileText size={20}/></span>
            <div className="min-w-[110px]">
              <p className="font-bold">{i.number}</p>
              <p className="text-xs text-[var(--muted)]">{fmtDate(i.date)} · {i.method}</p>
            </div>
            <div className="flex-1 min-w-[140px]">
              <p className="font-medium [overflow-wrap:anywhere]">{i.customerName}</p>
              <p className="text-xs text-[var(--muted)]">{i.phone||"—"} · {i.items.length} samaan</p>
            </div>
            <StatusPill s={i.status}/>
            <div className="text-right min-w-[90px]">
              <p className="font-display font-bold text-lg">{inr(i.total)}</p>
              {i.balance>0 && <p className="text-xs text-[var(--danger)] font-bold">{inr(i.balance)} due</p>}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              <button onClick={()=>setOpenId(i.id)} className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-sm font-bold shadow-sm"><Eye size={15}/> Dekho</button>
              {i.status!=="Paid" && <button disabled={busy} onClick={()=>onMarkPaid(i)} className="rounded-xl bg-[var(--ok-soft)] text-[var(--ok)] px-3.5 py-2 text-sm font-bold disabled:opacity-50">Paid karo</button>}
              {confirmDel===i.id
                ? <button disabled={busy} onClick={()=>{setConfirmDel(null);onDelete(i);}} className="rounded-xl bg-[var(--danger)] text-white px-3.5 py-2 text-sm font-bold disabled:opacity-50">Pakka delete?</button>
                : <button aria-label={"Delete "+i.number} onClick={()=>setConfirmDel(i.id)} className="rounded-xl border border-[var(--line)] bg-white px-2.5 py-2 text-[var(--danger)]"><Trash2 size={15}/></button>}
            </div>
          </li>
        ))}
      </ul>}
    </section>
    {open && <InvoiceDetail inv={open} shop={shop} busy={busy} fresh={justCreated===open.id}
      onClose={()=>{setOpenId(null);clearJustCreated();}}
      onMarkPaid={()=>onMarkPaid(open)} />}
  </div>;
}

function InvoiceDetail({inv,shop,busy,fresh,onClose,onMarkPaid}:{inv:Invoice;shop:Shop;busy:boolean;fresh:boolean;onClose:()=>void;onMarkPaid:()=>void}){
  const gstByRate=useMemo(()=>{
    const m:Record<number,{taxable:number;gst:number}>={};
    inv.items.forEach(i=>{ if(!m[i.gst]) m[i.gst]={taxable:0,gst:0}; m[i.gst].taxable+=i.amount; m[i.gst].gst+=i.gstAmt; });
    return Object.entries(m).sort((a,b)=>Number(a[0])-Number(b[0]));
  },[inv]);
  return <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0c211a]/65 backdrop-blur-sm px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">
    <div className="min-h-full flex items-start sm:items-center justify-center py-4">
      <div className="w-full max-w-2xl">
        {fresh && (
          <div className="anim-pop mb-3 rounded-3xl text-white px-5 py-4 flex items-center gap-3.5 shadow-2xl"
            style={{background:"linear-gradient(120deg,var(--primary-dark),#14a37a)"}}>
            <span className="anim-check grid place-items-center w-12 h-12 shrink-0 rounded-full bg-white text-[var(--ok)] shadow-lg"><Check size={26}/></span>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold">Bill ban gaya!</p>
              <p className="text-sm text-[#cfe8da]">{inv.number} · {inr(inv.total)} · {inv.customerName}</p>
            </div>
          </div>
        )}
        <div className="flex justify-end gap-2 mb-2.5">
          {inv.status!=="Paid" && <button disabled={busy} onClick={onMarkPaid} className="rounded-2xl bg-[var(--ok)] text-white px-4 py-2.5 text-sm font-bold disabled:opacity-50 shadow-lg">Paid mark karo</button>}
          <button onClick={onClose} className="flex items-center gap-1 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold shadow-lg"><X size={16}/> Band karo</button>
        </div>
        <article id="invoice-print" className="anim-pop bg-white rounded-[1.6rem] shadow-2xl overflow-hidden text-[#1c1c1c]">
          <div className="h-2" style={{background:"linear-gradient(90deg,var(--primary),var(--accent2),var(--accent))"}}/>
          <div className="p-5 sm:p-8">
          <header className="flex flex-wrap justify-between gap-4 border-b-2 border-[#1c1c1c] pb-4">
            <div className="min-w-0 flex gap-3">
              <span className="grid place-items-center w-12 h-12 shrink-0 rounded-2xl text-white" style={{background:"linear-gradient(135deg,var(--accent2),var(--accent))"}}><Store size={24}/></span>
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-bold [overflow-wrap:anywhere]">{shop.shopName}</h2>
                <p className="text-sm text-neutral-600 [overflow-wrap:anywhere]">{shop.address}</p>
                <p className="text-sm text-neutral-600">Phone: {shop.phone}{shop.gstin?` · GSTIN: ${shop.gstin}`:""}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">Tax Invoice</p>
              <p className="font-display text-xl font-bold">{inv.number}</p>
              <p className="text-sm text-neutral-600">{fmtDate(inv.date)}</p>
            </div>
          </header>
          <div className="py-4 text-sm flex flex-wrap justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Billed to (Grahak)</p>
              <p className="font-bold text-base [overflow-wrap:anywhere]">{inv.customerName}</p>
              {inv.phone && <p className="text-neutral-600">Phone: {inv.phone}</p>}
            </div>
            <StatusPill s={inv.status}/>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[440px]">
              <thead><tr className="border-y border-neutral-300 text-left text-xs uppercase tracking-wide text-neutral-500 bg-neutral-50">
                <th className="py-2.5 px-2">Item</th><th className="py-2.5 px-2 text-right">Qty</th>
                <th className="py-2.5 px-2 text-right">Rate</th><th className="py-2.5 px-2 text-right">GST</th>
                <th className="py-2.5 px-2 text-right">Amount</th></tr></thead>
              <tbody>
                {inv.items.map((i,k)=>(
                  <tr key={k} className="border-b border-neutral-100">
                    <td className="py-2.5 px-2 font-medium [overflow-wrap:anywhere]">{i.name}{i.discount?` (−${i.discount}%)`:""}</td>
                    <td className="py-2.5 px-2 text-right">{i.qty}</td>
                    <td className="py-2.5 px-2 text-right">{inr2(i.price)}</td>
                    <td className="py-2.5 px-2 text-right">{i.gst}%</td>
                    <td className="py-2.5 px-2 text-right font-semibold">{inr2(i.amount+i.gstAmt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid sm:grid-cols-2 gap-5 mt-5">
            <div className="text-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-neutral-500 mb-1.5">GST breakup</p>
              {gstByRate.map(([rate,v])=>(
                <p key={rate} className="flex justify-between gap-3 py-0.5 flex-wrap">
                  <span>GST {rate}% on {inr2(v.taxable)}</span>
                  <span>CGST {inr2(v.gst/2)} + SGST {inr2(v.gst/2)}</span>
                </p>
              ))}
              <p className="mt-3 text-neutral-600">Payment: <strong className="text-neutral-800">{inv.method}</strong></p>
            </div>
            <dl className="text-sm space-y-1.5">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr2(inv.subtotal)}</dd></div>
              {inv.discountAmt>0 && <div className="flex justify-between"><dt>Discount</dt><dd>− {inr2(inv.discountAmt)}</dd></div>}
              <div className="flex justify-between"><dt>CGST</dt><dd>{inr2(inv.gstTotal/2)}</dd></div>
              <div className="flex justify-between"><dt>SGST</dt><dd>{inr2(inv.gstTotal/2)}</dd></div>
              <div className="flex justify-between border-t-2 border-neutral-800 pt-2 font-bold text-lg"><dt>Total</dt><dd className="font-display">{inr(inv.total)}</dd></div>
              <div className="flex justify-between"><dt>Paid (mila)</dt><dd>{inr(inv.paid)}</dd></div>
              <div className="flex justify-between"><dt>Balance due (baki)</dt><dd className={inv.balance>0?"text-[var(--danger)] font-bold":""}>{inr(inv.balance)}</dd></div>
            </dl>
          </div>
          <p className="mt-5 border-t border-dashed border-neutral-300 pt-3 text-sm">
            <span className="text-neutral-500">Amount in words: </span><strong>{words(inv.total)}</strong>
          </p>
          {(shop.bankName||shop.upiId) && (
            <div className="mt-4 rounded-2xl bg-neutral-50 border border-neutral-200 px-4 py-3 text-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Payment ke liye Bank / UPI</p>
              {shop.bankName && <p className="mt-1 [overflow-wrap:anywhere]">{shop.bankName}{shop.accountNo?` · A/C ${shop.accountNo}`:""}{shop.ifsc?` · IFSC ${shop.ifsc}`:""}</p>}
              {shop.upiId && <p className="[overflow-wrap:anywhere]">UPI ID: <strong>{shop.upiId}</strong></p>}
            </div>
          )}
          <p className="mt-4 text-sm text-neutral-500">Dhanyavaad! {shop.shopName} se kharidne ke liye shukriya.</p>
          </div>
        </article>
      </div>
    </div>
  </div>;
}

/* ---------------- Products ---------------- */
const blankProduct:Product={id:"new",name:"",sku:"",category:"Grocery",purchase:0,price:0,gst:18,stock:0,unit:"pc"};
function stockStyle(stock:number){
  if(stock<=0) return {label:"Khatam!",cls:"bg-[var(--danger-soft)] text-[var(--danger)]",bar:"var(--danger)"};
  if(stock<=10) return {label:"Low Stock",cls:"bg-[var(--warn-soft)] text-[var(--warn)]",bar:"var(--accent)"};
  return {label:"Stock OK",cls:"bg-[var(--ok-soft)] text-[var(--ok)]",bar:"var(--primary)"};
}
function Products({products,busy,autoOpen,onAutoOpened,onSave,onDelete}:{products:Product[];busy:boolean;
  autoOpen:boolean;onAutoOpened:()=>void;onSave:(p:Product,isNew:boolean)=>void;onDelete:(p:Product)=>void}){
  const [q,setQ]=useState(""); const [cat,setCat]=useState("All");
  const [form,setForm]=useState<Product|null>(null); const [confirmDel,setConfirmDel]=useState<string|null>(null);
  const [error,setError]=useState("");
  useEffect(()=>{ if(autoOpen){ setForm({...blankProduct}); setError(""); onAutoOpened(); } },[autoOpen]);
  const cats=["All",...Array.from(new Set(products.map(p=>p.category)))];
  const filtered=products.filter(p=>{
    const s=q.trim().toLowerCase();
    return (cat==="All"||p.category===cat)&&(!s||p.name.toLowerCase().includes(s)||p.sku.includes(s));
  });
  const num=(v:string)=>Math.max(0,Number(v)||0);
  const submit=()=>{
    if(!form) return;
    if(!form.name.trim()){ setError("Product ka naam zaroor likho."); return; }
    if(form.price<=0){ setError("Bechne ki keemat ₹0 se zyada honi chahiye."); return; }
    setError(""); onSave({...form,name:form.name.trim()},form.id==="new"); setForm(null);
  };
  return <div>
    <div className="flex flex-wrap gap-2.5 mb-3">
      <SearchBox value={q} onChange={setQ} placeholder="Naam ya barcode khojo…"/>
      <button onClick={()=>{setForm({...blankProduct});setError("");}}
        className="flex items-center gap-1.5 rounded-2xl text-white font-bold px-5 py-3 text-sm shadow-lg"
        style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}><Plus size={16}/> Product Add Karo</button>
    </div>
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-4">
      {cats.map(c=><Chip key={c} active={cat===c} onClick={()=>setCat(c)}>{c==="All"?"Sab Category":c}</Chip>)}
    </div>

    {form && <Modal title={form.id==="new"?"Naya Product Add Karo":"Product Badlo"} onClose={()=>setForm(null)}>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2"><Field label="Naam *"><input autoFocus value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={inputCls} placeholder="Jaise: Tata Tea Gold 500g"/></Field></div>
        <Field label="SKU / Barcode"><input value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className={inputCls}/></Field>
        <Field label="Category"><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className={inputCls} list="cats"/>
          <datalist id="cats">{cats.filter(c=>c!=="All").map(c=><option key={c} value={c}/>)}</datalist></Field>
        <Field label="Kharid keemat ₹"><input type="number" min={0} value={form.purchase||""} onChange={e=>setForm({...form,purchase:num(e.target.value)})} className={inputCls}/></Field>
        <Field label="Bechne ki keemat ₹ *"><input type="number" min={0} value={form.price||""} onChange={e=>setForm({...form,price:num(e.target.value)})} className={inputCls}/></Field>
        <Field label="GST %"><select value={form.gst} onChange={e=>setForm({...form,gst:Number(e.target.value)})} className={inputCls}>
          {[0,5,12,18,28].map(g=><option key={g} value={g}>{g}%</option>)}</select></Field>
        <Field label="Stock kitna hai"><input type="number" min={0} value={form.stock||""} onChange={e=>setForm({...form,stock:num(e.target.value)})} className={inputCls}/></Field>
        <Field label="Unit"><select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} className={inputCls}>
          {["pc","pkt","kg","g","L","ml","bag","btl","pack","box","dozen"].map(u=><option key={u}>{u}</option>)}</select></Field>
        {form.price>0 && form.purchase>0 && (
          <div className="flex items-end pb-1 text-sm">Munafa: <strong className="ml-1.5 text-[var(--ok)]">{inr(form.price-form.purchase)} / {form.unit}</strong></div>
        )}
      </div>
      {error && <p className="mt-4 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
      <div className="flex flex-wrap gap-2 mt-6">
        <button disabled={busy} onClick={submit} className="flex items-center gap-1.5 rounded-2xl text-white font-bold px-6 py-3 text-sm disabled:opacity-50 shadow-lg"
          style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}><Save size={16}/> {busy?"Save ho raha hai…":"Save Karo"}</button>
        <button onClick={()=>setForm(null)} className="rounded-2xl border border-[var(--line)] bg-white font-bold px-6 py-3 text-sm">Cancel</button>
      </div>
    </Modal>}

    {filtered.length===0
      ? <section className={cardCls}><Empty icon={Package} text="Aisa koi product nahi mila. Upar se naya add karo!"/></section>
      : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filtered.map(p=>{
          const st=stockStyle(p.stock);
          return <section key={p.id} className={`${cardCls} card-hover p-5`}>
            <div className="flex items-start gap-3">
              <span className="grid place-items-center w-12 h-12 shrink-0 rounded-2xl bg-[var(--ok-soft)] text-[var(--primary)] font-display text-xl font-bold">
                {p.name.trim().charAt(0).toUpperCase()}
              </span>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold leading-snug [overflow-wrap:anywhere]">{p.name}</h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">{p.category} · SKU {p.sku||"—"} · GST {p.gst}%</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${st.cls}`}>{st.label}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3 mt-4">
              <p className="font-display text-2xl font-bold">{inr(p.price)}<span className="text-xs font-sans font-medium text-[var(--muted)]"> /{p.unit}</span></p>
              <p className="text-xs text-[var(--muted)]">kharid {inr(p.purchase)}</p>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[var(--muted)] font-medium">Stock</span>
                <span className="font-bold">{p.stock} {p.unit}</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--surface2)] overflow-hidden">
                <div className="h-full rounded-full" style={{width:Math.min(100,p.stock)+"%" ,background:st.bar}}/>
              </div>
            </div>
            <div className="flex gap-2 mt-4 pt-4 border-t border-[var(--line)]">
              <button onClick={()=>{setForm({...p});setError("");}} className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm font-bold"><Pencil size={14}/> Badlo</button>
              {confirmDel===p.id
                ? <button disabled={busy} onClick={()=>{setConfirmDel(null);onDelete(p);}} className="flex-1 rounded-xl bg-[var(--danger)] text-white px-3 py-2.5 text-sm font-bold disabled:opacity-50">Pakka delete?</button>
                : <button onClick={()=>setConfirmDel(p.id)} className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm font-bold text-[var(--danger)]"><Trash2 size={15}/> Delete</button>}
            </div>
          </section>;
        })}
      </div>}
  </div>;
}

/* ---------------- Customers ---------------- */
const blankCustomer:Customer={id:"new",name:"",phone:"",email:"",address:"",gstin:""};
function Customers({customers,invoices,busy,autoOpen,onAutoOpened,onSave,onDelete}:{customers:Customer[];invoices:Invoice[];busy:boolean;
  autoOpen:boolean;onAutoOpened:()=>void;onSave:(c:Customer,isNew:boolean)=>void;onDelete:(c:Customer)=>void}){
  const [q,setQ]=useState(""); const [form,setForm]=useState<Customer|null>(null);
  const [confirmDel,setConfirmDel]=useState<string|null>(null); const [error,setError]=useState("");
  useEffect(()=>{ if(autoOpen){ setForm({...blankCustomer}); setError(""); onAutoOpened(); } },[autoOpen]);
  const filtered=customers.filter(c=>{ const s=q.trim().toLowerCase();
    return !s||c.name.toLowerCase().includes(s)||c.phone.includes(s)||c.email.toLowerCase().includes(s); });
  const submit=()=>{
    if(!form) return;
    if(!form.name.trim()){ setError("Grahak ka naam zaroor likho."); return; }
    if(!form.phone.trim()){ setError("Phone number zaroor likho."); return; }
    setError(""); onSave({...form,name:form.name.trim()},form.id==="new"); setForm(null);
  };
  const avatarBg=["linear-gradient(135deg,#0e7a5c,#14a37a)","linear-gradient(135deg,#6d4fc2,#8b6fe0)","linear-gradient(135deg,#1d6fb8,#3a93d8)","linear-gradient(135deg,#c26a00,#e08a00)","linear-gradient(135deg,#b42318,#d94a3d)"];
  return <div>
    <div className="flex flex-wrap gap-2.5 mb-4">
      <SearchBox value={q} onChange={setQ} placeholder="Naam, phone ya email khojo…"/>
      <button onClick={()=>{setForm({...blankCustomer});setError("");}}
        className="flex items-center gap-1.5 rounded-2xl text-white font-bold px-5 py-3 text-sm shadow-lg"
        style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}><Plus size={16}/> Customer Add Karo</button>
    </div>

    {form && <Modal title={form.id==="new"?"Naya Customer Add Karo":"Customer Badlo"} onClose={()=>setForm(null)}>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Naam *"><input autoFocus value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={inputCls}/></Field>
        <Field label="Phone *"><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={inputCls} inputMode="tel"/></Field>
        <Field label="Email"><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className={inputCls} inputMode="email"/></Field>
        <Field label="GSTIN"><input value={form.gstin} onChange={e=>setForm({...form,gstin:e.target.value.toUpperCase()})} className={inputCls}/></Field>
        <div className="sm:col-span-2"><Field label="Address (Pata)"><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className={inputCls}/></Field></div>
      </div>
      {error && <p className="mt-4 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
      <div className="flex flex-wrap gap-2 mt-6">
        <button disabled={busy} onClick={submit} className="flex items-center gap-1.5 rounded-2xl text-white font-bold px-6 py-3 text-sm disabled:opacity-50 shadow-lg"
          style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}><Save size={16}/> {busy?"Save ho raha hai…":"Save Karo"}</button>
        <button onClick={()=>setForm(null)} className="rounded-2xl border border-[var(--line)] bg-white font-bold px-6 py-3 text-sm">Cancel</button>
      </div>
    </Modal>}

    {filtered.length===0
      ? <section className={cardCls}><Empty icon={Users} text="Aisa koi grahak nahi mila. Upar se naya add karo!"/></section>
      : <div className="grid sm:grid-cols-2 gap-3.5">
      {filtered.map((c,idx)=>{
        const mine=invoices.filter(i=>i.customerId===c.id);
        const spent=mine.reduce((s,i)=>s+i.total,0); const due=mine.reduce((s,i)=>s+i.balance,0);
        const initials=c.name.trim().split(/\s+/).slice(0,2).map(w=>w.charAt(0).toUpperCase()).join("");
        return <section key={c.id} className={`${cardCls} card-hover p-5`}>
          <div className="flex items-start gap-3.5">
            <span className="grid place-items-center w-12 h-12 shrink-0 rounded-2xl text-white font-display text-lg font-bold shadow-md"
              style={{background:avatarBg[idx%avatarBg.length]}}>{initials}</span>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-lg font-bold leading-snug [overflow-wrap:anywhere]">{c.name}</h2>
              <p className="text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{c.phone}{c.email?` · ${c.email}`:""}</p>
              {c.address && <p className="text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{c.address}</p>}
              {c.gstin && <p className="text-xs text-[var(--muted)] mt-0.5">GSTIN {c.gstin}</p>}
            </div>
            {due>0 && <span className="shrink-0 rounded-full bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-bold px-2.5 py-1">{inr(due)} due</span>}
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            <div className="rounded-2xl bg-[var(--surface2)]/60 py-2.5 px-1"><p className="font-display font-bold">{mine.length}</p><p className="text-[11px] text-[var(--muted)] font-medium">Bill</p></div>
            <div className="rounded-2xl bg-[var(--surface2)]/60 py-2.5 px-1"><p className="font-display font-bold truncate">{inr(spent)}</p><p className="text-[11px] text-[var(--muted)] font-medium">Kul Kharid</p></div>
            <div className="rounded-2xl bg-[var(--surface2)]/60 py-2.5 px-1"><p className={`font-display font-bold truncate ${due>0?"text-[var(--danger)]":"text-[var(--ok)]"}`}>{inr(due)}</p><p className="text-[11px] text-[var(--muted)] font-medium">Baki Due</p></div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={()=>{setForm({...c});setError("");}} className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm font-bold"><Pencil size={14}/> Badlo</button>
            {confirmDel===c.id
              ? <button disabled={busy} onClick={()=>{setConfirmDel(null);onDelete(c);}} className="flex-1 rounded-xl bg-[var(--danger)] text-white px-3 py-2.5 text-sm font-bold disabled:opacity-50">Pakka delete?</button>
              : <button onClick={()=>setConfirmDel(c.id)} className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm font-bold text-[var(--danger)]"><Trash2 size={15}/> Delete</button>}
          </div>
        </section>;
      })}
    </div>}
  </div>;
}

/* ---------------- Reports ---------------- */
function Reports({invoices,purchases,expenses}:{invoices:Invoice[];purchases:Purchase[];expenses:Expense[]}){
  const [from,setFrom]=useState(todayStr(29)); const [to,setTo]=useState(todayStr(0));
  const [preset,setPreset]=useState("30 days");
  const inRange=invoices.filter(i=>i.date>=from&&i.date<=to);
  const sales=inRange.reduce((s,i)=>s+i.total,0);
  const gst=inRange.reduce((s,i)=>s+i.gstTotal,0);
  const collected=inRange.reduce((s,i)=>s+i.paid,0);
  const due=inRange.reduce((s,i)=>s+i.balance,0);
  const top=useMemo(()=>{
    const m:Record<string,{qty:number;amt:number}>={};
    inRange.forEach(i=>i.items.forEach(li=>{ if(!m[li.name]) m[li.name]={qty:0,amt:0}; m[li.name].qty+=li.qty; m[li.name].amt+=li.amount+li.gstAmt; }));
    return Object.entries(m).sort((a,b)=>b[1].amt-a[1].amt).slice(0,5);
  },[invoices,from,to]);
  const methods=PAY_METHODS.map(m=>({...m,
    total:inRange.filter(i=>i.method===m.id).reduce((s,i)=>s+i.total,0),
    count:inRange.filter(i=>i.method===m.id).length}));
  const maxM=Math.max(1,...methods.map(x=>x.total));
  const maxT=Math.max(1,...top.map(([,v])=>v.amt));
  const cards=[
    {label:"Total Sales (Bikri)",value:inr(sales),icon:TrendingUp,bg:"linear-gradient(135deg,#0e7a5c,#14a37a)"},
    {label:"GST Jama Hua",value:inr(gst),icon:FileText,bg:"linear-gradient(135deg,#6d4fc2,#8b6fe0)"},
    {label:"Paisa Mila",value:inr(collected),icon:Wallet,bg:"linear-gradient(135deg,#1d6fb8,#3a93d8)"},
    {label:"Abhi Due Hai",value:inr(due),icon:IndianRupee,bg:"linear-gradient(135deg,#b42318,#d94a3d)"},
  ];
  return <div className="space-y-4">
    <section className={`${cardCls} p-5 flex flex-wrap items-end gap-3`}>
      <Field label="Kab se (From)"><input type="date" value={from} onChange={e=>{setFrom(e.target.value);setPreset("");}} className={inputCls}/></Field>
      <Field label="Kab tak (To)"><input type="date" value={to} onChange={e=>{setTo(e.target.value);setPreset("");}} className={inputCls}/></Field>
      <div className="flex gap-2 flex-wrap">
        {[["Today","Aaj",0],["7 days","7 din",6],["30 days","30 din",29]].map(([v,label,off])=>(
          <Chip key={v as string} active={preset===v} onClick={()=>{setPreset(v as string);setFrom(todayStr(off as number));setTo(todayStr(0));}}>{label}</Chip>
        ))}
      </div>
      <p className="text-sm text-[var(--muted)] ml-auto">{fmtDate(from)} — {fmtDate(to)} · {inRange.length} bill</p>
    </section>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map(s=>(
        <div key={s.label} className={`${cardCls} card-hover p-4 sm:p-5`}>
          <span className="grid place-items-center w-11 h-11 rounded-2xl text-white shadow-md" style={{background:s.bg}}><s.icon size={21}/></span>
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)] mt-3.5">{s.label}</p>
          <p className="font-display text-[clamp(1.35rem,4vw,1.9rem)] font-bold mt-0.5 leading-none">{s.value}</p>
          <p className="text-xs text-[var(--muted)] mt-1.5">{inRange.length} bill is samay me</p>
        </div>
      ))}
    </div>
    <div className="grid lg:grid-cols-2 gap-4">
      <section className={`${cardCls} p-5 sm:p-6`}>
        <h2 className="font-display text-xl font-bold mb-4">Sabse Zyada Bikne Wala Samaan</h2>
        {top.length===0 ? <Empty icon={BarChart3} text="Is samay me koi bikri nahi hui."/> :
        <ul className="space-y-4">{top.map(([name,v],idx)=>(
          <li key={name}>
            <div className="flex justify-between gap-3 text-sm mb-1.5">
              <span className="min-w-0 [overflow-wrap:anywhere] font-medium"><span className="font-display font-bold text-[var(--accent)] mr-1.5">{idx+1}.</span>{name} <span className="text-[var(--muted)]">× {v.qty}</span></span>
              <span className="font-bold shrink-0">{inr(v.amt)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--surface2)] overflow-hidden">
              <div className="w-grow h-full rounded-full" style={{"--w":(v.amt/maxT*100)+"%",width:(v.amt/maxT*100)+"%",background:"linear-gradient(90deg,var(--accent2),var(--accent))"} as React.CSSProperties}/>
            </div>
          </li>))}</ul>}
      </section>
      <section className={`${cardCls} p-5 sm:p-6`}>
        <h2 className="font-display text-xl font-bold mb-4">Payment Kaise Aaya</h2>
        <ul className="space-y-4">{methods.map(x=>(
          <li key={x.id}>
            <div className="flex justify-between gap-3 text-sm mb-1.5">
              <span className="font-medium flex items-center gap-2"><x.icon size={16} className="text-[var(--primary)]"/>{x.label} <span className="text-[var(--muted)]">· {x.count} bill</span></span>
              <span className="font-bold">{inr(x.total)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--surface2)] overflow-hidden">
              <div className="w-grow h-full rounded-full" style={{"--w":(x.total/maxM*100)+"%",width:(x.total/maxM*100)+"%",background:"linear-gradient(90deg,#1a9c77,var(--primary-dark))"} as React.CSSProperties}/>
            </div>
          </li>))}</ul>
        <p className="text-sm text-[var(--muted)] mt-5 pt-4 border-t border-[var(--line)]">
          CGST {inr(gst/2)} + SGST {inr(gst/2)} = <strong className="text-[var(--ink)]">{inr(gst)} GST</strong> is samay me.</p>
      </section>
    </div>
    <GstAndProfit invoices={inRange} purchases={purchases.filter(p=>p.date>=from&&p.date<=to)}
      expenses={expenses.filter(e=>e.date>=from&&e.date<=to)} sales={sales}/>
  </div>;
}

function GstAndProfit({invoices,purchases,expenses,sales}:{invoices:Invoice[];purchases:Purchase[];expenses:Expense[];sales:number}){
  const byRate=useMemo(()=>{
    const m:Record<number,{taxable:number;gst:number}>={};
    invoices.forEach(i=>i.items.forEach(li=>{
      if(!m[li.gst]) m[li.gst]={taxable:0,gst:0};
      m[li.gst].taxable+=li.amount; m[li.gst].gst+=li.gstAmt;
    }));
    return Object.entries(m).sort((a,b)=>Number(a[0])-Number(b[0]));
  },[invoices]);
  const taxable=byRate.reduce((s,[,v])=>s+v.taxable,0);
  const gstTotal=byRate.reduce((s,[,v])=>s+v.gst,0);
  const purchaseTotal=purchases.reduce((s,p)=>s+p.total,0);
  const expenseTotal=expenses.reduce((s,e)=>s+e.amount,0);
  const profit=sales-purchaseTotal-expenseTotal;
  return <div className="grid lg:grid-cols-2 gap-4">
    <section className={`${cardCls} p-5 sm:p-6 overflow-x-auto`}>
      <h2 className="font-display text-xl font-bold mb-4">GST Report Summary</h2>
      {byRate.length===0 ? <Empty icon={FileText} text="Is samay me koi bill nahi bana."/> :
      <table className="w-full text-sm min-w-[380px]">
        <thead><tr className="text-left text-xs uppercase tracking-wide text-[var(--muted)] border-b border-[var(--line)]">
          <th className="py-2 pr-2">GST Rate</th><th className="py-2 pr-2 text-right">Taxable</th>
          <th className="py-2 pr-2 text-right">CGST</th><th className="py-2 text-right">SGST</th></tr></thead>
        <tbody>
          {byRate.map(([rate,v])=>(
            <tr key={rate} className="border-b border-[var(--line)]/60">
              <td className="py-2.5 pr-2 font-bold">{rate}%</td>
              <td className="py-2.5 pr-2 text-right">{inr2(v.taxable)}</td>
              <td className="py-2.5 pr-2 text-right">{inr2(v.gst/2)}</td>
              <td className="py-2.5 text-right">{inr2(v.gst/2)}</td>
            </tr>))}
          <tr className="font-bold">
            <td className="py-2.5 pr-2">Kul</td>
            <td className="py-2.5 pr-2 text-right">{inr2(taxable)}</td>
            <td className="py-2.5 pr-2 text-right">{inr2(gstTotal/2)}</td>
            <td className="py-2.5 text-right">{inr2(gstTotal/2)}</td>
          </tr>
        </tbody>
      </table>}
      <p className="text-sm text-[var(--muted)] mt-3">Sarkar ko dena GST: <strong className="text-[var(--ink)]">{inr(gstTotal)}</strong> (CGST + SGST)</p>
    </section>
    <section className="rounded-3xl text-[#f0ead8] p-5 sm:p-6 shadow-xl" style={{background:"linear-gradient(155deg,#16402f,var(--ink))"}}>
      <h2 className="font-display text-xl font-bold mb-4">Profit &amp; Loss (Munafa / Ghata)</h2>
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between"><dt className="text-[#c9d4c4]">Sales (bikri)</dt><dd className="font-bold">{inr(sales)}</dd></div>
        <div className="flex justify-between"><dt className="text-[#c9d4c4]">− Purchase (maal kharida)</dt><dd className="font-bold">{inr(purchaseTotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-[#c9d4c4]">− Expenses (kharcha)</dt><dd className="font-bold">{inr(expenseTotal)}</dd></div>
        <div className="border-t border-dashed border-white/25 pt-4 flex justify-between items-baseline gap-3">
          <dt className="font-bold">{profit>=0?"Net Profit (munafa)":"Net Loss (ghata)"}</dt>
          <dd className={`font-display text-[clamp(1.8rem,6vw,2.5rem)] font-bold leading-none ${profit>=0?"text-[var(--accent2)]":"text-[#fda29b]"}`}>{inr(Math.abs(profit))}</dd>
        </div>
      </dl>
      <p className="text-xs text-[#a9b3a4] mt-4">Upar chuni hui date range ka hisab hai. Purchase entry aur kharcha likhte rahoge to munafa sahi dikhega.</p>
    </section>
  </div>;
}

/* ---------------- Settings ---------------- */
function SettingsForm({shop,busy,onSave}:{shop:Shop;busy:boolean;onSave:(s:Shop)=>void}){
  const [form,setForm]=useState<Shop>(shop);
  useEffect(()=>{ setForm(shop); },[shop]);
  const [error,setError]=useState("");
  const submit=()=>{
    if(!form.shopName.trim()){ setError("Shop ka naam zaroor likho."); return; }
    setError(""); onSave({...form,shopName:form.shopName.trim(),prefix:(form.prefix||"INV").trim().toUpperCase()});
  };
  return <div className="grid lg:grid-cols-5 gap-4 items-start">
    <section className={`${cardCls} lg:col-span-3 p-5 sm:p-7`}>
      <p className="text-sm text-[var(--muted)] mb-5">Ye jaankari har bill par chhapti hai. Badal kar Save dabao.</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Shop ka naam *"><input value={form.shopName} onChange={e=>setForm({...form,shopName:e.target.value})} className={inputCls}/></Field>
        <Field label="Malik ka naam (Owner)"><input value={form.owner} onChange={e=>setForm({...form,owner:e.target.value})} className={inputCls}/></Field>
        <Field label="Phone"><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={inputCls} inputMode="tel"/></Field>
        <Field label="GSTIN"><input value={form.gstin} onChange={e=>setForm({...form,gstin:e.target.value.toUpperCase()})} className={inputCls}/></Field>
        <div className="sm:col-span-2"><Field label="Address (Pata)"><textarea value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className={inputCls} rows={2}/></Field></div>
        <Field label="Bill number prefix"><input value={form.prefix} onChange={e=>setForm({...form,prefix:e.target.value})} className={inputCls} placeholder="INV"/></Field>
        <div className="sm:col-span-2 pt-2"><p className="font-display text-lg font-bold">Bank / UPI Details <span className="text-sm font-sans font-medium text-[var(--muted)]">(bill par dikhega)</span></p></div>
        <Field label="Bank ka naam"><input value={form.bankName||""} onChange={e=>setForm({...form,bankName:e.target.value})} className={inputCls}/></Field>
        <Field label="Account number"><input value={form.accountNo||""} onChange={e=>setForm({...form,accountNo:e.target.value})} className={inputCls} inputMode="numeric"/></Field>
        <Field label="IFSC code"><input value={form.ifsc||""} onChange={e=>setForm({...form,ifsc:e.target.value.toUpperCase()})} className={inputCls}/></Field>
        <Field label="UPI ID"><input value={form.upiId||""} onChange={e=>setForm({...form,upiId:e.target.value})} className={inputCls} placeholder="naam@upi"/></Field>
        <div className="flex items-end pb-1 text-sm text-[var(--muted)]">Agla bill aisa dikhega <strong className="text-[var(--ink)] ml-1.5">{(form.prefix||"INV").toUpperCase()}-1006</strong></div>
      </div>
      {error && <p className="mt-4 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
      <button disabled={busy} onClick={submit}
        className="mt-6 flex items-center gap-2 rounded-2xl text-white font-bold px-7 py-3.5 text-sm disabled:opacity-50 shadow-lg"
        style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}>
        <Save size={16}/> {busy?"Save ho raha hai…":"Save Karo"}
      </button>
    </section>
    <section className="lg:col-span-2 rounded-3xl text-[#f0ead8] p-6 shadow-2xl relative overflow-hidden"
      style={{background:"linear-gradient(160deg,#16402f,var(--ink))"}}>
      <div aria-hidden className="blob absolute -right-14 -top-14 w-40 h-40 rounded-full bg-[var(--accent)]/25 blur-2xl"/>
      <div className="relative">
        <span className="grid place-items-center w-14 h-14 rounded-2xl text-white shadow-lg" style={{background:"linear-gradient(135deg,var(--accent2),var(--accent))"}}><Store size={28}/></span>
        <p className="text-xs font-bold uppercase tracking-widest text-[#a9b3a4] mt-5">Bill par aisa dikhega</p>
        <p className="font-display text-2xl font-bold mt-1.5 [overflow-wrap:anywhere]">{form.shopName||"Shop ka naam"}</p>
        <p className="text-sm text-[#c9d4c4] mt-1 [overflow-wrap:anywhere]">{form.address}</p>
        <p className="text-sm text-[#c9d4c4]">{form.phone}{form.gstin?` · GSTIN ${form.gstin}`:""}</p>
        <p className="text-sm text-[#a9b3a4] mt-4 pt-4 border-t border-white/10">Malik: {form.owner||"—"}</p>
      </div>
    </section>
  </div>;
}

/* ---------------- Udhaar Ledger ---------------- */
function Ledger({customers,invoices,payments,busy,onReceive}:{customers:Customer[];invoices:Invoice[];payments:Payment[];busy:boolean;
  onReceive:(c:Customer,amount:number,method:string)=>void}){
  const [openId,setOpenId]=useState<string|null>(null);
  const [amount,setAmount]=useState(""); const [method,setMethod]=useState("Cash"); const [error,setError]=useState("");
  const rows=customers.map(c=>{
    const mine=invoices.filter(i=>i.customerId===c.id);
    return {c,billed:mine.reduce((s,i)=>s+i.total,0),due:mine.reduce((s,i)=>s+i.balance,0),count:mine.length};
  }).sort((a,b)=>b.due-a.due);
  const totalDue=rows.reduce((s,r)=>s+r.due,0);
  return <div className="space-y-4">
    <section className="rounded-3xl text-[#f0ead8] p-5 sm:p-6 shadow-xl" style={{background:"linear-gradient(140deg,#16402f,var(--ink))"}}>
      <p className="text-xs font-bold uppercase tracking-widest text-[#a9b3a4]">Kul Udhaar Baki (sab grahak)</p>
      <p className="font-display text-[clamp(2rem,7vw,3rem)] font-bold text-[var(--accent2)] leading-tight">{inr(totalDue)}</p>
      <p className="text-sm text-[#c9d4c4]">Grahak par tap karo — uska poora khata khulega, wahi se payment bhi le sakte ho.</p>
    </section>
    {rows.length===0 ? <section className={cardCls}><Empty icon={NotebookText} text="Abhi koi grahak nahi hai."/></section> :
    <div className="space-y-3">{rows.map(({c,billed,due,count})=>{
      const open=openId===c.id;
      const entries=[
        ...invoices.filter(i=>i.customerId===c.id).map(i=>({date:i.date,label:`Bill ${i.number}`,debit:i.total,credit:i.paid})),
        ...payments.filter(p=>p.customerId===c.id).map(p=>({date:p.date,label:`Payment mila (${p.method})`,debit:0,credit:p.amount})),
      ].sort((a,b)=>b.date.localeCompare(a.date));
      return <section key={c.id} className={`${cardCls} p-5`}>
        <button className="w-full flex flex-wrap items-center gap-x-4 gap-y-2 text-left" onClick={()=>{setOpenId(open?null:c.id);setAmount(due?String(due):"");setError("");}}>
          <span className="flex-1 min-w-[150px]">
            <span className="block font-display text-lg font-bold [overflow-wrap:anywhere]">{c.name}</span>
            <span className="block text-xs text-[var(--muted)]">{c.phone} · {count} bill · kul {inr(billed)}</span>
          </span>
          <span className={`font-display text-xl font-bold ${due>0?"text-[var(--danger)]":"text-[var(--ok)]"}`}>{due>0?inr(due)+" due":"Hisab saaf ✓"}</span>
          <ChevronRight size={18} className={open?"rotate-90":""}/>
        </button>
        {open && <div className="mt-4 pt-4 border-t border-[var(--line)] space-y-4">
          {entries.length===0 ? <p className="text-sm text-[var(--muted)]">Is grahak ka abhi koi bill nahi bana.</p> :
          <ul className="divide-y divide-[var(--line)] text-sm">
            {entries.map((e,k)=>(
              <li key={k} className="flex flex-wrap gap-x-4 gap-y-0.5 py-2.5">
                <span className="text-[var(--muted)] w-24 shrink-0">{fmtDate(e.date)}</span>
                <span className="flex-1 min-w-[130px] font-medium">{e.label}</span>
                {e.debit>0 && <span>Bill <strong>{inr(e.debit)}</strong></span>}
                {e.credit>0 && <span className="text-[var(--ok)]">Mila <strong>{inr(e.credit)}</strong></span>}
              </li>))}
          </ul>}
          {due>0 && <div className="rounded-2xl bg-[var(--ok-soft)] p-4">
            <p className="font-bold flex items-center gap-2"><HandCoins size={18} className="text-[var(--ok)]"/> Payment Receive Karo</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <input type="number" min={1} value={amount} onChange={e=>setAmount(e.target.value)} aria-label="Kitna paisa mila"
                className={inputCls+" !w-36 font-bold"} placeholder="₹ Amount"/>
              <select value={method} onChange={e=>setMethod(e.target.value)} aria-label="Payment method" className={inputCls+" !w-auto"}>
                {PAY_METHODS.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
              <button disabled={busy} onClick={()=>{
                  const amt=Number(amount)||0;
                  if(amt<=0){ setError("Amount likho — kitna paisa mila?"); return; }
                  if(amt>due){ setError(`Due sirf ${inr(due)} hai, usse zyada nahi le sakte.`); return; }
                  setError(""); onReceive(c,amt,method);
                }}
                className="rounded-2xl text-white font-bold px-5 py-2.5 text-sm disabled:opacity-50 shadow"
                style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}>Paisa Mil Gaya</button>
            </div>
            {error && <p className="mt-2 text-sm font-bold text-[var(--danger)]">{error}</p>}
          </div>}
        </div>}
      </section>;
    })}</div>}
  </div>;
}

/* ---------------- Suppliers + Purchase ---------------- */
function Suppliers({suppliers,purchases,products,busy,onAddSupplier,onDeleteSupplier,onPurchase}:
  {suppliers:Supplier[];purchases:Purchase[];products:Product[];busy:boolean;
   onAddSupplier:(s:Supplier)=>void;onDeleteSupplier:(s:Supplier)=>void;onPurchase:(p:Purchase,prod:Product)=>void}){
  const [showSup,setShowSup]=useState(false); const [showPur,setShowPur]=useState(false);
  const [sup,setSup]=useState({name:"",phone:"",gstin:"",address:""});
  const [pur,setPur]=useState({supplierId:"",productId:"",qty:"",rate:""});
  const [error,setError]=useState(""); const [confirmDel,setConfirmDel]=useState<string|null>(null);
  const prod=products.find(p=>p.id===pur.productId);
  const purTotal=(Number(pur.qty)||0)*(Number(pur.rate)||0);
  const sorted=[...purchases].sort((a,b)=>b.date.localeCompare(a.date));
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2.5">
      <button onClick={()=>{setShowPur(true);setError("");setPur({supplierId:suppliers[0]?.id||"",productId:products[0]?.id||"",qty:"",rate:products[0]?String(products[0].purchase):""});}}
        className="flex items-center gap-1.5 rounded-2xl text-white font-bold px-5 py-3 text-sm shadow-lg"
        style={{background:"linear-gradient(120deg,var(--accent),#c26a00)"}}><Truck size={16}/> Purchase Entry (Maal Aaya)</button>
      <button onClick={()=>{setShowSup(true);setError("");}}
        className="flex items-center gap-1.5 rounded-2xl text-white font-bold px-5 py-3 text-sm shadow-lg"
        style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}><Plus size={16}/> Supplier Add Karo</button>
      <p className="text-sm text-[var(--muted)] self-center">Kul purchase: <strong className="text-[var(--ink)]">{inr(purchases.reduce((s,p)=>s+p.total,0))}</strong></p>
    </div>

    {showSup && <Modal title="Naya Supplier" onClose={()=>setShowSup(false)}>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Supplier ka naam *"><input autoFocus value={sup.name} onChange={e=>setSup({...sup,name:e.target.value})} className={inputCls}/></Field>
        <Field label="Phone"><input value={sup.phone} onChange={e=>setSup({...sup,phone:e.target.value})} className={inputCls} inputMode="tel"/></Field>
        <Field label="GSTIN"><input value={sup.gstin} onChange={e=>setSup({...sup,gstin:e.target.value.toUpperCase()})} className={inputCls}/></Field>
        <Field label="Address"><input value={sup.address} onChange={e=>setSup({...sup,address:e.target.value})} className={inputCls}/></Field>
      </div>
      {error && <p className="mt-4 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
      <div className="flex gap-2 mt-6">
        <button disabled={busy} onClick={()=>{ if(!sup.name.trim()){setError("Supplier ka naam zaroor likho.");return;}
            onAddSupplier({id:"new",...sup,name:sup.name.trim()}); setSup({name:"",phone:"",gstin:"",address:""}); setShowSup(false); }}
          className="rounded-2xl text-white font-bold px-6 py-3 text-sm disabled:opacity-50 shadow-lg" style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}>Save Karo</button>
        <button onClick={()=>setShowSup(false)} className="rounded-2xl border border-[var(--line)] bg-white font-bold px-6 py-3 text-sm">Cancel</button>
      </div>
    </Modal>}

    {showPur && <Modal title="Purchase Entry — Maal Aaya" onClose={()=>setShowPur(false)}>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Supplier (kisse liya)">
          <select value={pur.supplierId} onChange={e=>setPur({...pur,supplierId:e.target.value})} className={inputCls}>
            {suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select></Field>
        <Field label="Product (kaunsa maal)">
          <select value={pur.productId} onChange={e=>{ const p=products.find(x=>x.id===e.target.value);
              setPur({...pur,productId:e.target.value,rate:p?String(p.purchase):pur.rate}); }} className={inputCls}>
            {products.map(p=><option key={p.id} value={p.id}>{p.name} (stock {p.stock})</option>)}
          </select></Field>
        <Field label="Quantity (kitna aaya)"><input type="number" min={1} value={pur.qty} onChange={e=>setPur({...pur,qty:e.target.value})} className={inputCls}/></Field>
        <Field label="Rate ₹ per piece"><input type="number" min={0} value={pur.rate} onChange={e=>setPur({...pur,rate:e.target.value})} className={inputCls}/></Field>
      </div>
      <p className="mt-4 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm">
        Kul: <strong className="font-display text-lg">{inr(purTotal)}</strong>
        {prod && <> · Save karte hi <strong>{prod.name}</strong> ka stock {prod.stock} se badh kar <strong>{prod.stock+(Number(pur.qty)||0)} {prod.unit}</strong> ho jayega.</>}
      </p>
      {error && <p className="mt-3 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
      <div className="flex gap-2 mt-6">
        <button disabled={busy} onClick={()=>{
            const qty=Number(pur.qty)||0, rate=Number(pur.rate)||0;
            const supplier=suppliers.find(s=>s.id===pur.supplierId);
            if(!supplier){ setError("Pehle ek supplier add karo."); return; }
            if(!prod){ setError("Product chuno."); return; }
            if(qty<=0){ setError("Quantity likho — kitna maal aaya?"); return; }
            if(rate<=0){ setError("Rate likho — kitne rupaye per piece?"); return; }
            onPurchase({id:"new",date:todayStr(0),supplierId:supplier.id,supplierName:supplier.name,
              productId:prod.id,productName:prod.name,qty,rate,total:qty*rate},
              {...prod,stock:prod.stock+qty,purchase:rate});
            setShowPur(false);
          }}
          className="rounded-2xl text-white font-bold px-6 py-3 text-sm disabled:opacity-50 shadow-lg" style={{background:"linear-gradient(120deg,var(--accent),#c26a00)"}}>Purchase Save Karo</button>
        <button onClick={()=>setShowPur(false)} className="rounded-2xl border border-[var(--line)] bg-white font-bold px-6 py-3 text-sm">Cancel</button>
      </div>
    </Modal>}

    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
      {suppliers.map(s=>{
        const mine=purchases.filter(p=>p.supplierId===s.id);
        return <section key={s.id} className={`${cardCls} card-hover p-5`}>
          <div className="flex items-start gap-3">
            <span className="grid place-items-center w-11 h-11 shrink-0 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]"><Truck size={20}/></span>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold [overflow-wrap:anywhere]">{s.name}</h2>
              <p className="text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{s.phone}{s.address?` · ${s.address}`:""}</p>
              {s.gstin && <p className="text-xs text-[var(--muted)]">GSTIN {s.gstin}</p>}
            </div>
          </div>
          <p className="text-sm mt-3">{mine.length} purchase · kul <strong>{inr(mine.reduce((a,p)=>a+p.total,0))}</strong></p>
          {confirmDel===s.id
            ? <button disabled={busy} onClick={()=>{setConfirmDel(null);onDeleteSupplier(s);}} className="mt-3 w-full rounded-xl bg-[var(--danger)] text-white px-3 py-2.5 text-sm font-bold disabled:opacity-50">Pakka delete?</button>
            : <button onClick={()=>setConfirmDel(s.id)} className="mt-3 flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm font-bold text-[var(--danger)]"><Trash2 size={15}/> Delete</button>}
        </section>;
      })}
    </div>

    <section className={`${cardCls} overflow-hidden`}>
      <h2 className="font-display text-xl font-bold px-5 pt-5 pb-2">Purchase History</h2>
      {sorted.length===0 ? <Empty icon={Truck} text="Abhi koi purchase entry nahi hai."/> :
      <ul className="divide-y divide-[var(--line)]">
        {sorted.map(p=>(
          <li key={p.id} className="px-5 py-3.5 flex flex-wrap gap-x-4 gap-y-1 items-center text-sm">
            <span className="text-[var(--muted)] w-24 shrink-0">{fmtDate(p.date)}</span>
            <span className="flex-1 min-w-[160px]"><strong className="[overflow-wrap:anywhere]">{p.productName}</strong> × {p.qty}
              <span className="block text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{p.supplierName} · {inr(p.rate)}/piece</span></span>
            <span className="font-display font-bold text-lg">{inr(p.total)}</span>
          </li>))}
      </ul>}
    </section>
  </div>;
}

/* ---------------- Expenses ---------------- */
const EXP_CATS=["Rent (Kiraya)","Bijli Bill","Staff Salary","Transport","Packing","Chai-Pani","Repair","Dusra Kharcha"];
function Expenses({expenses,busy,onAdd,onDelete}:{expenses:Expense[];busy:boolean;onAdd:(e:Expense)=>void;onDelete:(e:Expense)=>void}){
  const [form,setForm]=useState({category:EXP_CATS[0],note:"",amount:"",method:"Cash",date:todayStr(0)});
  const [error,setError]=useState(""); const [confirmDel,setConfirmDel]=useState<string|null>(null);
  const sorted=[...expenses].sort((a,b)=>b.date.localeCompare(a.date));
  const month=sorted.filter(e=>e.date.slice(0,7)===todayStr(0).slice(0,7)).reduce((s,e)=>s+e.amount,0);
  const byCat=EXP_CATS.map(c=>({c,total:expenses.filter(e=>e.category===c).reduce((s,e)=>s+e.amount,0)})).filter(x=>x.total>0)
    .sort((a,b)=>b.total-a.total);
  const maxCat=Math.max(1,...byCat.map(x=>x.total));
  return <div className="grid lg:grid-cols-5 gap-4 items-start">
    <section className={`${cardCls} lg:col-span-2 p-5 sm:p-6`}>
      <h2 className="font-display text-xl font-bold mb-1">Kharcha Add Karo</h2>
      <p className="text-sm text-[var(--muted)] mb-4">Is mahine kul kharcha: <strong className="text-[var(--danger)]">{inr(month)}</strong></p>
      <div className="space-y-3.5">
        <Field label="Category"><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className={inputCls}>
          {EXP_CATS.map(c=><option key={c}>{c}</option>)}</select></Field>
        <Field label="Amount ₹"><input type="number" min={1} value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} className={inputCls} placeholder="Jaise: 500"/></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} className={inputCls}/></Field>
          <Field label="Kaise diya"><select value={form.method} onChange={e=>setForm({...form,method:e.target.value})} className={inputCls}>
            {PAY_METHODS.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></Field>
        </div>
        <Field label="Note (kis liye)"><input value={form.note} onChange={e=>setForm({...form,note:e.target.value})} className={inputCls}/></Field>
      </div>
      {error && <p className="mt-3 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
      <button disabled={busy} onClick={()=>{
          const amt=Number(form.amount)||0;
          if(amt<=0){ setError("Amount likho — kitna kharcha hua?"); return; }
          setError(""); onAdd({id:"new",date:form.date||todayStr(0),category:form.category,note:form.note.trim(),amount:amt,method:form.method});
          setForm({...form,note:"",amount:""});
        }}
        className="mt-5 w-full rounded-2xl text-white font-bold px-6 py-3.5 text-sm disabled:opacity-50 shadow-lg"
        style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}>Kharcha Save Karo</button>
      {byCat.length>0 && <div className="mt-6 pt-5 border-t border-[var(--line)] space-y-3.5">
        <h3 className="font-bold text-sm">Category ke hisab se</h3>
        {byCat.map(x=>(
          <div key={x.c}>
            <div className="flex justify-between text-sm mb-1"><span>{x.c}</span><strong>{inr(x.total)}</strong></div>
            <div className="h-2.5 rounded-full bg-[var(--surface2)] overflow-hidden">
              <div className="w-grow h-full rounded-full" style={{"--w":(x.total/maxCat*100)+"%",width:(x.total/maxCat*100)+"%",background:"linear-gradient(90deg,#d94a3d,var(--danger))"} as React.CSSProperties}/>
            </div>
          </div>))}
      </div>}
    </section>
    <section className={`${cardCls} lg:col-span-3 overflow-hidden`}>
      <h2 className="font-display text-xl font-bold px-5 pt-5 pb-2">Saare Kharche</h2>
      {sorted.length===0 ? <Empty icon={CircleDollarSign} text="Abhi koi kharcha nahi likha."/> :
      <ul className="divide-y divide-[var(--line)]">
        {sorted.map(e=>(
          <li key={e.id} className="px-5 py-3.5 flex flex-wrap gap-x-4 gap-y-1 items-center text-sm">
            <span className="text-[var(--muted)] w-24 shrink-0">{fmtDate(e.date)}</span>
            <span className="flex-1 min-w-[140px]"><strong>{e.category}</strong>
              <span className="block text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{e.note?e.note+" · ":""}{e.method}</span></span>
            <span className="font-display font-bold text-lg text-[var(--danger)]">− {inr(e.amount)}</span>
            {confirmDel===e.id
              ? <button disabled={busy} onClick={()=>{setConfirmDel(null);onDelete(e);}} className="rounded-xl bg-[var(--danger)] text-white px-3 py-2 text-sm font-bold disabled:opacity-50">Pakka?</button>
              : <button aria-label={"Delete "+e.category} onClick={()=>setConfirmDel(e.id)} className="rounded-xl border border-[var(--line)] bg-white px-2.5 py-2 text-[var(--danger)]"><Trash2 size={15}/></button>}
          </li>))}
      </ul>}
    </section>
  </div>;
}

/* ---------------- Staff ---------------- */
function StaffPage({staff,busy,onAdd,onDelete}:{staff:Staff[];busy:boolean;onAdd:(s:Staff)=>void;onDelete:(s:Staff)=>void}){
  const [form,setForm]=useState({name:"",phone:"",role:"Cashier"});
  const [error,setError]=useState(""); const [confirmDel,setConfirmDel]=useState<string|null>(null);
  const roleStyle=(r:string)=>r==="Admin"?"bg-[var(--violet-soft)] text-[var(--violet)]":r==="Manager"?"bg-[var(--blue-soft)] text-[var(--blue)]":"bg-[var(--ok-soft)] text-[var(--ok)]";
  return <div className="space-y-4">
    <div className="rounded-2xl bg-[var(--accent-soft)] border border-[#f3d9b8] text-[var(--warn)] px-4 py-3 text-sm font-medium flex gap-2">
      <CircleAlert size={18} className="shrink-0"/>
      <span>Staff apni ID se login karein. Password kisi ko mat batao.</span>
    </div>
    <section className={`${cardCls} p-5 sm:p-6`}>
      <h2 className="font-display text-xl font-bold mb-4">Naya Staff Add Karo</h2>
      <div className="grid sm:grid-cols-4 gap-3.5">
        <Field label="Naam *"><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={inputCls}/></Field>
        <Field label="Phone"><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={inputCls} inputMode="tel"/></Field>
        <Field label="Role"><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className={inputCls}>
          {["Admin","Manager","Cashier"].map(r=><option key={r}>{r}</option>)}</select></Field>
        <div className="flex items-end">
          <button disabled={busy} onClick={()=>{
              if(!form.name.trim()){ setError("Staff ka naam zaroor likho."); return; }
              setError(""); onAdd({id:"new",name:form.name.trim(),phone:form.phone.trim(),role:form.role});
              setForm({name:"",phone:"",role:"Cashier"});
            }}
            className="w-full flex items-center justify-center gap-1.5 rounded-2xl text-white font-bold px-5 py-3 text-sm disabled:opacity-50 shadow-lg"
            style={{background:"linear-gradient(120deg,var(--primary),#12936f)"}}><Plus size={16}/> Add Karo</button>
        </div>
      </div>
      {error && <p className="mt-3 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-2.5 text-sm font-bold">{error}</p>}
    </section>
    {staff.length===0 ? <section className={cardCls}><Empty icon={ShieldCheck} text="Abhi koi staff nahi hai."/></section> :
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
      {staff.map(s=>(
        <section key={s.id} className={`${cardCls} card-hover p-5`}>
          <div className="flex items-start gap-3">
            <span className="grid place-items-center w-12 h-12 shrink-0 rounded-2xl bg-[var(--violet-soft)] text-[var(--violet)] font-display text-lg font-bold">
              {s.name.trim().split(/\s+/).slice(0,2).map(w=>w.charAt(0).toUpperCase()).join("")}
            </span>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold [overflow-wrap:anywhere]">{s.name}</h2>
              <p className="text-xs text-[var(--muted)]">{s.phone||"—"}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${roleStyle(s.role)}`}>{s.role}</span>
          </div>
          {confirmDel===s.id
            ? <button disabled={busy} onClick={()=>{setConfirmDel(null);onDelete(s);}} className="mt-4 w-full rounded-xl bg-[var(--danger)] text-white px-3 py-2.5 text-sm font-bold disabled:opacity-50">Pakka hatao?</button>
            : <button onClick={()=>setConfirmDel(s.id)} className="mt-4 flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm font-bold text-[var(--danger)]"><Trash2 size={15}/> Hatao</button>}
        </section>
      ))}
    </div>}
  </div>;
}

/* ---------------- Activity Log ---------------- */
function ActivityPage({activities}:{activities:Activity[]}){
  return <section className={`${cardCls} overflow-hidden`}>
    <h2 className="font-display text-xl font-bold px-5 pt-5 pb-1">Kisne Kab Kya Kiya</h2>
    <p className="text-sm text-[var(--muted)] px-5 pb-3">Bill, purchase, kharcha, payment — har kaam yahan apne aap likha jata hai.</p>
    {activities.length===0 ? <Empty icon={ClipboardList} text="Abhi koi activity nahi hai. Bill banao, yahan dikhega."/> :
    <ul className="divide-y divide-[var(--line)]">
      {activities.map(a=>{
        const d=new Date(a.date);
        return <li key={a.id} className="px-5 py-3.5 flex flex-wrap gap-x-4 gap-y-1 items-center text-sm">
          <span className="grid place-items-center w-9 h-9 shrink-0 rounded-xl bg-[var(--surface2)] text-[var(--primary)]"><ClipboardList size={16}/></span>
          <span className="flex-1 min-w-[170px]"><strong>{a.action}</strong>
            <span className="block text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{a.detail}</span></span>
          <span className="text-xs text-[var(--muted)]">{isNaN(d.getTime())?a.date:d.toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</span>
        </li>;
      })}
    </ul>}
  </section>;
}

export default function App(){
  const [user,setUser]=useState<string|null>(null);
  const [mode,setMode]=useState<"login"|"register">("login");
  const [name,setName]=useState(""); const [id,setId]=useState(""); const [pass,setPass]=useState("");
  const [pass2,setPass2]=useState(""); const [show,setShow]=useState(false); const [err,setErr]=useState(""); const [ok,setOk]=useState("");
  const users=()=>{ try{ return JSON.parse(localStorage.getItem("billing-users")||"[]"); }catch{ return []; } };
  const doLogin=()=>{
    setErr(""); setOk("");
    if(!id.trim()||!pass){ setErr("ID aur Password dono likho"); return; }
    if(id.trim()==="admin" && pass==="admin123"){ setUser("admin"); return; }
    const u=users().find((x:any)=>x.id===id.trim() && x.pass===pass);
    if(u) setUser(u.name||u.id); else setErr("Galat ID ya Password hai, dobara try karo");
  };
  const doRegister=()=>{
    setErr(""); setOk("");
    if(!name.trim()||!id.trim()||!pass){ setErr("Naam, ID aur Password sab likho"); return; }
    if(pass.length<4){ setErr("Password kam se kam 4 akshar ka rakho"); return; }
    if(pass!==pass2){ setErr("Dono password ek jaise nahi hain"); return; }
    if(id.trim()==="admin"||users().some((x:any)=>x.id===id.trim())){ setErr("Ye ID pehle se hai, dusri ID banao"); return; }
    const list=users(); list.push({name:name.trim(),id:id.trim(),pass});
    localStorage.setItem("billing-users",JSON.stringify(list));
    setMode("login"); setPass(""); setPass2(""); setOk("Account ban gaya! Ab apni ID aur password se login karo");
  };
  if(user) return (<div>
    <div style={{position:"fixed",right:14,bottom:14,zIndex:9999,display:"flex",gap:8,alignItems:"center",background:"#17251f",color:"#fff",padding:"8px 10px 8px 14px",borderRadius:999,boxShadow:"0 10px 30px rgba(0,0,0,.3)",fontSize:13,fontWeight:700}}>
      <span>👤 {user}</span>
      <button onClick={()=>setUser(null)} style={{background:"#d97706",color:"#fff",border:0,borderRadius:999,padding:"6px 12px",fontWeight:800,cursor:"pointer"}}>Logout</button>
    </div>
    <BillingApp/>
  </div>);
  const inp={width:"100%",padding:"14px 16px",borderRadius:14,border:"2px solid #ddd2bc",fontSize:16,boxSizing:"border-box" as const,background:"#fff"};
  const lbl={display:"block",fontSize:13,fontWeight:800,margin:"16px 0 6px",color:"#17251f"};
  return (<div style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:18,background:"linear-gradient(135deg,#0e5c46,#17251f 60%,#d97706)",fontFamily:"system-ui,sans-serif"}}>
    <div style={{width:"100%",maxWidth:430,background:"#fffdf8",borderRadius:28,padding:"34px 30px",boxShadow:"0 30px 80px rgba(0,0,0,.4)"}}>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:52}}>🧾</div>
        <h1 style={{margin:"6px 0 4px",fontSize:32,color:"#17251f"}}>Billing System</h1>
        <p style={{margin:0,color:"#6b7163",fontWeight:600}}>{mode==="login"?"ID aur Password dalo, phir andar jao":"Naya account banao"}</p>
      </div>
      {err && <div style={{marginTop:18,background:"#fdecea",color:"#b42318",padding:"12px 14px",borderRadius:12,fontWeight:700,fontSize:14}}>⚠️ {err}</div>}
      {ok && <div style={{marginTop:18,background:"#e6f4ea",color:"#067647",padding:"12px 14px",borderRadius:12,fontWeight:700,fontSize:14}}>✅ {ok}</div>}
      {mode==="register" && <><label style={lbl}>Tumhara Naam</label><input style={inp} value={name} onChange={e=>setName(e.target.value)} placeholder="Naam likho"/></>}
      <label style={lbl}>User ID</label>
      <input style={inp} value={id} onChange={e=>setId(e.target.value)} placeholder="Apni ID likho" onKeyDown={e=>{if(e.key==="Enter") mode==="login"?doLogin():doRegister();}}/>
      <label style={lbl}>Password</label>
      <div style={{position:"relative"}}>
        <input style={{...inp,paddingRight:52}} type={show?"text":"password"} value={pass} onChange={e=>setPass(e.target.value)} placeholder="Password likho" onKeyDown={e=>{if(e.key==="Enter") mode==="login"?doLogin():doRegister();}}/>
        <button onClick={()=>setShow(!show)} style={{position:"absolute",right:8,top:8,border:0,background:"#efe7d6",borderRadius:10,padding:"7px 10px",cursor:"pointer",fontSize:16}}>{show?"🙈":"👁️"}</button>
      </div>
      {mode==="register" && <><label style={lbl}>Password Dobara Likho</label><input style={inp} type="password" value={pass2} onChange={e=>setPass2(e.target.value)} placeholder="Wahi password dobara"/></>}
      <button onClick={mode==="login"?doLogin:doRegister} style={{width:"100%",marginTop:24,padding:16,border:0,borderRadius:16,background:"linear-gradient(120deg,#0e5c46,#12936f)",color:"#fff",fontSize:18,fontWeight:900,cursor:"pointer"}}>
        {mode==="login"?"🔐 Login Karo":"✅ Account Banao"}
      </button>
      {mode==="login" && <>
        <div style={{marginTop:18,background:"#fdeeda",border:"2px dashed #d97706",borderRadius:14,padding:"12px 14px",textAlign:"center",fontWeight:800,color:"#7a4a00"}}>
          Demo ID: admin &nbsp;|&nbsp; Password: admin123
        </div>
        <button onClick={()=>{setId("admin");setPass("admin123");setErr("");}} style={{width:"100%",marginTop:10,padding:12,borderRadius:14,border:"2px solid #0e5c46",background:"#fff",color:"#0e5c46",fontWeight:900,cursor:"pointer"}}>Demo ID Bharo</button>
      </>}
      <p style={{textAlign:"center",marginTop:20,fontWeight:700,color:"#6b7163"}}>
        {mode==="login" ? <>Naye ho? <button onClick={()=>{setMode("register");setErr("");}} style={{border:0,background:"none",color:"#0e5c46",fontWeight:900,cursor:"pointer",fontSize:15}}>Naya Account Banao</button></>
        : <>Account hai? <button onClick={()=>{setMode("login");setErr("");}} style={{border:0,background:"none",color:"#0e5c46",fontWeight:900,cursor:"pointer",fontSize:15}}>Login Karo</button></>}
      </p>
    </div>
  </div>);
}
