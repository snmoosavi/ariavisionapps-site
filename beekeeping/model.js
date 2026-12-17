'use strict';
// تمام مبالغ داخلی به میلیون تومان و همه نرخ‌های ورودی بر حسب درصد هستند.
const defaults = Object.freeze({
  year:1405,month:9,years:10,hives:50,kg:12,direct:0,
  purchase:7,equipment:70,setup:0,loss:16,replace:100,newColony:5,
  split:0,success:80,keep:100,cap:0,penalty:25,splitCost:1.5,box:2,splitSale:4,
  bulk:600000,retail:900000,pack:100000,unsold:0,
  feed:1.4,health:.4,queenRate:20,queen:2,frames:.5,move:.7,misc:.3,
  wages:0,rent:0,fixed:0,
  wax:0,pollen:0,jelly:0,propolis:0,other:0,sideCost:0,
  growth:0,costGrowth:0,colonyGrowth:0,inflation:0,discount:0,endValue:7,gearValue:0,exit:0
});
const scenarios={
  base:{label:'فروش عمده',values:{direct:0,kg:12,loss:16,split:0}},
  mixed:{label:'فروش ترکیبی',values:{direct:50,kg:12,loss:16,split:0}},
  direct:{label:'فروش مستقیم',values:{direct:100,kg:12,loss:16,split:0}},
  expand:{label:'توسعه زنبورستان',values:{direct:50,kg:12,loss:16,split:30}},
  dry:{label:'سال‌های کم‌بازده',values:{direct:0,kg:8,loss:25,split:0}}
};
const sum=items=>Object.values(items).reduce((a,b)=>a+b,0);
function simulate(p,extras={}){
 if(p.cap && p.cap<p.hives)throw Error('سقف کلنی باید صفر (بدون محدودیت) یا حداقل برابر تعداد اولیه باشد.');
 const start=p.hives,purchase=start*p.purchase,initial=purchase+p.equipment+p.setup;
 let hives=start,cash=-initial,low=initial,need=initial,npv=cash,op=0,netReal=0,totalKg=0,soldKg=0,bulkNet=0,directNet=0;
 const rows=[],growth=(rate,i)=>(1+rate/100)**(i-1);
 for(let i=1;i<=p.years;i++){
  const extra=extras[i]||{},opening=hives;
  const price=growth(p.growth,i),costIndex=growth(p.costGrowth,i),colony=growth(p.colonyGrowth,i);
  const care=costIndex*((extra.factor??100)/100);
  const attempts=opening*p.split/100,produced=attempts*p.success/100;
  const harvest=opening*p.kg*(1-p.penalty*p.split/10000)*((extra.yieldFactor??100)/100);
  const sold=harvest*(1-p.unsold/100),direct=sold*p.direct/100,bulk=sold-direct;
  const lost=opening*(extra.loss??p.loss)/100,survivors=opening-lost;
  const retained=Math.min(produced*p.keep/100,p.cap?Math.max(0,p.cap-survivors):Infinity);
  const soldSplits=produced-retained,restocked=Math.max(0,lost-retained)*p.replace/100;
  const boxes=Math.max(0,retained-lost);
  hives=survivors+retained+restocked;
  if(!Number.isFinite(hives)||hives>1e7)throw Error('تعداد کلنی بیش از ظرفیت مدل است. سقف کلنی تعیین کنید یا زمان طرح را کاهش دهید.');
  const costs={
   feed:opening*p.feed*care,health:opening*p.health*care,queens:opening*p.queenRate/100*p.queen*care,
   frames:opening*p.frames*care,move:opening*p.move*care,misc:opening*p.misc*care,
   split:attempts*p.splitCost*costIndex,boxes:boxes*p.box*costIndex,replace:restocked*p.newColony*colony,
   pack:direct*p.pack/1e6*costIndex,side:opening*p.sideCost*costIndex,
   fixed:((p.wages+p.rent)*12+p.fixed)*costIndex,extra:extra.cost||0
  };
  const income={bulk:bulk*p.bulk/1e6*price,direct:direct*p.retail/1e6*price,
   splits:soldSplits*p.splitSale*colony,wax:opening*p.wax*price,pollen:opening*p.pollen*price,
   jelly:opening*p.jelly*price,propolis:opening*p.propolis*price,other:p.other*price,extra:extra.income||0};
  const cost=sum(costs),rev=sum(income),net=rev-cost;
  if(!Number.isFinite(cost+rev)||Math.max(cost,rev)>1e13)throw Error('مبالغ از محدوده مدل عبور کرد. نرخ رشد یا طول دوره را کاهش دهید.');
  const contribution=net-income.bulk-income.direct+costs.pack;
  const wholesale=contribution+sold*p.bulk/1e6*price;
  const retail=contribution+sold*(p.retail*price-p.pack*costIndex)/1e6;
  const real=net/growth(p.inflation,i);
  need=Math.max(need,cost-cash);cash+=net;low=Math.max(low,-cash);
  npv+=net/(1+p.discount/100)**i;
  op+=cost;netReal+=real;bulkNet+=wholesale;directNet+=retail;totalKg+=harvest;soldKg+=sold;
  const margin=(p.direct/100*(p.retail*price-p.pack*costIndex)+(1-p.direct/100)*p.bulk*price)*(1-p.unsold/100)/1e6;
  const minKg=contribution>=-1e-8?0:opening*margin>0?-contribution/(opening*margin):null;
  rows.push({i,year:p.year+i,opening,attempts,produced,lost,retained,soldSplits,restocked,boxes,hives,
    harvest,sold,direct,bulk,unsold:harvest-sold,costs,income,cost,rev,net,cash,real,wholesale,retail,minKg});
 }
 const revenue=rows.reduce((s,x)=>s+x.rev,0),expenses=initial+op,net=revenue-op;
 const residual=(hives*p.endValue*growth(p.colonyGrowth,p.years)+p.gearValue)*(1-p.exit/100);
 const result=cash+residual;npv+=residual/(1+p.discount/100)**p.years;
 const realResult=netReal+residual/growth(p.inflation,p.years)-initial;
 const paid=initial===0?0:rows.find(x=>x.cash>=-1e-7)?.i??null;
 return {rows,start,purchase,initial,hives,expenses,revenue,net,cash,op,need,low,netReal,totalKg,soldKg,bulkNet,directNet,residual,result,npv,realResult,paid};
}
if(typeof module!=='undefined')module.exports={defaults,simulate,scenarios};
