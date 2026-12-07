const key = 'budgetbuddy-demo-v1';
const initial = () => {const month = new Date().toISOString().slice(0,7);return {expenses:[{id:1,description:'Groceries',amount:85.3,category:'Food',date:month+'-01'},{id:2,description:'Transport',amount:45,category:'Transportation',date:month+'-01'},{id:3,description:'Coffee',amount:4.5,category:'Food',date:month+'-01'}],budgets:[{id:1,category:'Food',amount:300},{id:2,category:'Transportation',amount:150},{id:3,category:'Entertainment',amount:100},{id:4,category:'Utilities',amount:200}]};};
let state;
function load(){if(!state){try{state=JSON.parse(localStorage.getItem(key))||initial();}catch{state=initial();}}return state;}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
const reply=(data,ok=true)=>({ok,json:async()=>data});
export async function api(url, options={}){
 if(process.env.REACT_APP_STORAGE_MODE!=='local')return fetch(url,options);
 const s=load(), method=options.method||'GET', body=options.body?JSON.parse(options.body):{};
 if(url==='/api/expenses'&&method==='GET')return reply([...s.expenses].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id));
 if(url==='/api/expenses'&&method==='POST'){if(!body.description?.trim()||!body.category||!body.date||!Number.isFinite(Number(body.amount))||Number(body.amount)<=0)return reply({error:'Enter valid expense details'},false);const row={...body,amount:Number(body.amount),id:Math.max(0,...s.expenses.map(x=>x.id))+1};s.expenses.push(row);save();return reply(row);}
 if(url.startsWith('/api/expenses/')&&method==='DELETE'){s.expenses=s.expenses.filter(x=>x.id!==Number(url.split('/').pop()));save();return reply({success:true});}
 if(url==='/api/budgets'&&method==='GET')return reply(s.budgets.map(b=>({...b,spent:s.expenses.filter(e=>e.category===b.category).reduce((sum,e)=>sum+e.amount,0)})));
 if(url==='/api/budgets'&&method==='POST'){if(!body.category||!Number.isFinite(Number(body.amount))||Number(body.amount)<=0)return reply({error:'Enter a positive budget'},false);const b=s.budgets.find(x=>x.category===body.category);if(b)b.amount=Number(body.amount);else s.budgets.push({id:Math.max(0,...s.budgets.map(x=>x.id))+1,category:body.category,amount:Number(body.amount)});save();return reply({success:true});}
 if(url==='/api/analytics/categories'||url==='/api/analytics/monthly'){const field=url.endsWith('monthly')?'month':'category';const totals={};for(const e of s.expenses){const k=field==='month'?e.date.slice(0,7):e.category;totals[k]=(totals[k]||0)+e.amount;}const data=Object.entries(totals).map(([k,total])=>({[field]:k,total}));return reply(field==='month'?data.sort((a,b)=>a.month.localeCompare(b.month)).slice(-6):data.sort((a,b)=>b.total-a.total));}
 return reply({error:'Not found'},false);
}