const {products,channels,status}=require('./model.mjs');
module.exports=function sample(w,id,today){
 w.demo=true;w.until=Date.now()+30*86400000;
 let seed=812;const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
 w.suppliers=['رایان شرق','مدار پویا','پارس دیجیتال'].map((name,i)=>({name,id:id(),phone:`۰۲۱-XXXX-۰۰۰${i}`}));
 w.items=products.map((name,i)=>({name,id:id(),supplier:w.suppliers[i%3].name,min:8,qty:[36,24,6,17,52,4,33,28][i]}));
 const clients=['نگار امینی','سارا کیانی','امیر زمانی','پویا راد','رها نوری','آرمان کریمی','یاسمن کاویانی','علی مهر','رضا جوادی','مریم خانی','نیما افشار','بهنام پارسا','لیلا نیک','هانیه بهاری','کامران صفوی','شرکت آبان','گروه آریا','شرکت مهتاب','سپهر آبی','داده‌پرداز نوین'];
 for(let age=179;age>=0;age--){const day=today-age,n=2+rand(4)+(age<45?2:0);for(let j=0;j<n;j++){
 const i=rand(8),item=w.items[i],qty=1+rand(3),state=status[age<4?rand(4):rand(12)?0:3],stock=state===status[0]?item.id:'';
 w.orders.unshift({id:++w.serial,day,name:clients[rand(age>35?20:16)],item:item.id,product:item.name,qty,amount:qty*[1820,3290,2750,740,1250,980,1680,2380][i],channel:channels[[0,0,0,0,1,1,1,2,2,3][rand(10)]],state,stock});
 if(stock){item.qty+=qty;w.moves.unshift({day,product:item.name,delta:-qty,note:'فروش #'+w.serial})}
 }}
 for(const item of w.items){w.moves.push({day:today-180,product:item.name,delta:item.qty,note:'موجودی آغاز دوره'});item.qty-=w.moves.filter(m=>m.product===item.name&&m.delta<0).reduce((s,m)=>s-m.delta,0)}
 w.expenses=['حمل و بسته‌بندی','تبلیغات آنلاین','حقوق کارکنان','اجاره دفتر','خرید کالا از رایان شرق','خرید کالا از مدار پویا','خرید کالا از پارس دیجیتال'].map((name,i)=>({name,day:today-[1,3,5,10,180,180,180][i],amount:[9120,31000,124000,85000,450000,410000,363000][i]}));
 w.accounts=['شرکت آبان','مدار پویا','گروه آریا','پارس دیجیتال'].map((name,i)=>({name,id:id(),type:i%2?'بدهی':'طلب',day:today-12+i,amount:20000+i*2300,balance:15000+i*2300}));
 w.payments=w.accounts.map((a,i)=>({name:a.name,type:i%2?'پرداخت':'دریافت',day:today-i,amount:5000,note:'حواله نمونه '+(601+i)}));return w
};