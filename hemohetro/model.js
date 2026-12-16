/* مبالغ داخلی بر حسب میلیون تومان. گرد کردن فقط در لایه نمایش انجام می‌شود. */
'use strict';
const defaults = Object.freeze({
  year:1405,month:9,years:10,rams:1,het:5,hom:0,
  purchaseRam:75,purchaseHet:55,purchaseHom:65,facility:0,
  lambHet:1.7,lambHom:1.6,frequency:1,female:50,retention:100,first:2,
  cull:15,death:3,youngLoss:2,cap:25,interval:2,service:4,limit:0,
  annualRam:31,annualHet:35,annualHom:38,lambCost:10,youngCost:22,
  feedShare:75,feedChange:0,rent:0,labor:0,utilities:0,misc:0,
  breeder:25,priceHet:50,priceHom:65,kilo:880000,weight:40,cullWeight:45,ramSell:50,
  otherIncome:0,costGrowth:0,saleGrowth:0,endValue:50,discount:0,exit:0
});
const scenarios = {
  base:{label:'سناریوی پایه',values:{cull:15,death:3,youngLoss:2,breeder:25,cap:25,interval:2}},
  meat:{label:'فروش گوشتی',values:{cull:15,death:3,youngLoss:2,breeder:0,cap:25,interval:2}},
  old:{label:'بدون حذف و تلفات',values:{cull:0,death:0,youngLoss:0,breeder:100,cap:5,interval:0}}
};
function simulate(p,extras={}) {
  let h=p.het,b=p.hom,young=[],start=p.rams+h+b;
  const purchase=p.rams*p.purchaseRam+h*p.purchaseHet+b*p.purchaseHom, initial=purchase+p.facility;
  let cash=-initial, need=initial, expenses=initial, revenue=0, npv=cash;
  let lambTotal=0, maleTotal=0, femaleTotal=0, cullTotal=0, lossTotal=0;
  let feedAdj=1+p.feedShare*p.feedChange/10000, price=p.kilo/1e6;
  const rows=[];
  const total=a=>a.reduce((s,n)=>s+n[0]+n[1],0);
  for(let i=1;i<=p.years;i++){
    const extra=extras[i]||{}, factor=(1+p.costGrowth/100)**(i-1), sales=(1+p.saleGrowth/100)**(i-1);
    const ewes=h+b, growing=total(young), opening=ewes+growing+p.rams;
    const lh=h*p.lambHet*p.frequency/2, lb=lh+b*p.lambHom*p.frequency;
    const lambs=lh+lb, female=lambs*p.female/100, males=lambs-female;
    const culled=ewes*p.cull/100, deaths=ewes*p.death/100, youngLoss=growing*p.youngLoss/100;
    const survive=1-(p.cull+p.death)/100, ry=1-p.youngLoss/100;
    const retained=Math.min(female*p.retention/100,p.limit?Math.max(0,p.limit-ewes*survive-growing*ry):Infinity);
    const soldFem=female-retained, keepShare=lambs?retained/lambs:0;
    const next=young.map(([x,y])=>[x*ry,y*ry]);
    next.push([lh*keepShare,lb*keepShare]);
    const [nh,nb]=next.length>=p.first?next.shift():[0,0];
    const endH=h*survive+nh,endB=b*survive+nb,ready=endH+endB, immature=total(next);
    const flock=ready+immature+p.rams;
    if(!Number.isFinite(flock)||flock>100000000)throw Error('تعداد دام از محدوده مدل عبور کرد. دوره را کوتاه‌تر یا سقف نگهداری ماده‌ها را تعیین کنید.');
    const replace=i>1 && p.interval>0 && (i-1)%p.interval===0?p.rams:0;
    const outside=Math.max(0,ewes-p.cap*p.rams);
    const care=factor*feedAdj*((extra.factor??100)/100);
    const costs={
      ram:p.rams*p.annualRam*care,het:h*p.annualHet*care,hom:b*p.annualHom*care,
      lamb:lambs*p.lambCost*care,young:growing*p.youngCost*care,service:outside*p.service*factor,
      fixed:((p.rent+p.labor)*12+p.utilities+p.misc)*factor,extra:extra.cost||0,
      replacement:replace*p.purchaseRam*sales
    };
    const q=(1-p.female/100)*p.breeder/100, breeding=males*p.breeder/100;
    const income={
      het:lh*q*p.priceHet*sales,hom:lb*q*p.priceHom*sales,
      meat:(males-breeding+soldFem)*price*p.weight*sales,
      cull:culled*price*p.cullWeight*sales,ram:replace*p.ramSell*sales,
      other:p.otherIncome*sales+(extra.income||0)
    };
    const sum=obj=>Object.values(obj).reduce((a,v)=>a+v,0);
    const cost=sum(costs),rev=sum(income),net=rev-cost;
    cash+=net;need=Math.max(need,-cash);expenses+=cost;revenue+=rev;
    npv+=net/(1+p.discount/100)**i;
    lambTotal+=lambs;maleTotal+=males;femaleTotal+=soldFem;cullTotal+=culled;lossTotal+=deaths+youngLoss;
    rows.push({i,year:p.year+i,h,b,opening,ewes,growing,lh,lb,lambs,female,males,retained,soldFem,culled,deaths,youngLoss,replace,outside,breeding,endH,endB,ready,immature,flock,costs,income,cost,rev,net,cash});
    h=endH;b=endB;young=next;
  }
  const last=rows[rows.length-1], flock=last.flock, scale=(1+p.saleGrowth/100)**(p.years-1);
  const gross=flock*p.endValue*scale, residual=gross*(1-p.exit/100), result=cash+residual;
  const breakEven=flock>0?Math.max(0,-cash)/(flock*(1-p.exit/100)):null;
  npv+=residual/(1+p.discount/100)**p.years;
  return {rows,initial,start,purchase,expenses,revenue,cash,need,last,flock,residual,gross,result,breakEven,npv,lambTotal,maleTotal,femaleTotal,cullTotal,lossTotal};
}
if(typeof module!=='undefined')module.exports={defaults,simulate,scenarios};
