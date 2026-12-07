const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(express.json({limit:'32kb'}));
const db = new sqlite3.Database(path.join(__dirname,'budgetbuddy.db'));
db.serialize(() => {
 db.run('CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, description TEXT NOT NULL, amount REAL NOT NULL, category TEXT NOT NULL, date TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
 db.run('CREATE TABLE IF NOT EXISTS budgets (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL UNIQUE, amount REAL NOT NULL, spent REAL DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
 db.get('SELECT COUNT(*) as count FROM expenses', (err,row) => {
  if(!err && row.count===0){
   const stmt=db.prepare('INSERT INTO expenses (description,amount,category,date) VALUES (?,?,?,?)');
   [['Coffee',4.5,'Food','2025-06-20'],['Gas',45,'Transportation','2025-06-21'],['Groceries',85.3,'Food','2025-06-22'],['Movie tickets',25,'Entertainment','2025-06-23']].forEach(x=>stmt.run(x));stmt.finalize();
  }
 });
 db.get('SELECT COUNT(*) as count FROM budgets',(err,row)=>{
  if(!err && row.count===0){
   const stmt=db.prepare('INSERT INTO budgets (category,amount,spent) VALUES (?,?,?)');
   [['Food',300,89.8],['Transportation',150,45],['Entertainment',100,25],['Utilities',200,0]].forEach(x=>stmt.run(x));stmt.finalize();
  }
 });
});
function rows(res,query){db.all(query,(err,data)=>err?res.status(500).json({error:err.message}):res.json(data));}
app.get('/api/expenses',(req,res)=>rows(res,'SELECT * FROM expenses ORDER BY date DESC'));
app.post('/api/expenses',(req,res)=>{
 const {description,amount,category,date}=req.body;
 if(!description||!category||!date||!Number.isFinite(Number(amount))||Number(amount)<=0)return res.status(400).json({error:'All fields are required and amount must be positive'});
 db.run('INSERT INTO expenses (description,amount,category,date) VALUES (?,?,?,?)',[description,Number(amount),category,date],function(err){
  if(err)return res.status(500).json({error:err.message});
  const id=this.lastID;
  db.run('UPDATE budgets SET spent=spent+? WHERE category=?',[Number(amount),category],err=>err?res.status(500).json({error:err.message}):res.json({id,description,amount:Number(amount),category,date}));
 });
});
app.delete('/api/expenses/:id',(req,res)=>{
 db.get('SELECT * FROM expenses WHERE id=?',[req.params.id],(err,row)=>{
 if(err)return res.status(500).json({error:err.message});
 if(!row)return res.status(404).json({error:'Expense not found'});
 db.run('DELETE FROM expenses WHERE id=?',[req.params.id],function(err){
 if(err)return res.status(500).json({error:err.message});
 if(!this.changes)return res.status(404).json({error:'Expense not found'});
 db.run('UPDATE budgets SET spent=spent-? WHERE category=?',[row.amount,row.category],err=>err?res.status(500).json({error:err.message}):res.json({message:'Expense deleted successfully'}));
 });
 });
});
app.get('/api/budgets',(req,res)=>rows(res,'SELECT * FROM budgets ORDER BY category'));
app.post('/api/budgets',(req,res)=>{
 const {category,amount}=req.body;
 if(!category||!Number.isFinite(Number(amount))||Number(amount)<=0)return res.status(400).json({error:'Category and positive amount are required'});
 db.run('INSERT INTO budgets (category,amount,spent) VALUES (?,?,COALESCE((SELECT SUM(amount) FROM expenses WHERE category=?),0)) ON CONFLICT(category) DO UPDATE SET amount=excluded.amount,spent=excluded.spent',[category,Number(amount),category],err=>err?res.status(500).json({error:err.message}):res.json({category,amount:Number(amount)}));
});
app.get('/api/analytics/categories',(req,res)=>rows(res,'SELECT category,SUM(amount) as total FROM expenses GROUP BY category ORDER BY total DESC'));
app.get('/api/analytics/monthly',(req,res)=>db.all("SELECT strftime('%Y-%m',date) as month,SUM(amount) as total FROM expenses GROUP BY month ORDER BY month DESC LIMIT 6",(err,data)=>err?res.status(500).json({error:err.message}):res.json(data.reverse())));
app.use('/api',(req,res)=>res.status(404).json({error:'Not found'}));
if(process.env.NODE_ENV==='production'){const build=path.join(__dirname,'..','build');app.use(express.static(build));app.get('*',(req,res)=>res.sendFile(path.join(build,'index.html')));}
app.listen(PORT,'0.0.0.0',()=>console.log('Server running on port '+PORT));