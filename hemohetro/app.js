'use strict';
const $=id=>document.getElementById(id);
const paths={
  save:'M5 3h12l4 4v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5q0-2 2-2ZM7 3v6h9V3M7 21v-8h10v8',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  down:'M6 9l6 6 6-6',menu:'M3 6h18M3 12h18M3 18h18',x:'M6 6l12 12M6 18 18 6',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  sliders:'M3 6h4m4 0h10M3 18h10m4 0h4M3 12h12m4 0h2M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  rotate:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  calendar:'M4 5h16q1 0 1 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 1-2ZM7 3v4m10-4v4M3 10h18M7 14h2m4 0h2m-8 3h2',
  sheep:'M6.5 10C3 8 5 3 8 4a4.5 4.5 0 0 1 8 0c3-1 5 4 1.5 6-2 1-3 0-3 0a3.7 3.7 0 0 1-5 0S8 11 6.5 10Zm0 0Q6 21 12 21t5.5-11M6 10l-4 1q1 5 5 3m11-4 4 1q-1 5-5 3M10 14v.6m4-.6v.6M11 18h2',
  wallet:'M20 9V7H5a2 2 0 0 1 0-4h13v4M3 5v13q0 2 2 2h15v-4m1-5h-5a2.5 2.5 0 0 0 0 5h5zM17 13.5h.2',
  cost:'M3 4v15q0 2 2 2h16M7 8l5 5 3-3 6 6m-5 0h5v-5',
  sale:'M3 4v15q0 2 2 2h16M7 15l5-5 3 3 6-7m-5 0h5v5',
  heart:'M12 21 4 13C-3 5 7 0 12 6c5-6 15-1 8 7ZM2 12h6l2-3 3 6 2-3h7',
  coins:'M15 6c0 4-13 4-13 0s13-4 13 0ZM2 6v5c0 2 4 3 7 3M2 11v5c0 2 3 3 6 3M15 6v3m7 7a6 6 0 1 0-12 0 6 6 0 1 0 12 0Zm-6-2v4',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v5m0-9v.4',
  table:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 9h18M3 15h18M10 9v12',
  home:'M2 11 12 3l10 8M5 9v12h14V9M9 21v-7h6v7',
  left:'M14 6 8 12l6 6',printer:'M6 9V3h12v6M6 17H3v-6q0-2 2-2h14q2 0 2 2v6h-3M6 14h12v7H6zM17 12h1',
  bin:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  leaf:'M4 19C0 5 13 8 21 3c0 13-3 19-17 16ZM3 22 15 11'
};
function icon(k,n=20){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const ic=(k,n)=>'<i data-icon="'+k+'">'+icon(k,n)+'</i>';
document.querySelectorAll('i[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
const months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const nf=[0,1,2,3].map(d=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:d}));
const fa=(x,d=1)=>nf[d].format(Math.abs(x)<.000001?0:x), digit=x=>String(x).replace(/\d/g,a=>'۰۱۲۳۴۵۶۷۸۹'[+a]).replace('.', '٫');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function parse(v){let raw=String(v).replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x)).replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[٫/]/g,'.').replace(/[٬,\s]/g,'').replace(/−/g,'-');return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)?Number(raw):NaN}
const dataFields={},fields=[
 ['calendar','مشخصات اولیه',['date','period',['rams','تعداد قوچ همو',0,9999,'step'],['het','تعداد میش هترو',0,9999,'step'],['hom','تعداد میش همو',0,9999,'step']]],
 ['wallet','سرمایه اولیه',['مبالغ به میلیون تومان برای هر رأس است. هزینه ساخت و تجهیز برای کل طرح محاسبه می‌شود.',['purchaseRam','خرید قوچ همو'],['purchaseHet','خرید میش هترو'],['purchaseHom','خرید میش همو'],['facility','ساخت و تجهیز جایگاه']]],
 ['heart','زاد و ولد و تلفات',['تعداد بره سالم پس از کسر تلفات تا سن فروش و با احتساب آبستن نشدن میش است. برای سه زایش در دو سال، میانگین زایش را ۱٫۵ بگذارید.',['frequency','میانگین زایش در سال',0,2],['lambHet','بره سالم هر دوره از هترو',0,5],['lambHom','بره سالم هر دوره از همو',0,5],['female','سهم بره ماده',0,100,'%'],['first','سن نخستین زایش (سال)',1,3,'step'],['youngLoss','تلفات سالانه ماده جوان',0,100,'%'],['death','تلفات میش مولد',0,100,'%'],['cull','فروش میش حذفی',0,100,'%']]],
 ['sheep','مدیریت گله و جفت‌گیری',[['retention','نگهداری بره‌های ماده',0,100,'%'],['limit','سقف کل ماده‌ها',0,10000000,'int'],'سقف صفر یعنی محدودیتی ندارید. بره‌های ماده مازاد به قیمت گوشتی فروخته می‌شوند.',['cap','ظرفیت هر قوچ (میش)',0,100,'step'],['interval','تعویض قوچ هر چند سال',0,10,'step'],['service','خدمات هر میش مازاد'],'تعویض صفر یعنی عدم تعویض. هزینه خدمات به میلیون تومان است. برای جلوگیری از هم‌خونی، جفت‌های غیرخویشاوند انتخاب کنید.']],
 ['leaf','خوراک و نگهداری',['مبالغ به میلیون تومان برای هر رأس و شامل خوراک، مکمل و مراقبت‌های معمول است.',['annualRam','سالانه قوچ'],['annualHet','سالانه میش هترو'],['annualHom','سالانه میش همو'],['lambCost','هر بره تا سن فروش'],['youngCost','سالانه ماده جوان'],['feedShare','سهم خوراک از هزینه',0,100,'%'],['feedChange','تغییر قیمت خوراک',-100,1000,'%'],'تغییر قیمت خوراک فقط روی سهم خوراک در پنج هزینه بالا اعمال می‌شود. برای کاهش، عدد منفی وارد کنید.']],
 ['home','هزینه‌های جانبی',['مبالغ به میلیون تومان برای کل گله است. عدد صفر یعنی این هزینه در طرح منظور نشده است.',['rent','اجاره ماهانه'],['labor','دستمزد ماهانه کل'],['utilities','آب و انرژی سالانه'],['misc','سایر هزینه‌های سالانه']]],
 ['coins','قیمت فروش و درآمد',['جز قیمت هر کیلو دام زنده که به تومان است، مبالغ به میلیون تومان وارد می‌شوند.',['breeder','فروش نر به قیمت مولد',0,100,'%'],['priceHet','قیمت بره نر هترو'],['priceHom','قیمت بره نر همو'],['kilo','دام زنده (تومان/کیلو)',0,1000000000],['weight','وزن بره گوشتی (کیلو)',0,200],['cullWeight','وزن میش حذفی (کیلو)',0,200],['ramSell','فروش قوچ قبلی'],['otherIncome','سایر درآمدهای سالانه']]],
 ['sale','رشد قیمت و ارزش پایانی',[['costGrowth','رشد سالانه هزینه‌ها',-95,150,'%'],['saleGrowth','رشد سالانه قیمت دام',-95,150,'%'],['endValue','ارزش میانگین هر رأس'],['exit','هزینه فروش نهایی',0,99,'%'],['discount','نرخ تنزیل سالانه',0,150,'%'],'ارزش میانگین هر رأس به قیمت سال اول و به میلیون تومان است. رشد قیمت دام روی فروش، خرید قوچ جایگزین و ارزش پایان دوره اعمال می‌شود.']],
 ['table','تنظیمات سال‌به‌سال',['extras']]
];
let p={...defaults},extras={},mode='base',result,chart='flock',hover=null,invalid={},timer,planName='';
const date=y=>months[p.month-1]+' '+digit(y);
function choice(k,opts,aria){return '<div class="choice"><select aria-label="'+aria+'" id="'+k+'">'+opts.map(([v,t])=>'<option value="'+v+'" '+(v===p[k]?'selected':'')+'>'+t+'</option>').join('')+'</select>'+ic('down')+'</div>'}
function field(a){
 if(a==='date')return '<div class="date"><label for="year">زمان شروع طرح</label><div class="yearPick">'+choice('month',months.map((t,i)=>[i+1,t]),'ماه شروع')+choice('year',Array.from({length:61},(_,i)=>[1380+i,digit(1380+i)]),'سال شروع')+'</div></div>';
 if(a==='period')return '<div class="durationBox"><div class="duration"><label for="years">طول دوره</label><strong id="yearsLabel"></strong></div><input class="slider" type="range" min="1" max="25" step="1" value="'+p.years+'" id="years"><div class="ends"><span>۱ سال</span><span>۲۵ سال</span></div></div>';
 if(a==='extras')return '<div class="wide" id="extraFields"></div>';
 if(typeof a==='string')return '<p class="helpText">'+a+'</p>';
 const [k,t,min=0,max=1e8,type='']=a;dataFields[k]={t,min,max,type};
 const step=type==='step',integer=step||type==='int';
 const q='<input id="'+k+'" autocomplete="off" data-field="'+k+'" type="text" inputmode="'+(integer?'numeric':'decimal')+'" value="'+digit(p[k])+'">';
 return '<div class="field"><label for="'+k+'">'+t+'</label>'+(step?'<div class="step"><button aria-label="کاهش '+t+'" data-change="-1" data-target="'+k+'">−</button>'+q+'<button aria-label="افزایش '+t+'" data-change="1" data-target="'+k+'">+</button></div>':'<div class="entry">'+q+(type==='%'?'<small>٪</small>':'')+'</div>')+'</div>';
}
function inputs(){
 $('inputs').innerHTML=fields.map(([iconName,title,items],j)=>'<details '+(!j?'open':'')+'><summary>'+ic(iconName)+title+ic('down')+'</summary><div class="fields">'+items.map(field).join('')+'</div></details>').join('')+'<button class="btn mobile mobileAll" data-action="more">تنظیمات پیشرفته '+ic('down')+'</button>';
 $('parameters').classList.remove('expanded');extraUI();updateControls()
}
let editorYear=1;
function extraUI(){
 editorYear=Math.min(editorYear,p.years);const v=extras[editorYear]||{};
 $('extraFields').innerHTML='<div class="fields" style="padding:0"><p class="helpText">مبالغ اضافی فقط به سال انتخابی افزوده می‌شوند و مشمول رشد سالانه نیستند.</p><div class="choice"><select aria-label="سال تنظیمات" id="extraYear">'+Array.from({length:p.years},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===editorYear?'selected':'')+'>سال '+fa(i+1)+' تا '+date(p.year+i+1)+'</option>').join('')+'</select>'+ic('down')+'</div>'+[['factor','ضریب نگهداری (٪)'],['cost','هزینه اضافه (میلیون)'],['income','درآمد اضافه (میلیون)']].map(([k,t])=>'<div class="field"><label for="ex'+k+'">'+t+'</label><div class="entry"><input id="ex'+k+'" data-extra="'+k+'" inputmode="decimal" value="'+digit(v[k]??(k==='factor'?100:0))+'"></div></div>').join('')+'</div>'
}
function updateControls(){
 $('yearsLabel').textContent=fa(p.years)+' سال';$('years').style.setProperty('--pos',100*(p.years-1)/24+'%');
 $('scenario').value=mode;$('scenario').style.width=mode==='base'?'':(window.innerWidth<520?'155px':'199px');
 document.querySelectorAll('[data-change]').forEach(b=>{let k=b.dataset.target,m=dataFields[k],v=p[k]+Number(b.dataset.change);b.disabled=v<m.min||v>m.max});
}
function change(e){
 const el=e.target,k=el.dataset.field,x=el.dataset.extra;
 if(k||x){
  const n=parse(el.value),m=k?dataFields[k]:{min:0,max:x==='factor'?10000:1e8,t:'مقدار سالانه'};
  const bad=!Number.isFinite(n)||n<m.min||n>m.max||(['int','step'].includes(m.type)&&!Number.isInteger(n));
  el.parentElement.classList.toggle('bad',bad);el.setAttribute('aria-invalid',bad?'true':'false');
  if(bad){invalid[el.id]=m.t+' باید بین '+fa(m.min)+' و '+fa(m.max)+' باشد.'}
  else {delete invalid[el.id];if(x){extras[editorYear]??={};extras[editorYear][x]=n}else{p[k]=n;if(k in scenarios.base.values)mode='custom'}}
 }else if(['year','month','years'].includes(el.id)){p[el.id]=+el.value;delete invalid.exfactor;delete invalid.excost;delete invalid.exincome;extraUI()}
 else if(el.id==='extraYear'){editorYear=+el.value;delete invalid.exfactor;delete invalid.excost;delete invalid.exincome;extraUI()}
 else return;
 updateControls();render()
}
$('inputs').addEventListener('input',change);
$('inputs').addEventListener('focusin',e=>{if(e.target.type==='text')e.target.select()});
$('inputs').addEventListener('focusout',e=>{let el=e.target;if(el.type==='text'&&!invalid[el.id])el.value=digit(parse(el.value))});
$('scenario').onchange=e=>{let v=e.target.value;if(!scenarios[v])return;mode=v;Object.assign(p,scenarios[mode].values);for(let k in scenarios[mode].values){$(k).value=digit(p[k]);delete invalid[k];$(k).parentElement.classList.remove('bad');$(k).removeAttribute('aria-invalid')}updateControls();render();notify(v==='base'?'فرض‌های پایه برای حذف، تلفات، فروش و قوچ اعمال شد.':v==='old'?'بدون حذف و تلفات، با فروش همه نرها به قیمت مولد':'تمام بره‌های نر به قیمت گوشتی فروخته می‌شوند.')};
function notify(t){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=t;timer=setTimeout(()=>$('toast').hidden=true,3400)}
function compact(x){const m=Math.abs(x);if(m>=1e9)return [fa(x/1e9,2),'میلیون میلیارد تومان'];if(m>=1e6)return [fa(x/1e6,2),'هزار میلیارد تومان'];return m>=1000?[fa(x/1000,2),'میلیارد تومان']:[fa(x,1),'میلیون تومان']}
const money=x=>compact(x).join(' ');
function card(k,title,pair){return '<article class="metric"><div class="metricTop">'+ic(k,21)+title+'</div><div class="metricValue"><strong>'+pair[0]+'</strong><span>'+pair[1]+'</span></div></article>'}
function item(t,v,color=''){return '<div><span>'+t+'</span><b class="'+color+'"><bdi>'+v+'</bdi></b></div>'}
function render(){
 let err=Object.values(invalid)[0]||(p.het+p.hom===0?'حداقل یک میش هترو یا همو وارد کنید.':p.cull+p.death>100?'جمع درصد حذف و تلفات میش بیش از ۱۰۰ درصد است.':'');
 if(!err)try{result=simulate(p,extras)}catch(e){err=e.message}
 $('error').hidden=!err;$('error').textContent=err;
 document.querySelectorAll('#results > :not(#error)').forEach(el=>el.inert=!!err);
 if(err){result=null;return}
 const r=result;
 $('metrics').innerHTML=card('sheep','گله پایان دوره',[fa(r.flock,0),'رأس'])+card('wallet','سرمایه اولیه',compact(r.initial))+card('cost','کل هزینه‌ها',compact(r.expenses))+card('sale',r.rows.some(y=>y.income.other>0)?'کل درآمد':'درآمد فروش',compact(r.revenue));
 $('range').textContent=date(p.year)+' تا '+date(p.year+p.years);
 $('balance').innerHTML=item('مانده نقدی',money(r.cash),r.cash<0?'negative':'positive')+item('ارزش خالص گله',money(r.residual))+item('نتیجه با فروش کل گله',money(r.result),r.result<0?'negative':'positive')+item('ارزش فعلی خالص',money(r.npv),r.npv<0?'negative':'positive')+item('بیشترین کسری پایان سال',money(r.need))+item('سر‌به‌سر هر رأس',r.breakEven===null?'بدون دام':money(r.breakEven))+'<p class="micro">کل هزینه‌ها شامل خرید اولیه است. ارزش گله با میانگین فرضی '+money(p.endValue)+' برای هر رأس به قیمت سال اول محاسبه شده است. این مبلغ فقط در صورت فروش گله دریافت می‌شود.</p>';
 $('data').innerHTML='<tr><td>شروع طرح</td><td>—</td><td>'+fa(r.start)+'</td><td>'+fa(r.initial)+'</td><td>—</td><td class="negative"><bdi>'+fa(-r.initial)+'</bdi></td><td></td></tr>'+r.rows.map(y=>'<tr data-row="'+y.i+'"><td><button aria-label="جزئیات سال '+fa(y.i)+'">'+date(y.year)+'</button></td><td>'+fa(y.lambs)+'</td><td>'+fa(y.flock)+'</td><td>'+fa(y.cost)+'</td><td>'+fa(y.rev)+'</td><td class="'+(y.net<0?'negative':'positive')+'"><bdi>'+fa(y.net)+'</bdi></td><td>'+ic('left',16)+'</td></tr>').join('')+'<tr><th>کل دوره</th><th>'+fa(r.lambTotal)+'</th><th>'+fa(r.flock)+'</th><th>'+fa(r.expenses)+'</th><th>'+fa(r.revenue)+'</th><th><bdi>'+fa(r.cash)+'</bdi></th><th></th></tr>';
 hover=null;draw()
}
let graph={},pending;
const colors=['#128160','#e49942'];
function series(){
 const r=result;
 if(chart==='flock')return ['روند رشد گله','رأس',[['کل گله',[r.start,...r.rows.map(y=>y.flock)]],['میش‌های مولد',[p.het+p.hom,...r.rows.map(y=>y.ready)]]]];
 if(chart==='money')return ['هزینه و درآمد سالانه','میلیون تومان',[['درآمد',[0,...r.rows.map(y=>y.rev)]],['هزینه',[r.initial,...r.rows.map(y=>y.cost)]]]];
 return ['جریان نقدی','میلیون تومان',[['خالص سالانه',[-r.initial,...r.rows.map(y=>y.net)]],['مانده تجمعی',[-r.initial,...r.rows.map(y=>y.cash)]]]]
}
const curve=(s,i)=>'<span class="curve"><b style="background:'+colors[i]+'"></b>'+s+'</span>';
function draw(){
 if(!result)return;
 const [title,unit,values]=series(),canvas=$('canvas'),box=$('plot'),ctx=canvas.getContext('2d'),dpr=Math.min(3,window.devicePixelRatio||1);
 $('chartTitle').textContent=title;$('legend').innerHTML=values.map(([k],i)=>curve(k,i)).join('');$('unit').textContent=unit;
 const W=box.clientWidth,H=box.clientHeight;
 if(W<40||H<40)return;
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const data=values.flatMap(a=>a[1]),vmin=Math.min(0,...data),vmax=Math.max(0,...data),raw=(vmax-vmin||1)/5,scale=10**Math.floor(Math.log10(raw)),delta=scale*[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*scale>=raw);
 const lo=Math.floor(vmin/delta)*delta,hi=Math.ceil(vmax/delta)*delta||(!lo?delta:0),ticks=Math.round((hi-lo)/delta);
 const label=n=>Math.abs(n)>=1e6?fa(n/1e6)+'م':fa(n,delta<1?2:1);
 ctx.font='400 13px Vazir, Tahoma';ctx.fillStyle='#74837f';ctx.textBaseline='middle';
 const left=Math.max(36,ctx.measureText(label(hi)).width+16,ctx.measureText(label(lo)).width+16),right=W-22,top=16,bottom=H-35;
 const x=i=>left+(right-left)*i/p.years,y=v=>top+(bottom-top)*(hi-v)/(hi-lo);
 graph={x,y,left,right};
 ctx.textAlign='right';ctx.direction='ltr';
 for(let i=0;i<=ticks;i++){
   const v=lo+i*delta,yy=y(v);ctx.fillText(label(v),left-12,yy);
   ctx.beginPath();ctx.setLineDash(Math.abs(v)<1e-8?[]:[4,5]);ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.strokeStyle=Math.abs(v)<1e-8?'#dce6e1':'#dfe8e3';ctx.lineWidth=1;ctx.stroke()
 }
 ctx.setLineDash([]);ctx.textAlign='center';
 const count=Math.max(1,Math.min(p.years,Math.floor((right-left)/49)));
 for(let j=0;j<=count;j++){const i=Math.round(j*p.years/count);ctx.fillText(digit(p.year+i),x(i),H-13)}
 function path(a){ctx.beginPath();ctx.moveTo(x(0),y(a[0]));
  for(let i=1;i<a.length;i++){const dx=(x(i)-x(i-1))/3,prev=a[i-1],now=a[i],m1=i===1?now-prev:slope(prev-a[i-2],now-prev),m2=i===a.length-1?now-prev:slope(now-prev,a[i+1]-now);ctx.bezierCurveTo(x(i-1)+dx,y(prev+m1/3),x(i)-dx,y(now-m2/3),x(i),y(now))}
 }
 function slope(a,b){return a*b<=0?0:2*a*b/(a+b)}
 if(chart!=='cash'){
  path(values[0][1]);ctx.lineTo(right,y(0));ctx.lineTo(left,y(0));ctx.closePath();
  const g=ctx.createLinearGradient(0,top,0,bottom);g.addColorStop(0,'rgba(24,160,119,0.22)');g.addColorStop(1,'rgba(24,160,119,0.015)');ctx.fillStyle=g;ctx.fill()
 }
 if(hover!=null&&hover<=p.years){ctx.beginPath();ctx.setLineDash([4,3]);ctx.strokeStyle='#839d92';ctx.moveTo(x(hover),top);ctx.lineTo(x(hover),bottom);ctx.stroke();ctx.setLineDash([])}
 values.forEach(([,a],j)=>{
   path(a);ctx.lineWidth=j?2.45:3;ctx.strokeStyle=colors[j];ctx.lineJoin='round';ctx.stroke();
   a.forEach((v,i)=>{if(p.years>15&&i!==hover&&i!==p.years&&i!==0)return;ctx.beginPath();ctx.arc(x(i),y(v),i===hover?5:3.55,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=i===hover?3:2.1;ctx.stroke()})
 });
 let tip=$('hover');tip.hidden=hover===null;
 if(hover!==null){tip.innerHTML='<b>'+date(p.year+hover)+'</b>'+values.map(([k,a],i)=>'<div>'+curve(k,i)+'<bdi>'+fa(a[hover])+'</bdi></div>').join('');tip.style.top='12px';tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,x(hover)>W*.55?x(hover)-tip.offsetWidth-13:x(hover)+13))+'px'}
 box.setAttribute('aria-label',title+'، '+$('range').textContent+'، '+values.map(([k,v])=>k+' از '+fa(v[0])+' تا '+fa(v.at(-1))+' '+unit).join('، '))
}
function schedule(){cancelAnimationFrame(pending);pending=requestAnimationFrame(draw)}
new ResizeObserver(schedule).observe($('plot'));document.fonts.ready.then(schedule);
function point(e){if(!result||!graph.x)return;const x=e.clientX-$('canvas').getBoundingClientRect().left;const i=Math.max(0,Math.min(p.years,Math.round((x-graph.left)*p.years/(graph.right-graph.left))));if(i!==hover){hover=i;schedule()}}
$('plot').onpointermove=point;$('plot').onpointerdown=point;
$('plot').onpointerleave=$('plot').onblur=()=>{hover=null;schedule()};
$('plot').onkeydown=e=>{if(['ArrowRight','ArrowLeft','Escape'].includes(e.key)){e.preventDefault();hover=e.key==='Escape'?null:Math.min(p.years,Math.max(0,(hover??0)+(e.key==='ArrowRight'?1:-1)));schedule()}};
const costKeys={ram:'نگهداری قوچ',het:'نگهداری میش هترو',hom:'نگهداری میش همو',lamb:'پرورش بره‌ها',young:'پرورش ماده‌های جوان',service:'خدمات جفت‌گیری',fixed:'هزینه‌های جانبی',extra:'هزینه اضافه',replacement:'خرید قوچ جایگزین'};
const salesKeys={het:'فروش نر مولد هترو',hom:'فروش نر مولد همو',meat:'فروش بره گوشتی',cull:'فروش میش حذفی',ram:'فروش قوچ قبلی',other:'سایر درآمدها'};
const herdKeys={opening:'کل گله ابتدای سال',ewes:'میش مولد ابتدای سال',growing:'ماده جوان ابتدای سال',lh:'بره هترو',lb:'بره همو',males:'بره نر فروخته‌شده',breeding:'از نرها به قیمت مولد',soldFem:'بره ماده فروخته‌شده',retained:'بره ماده نگهداری‌شده',culled:'حذف و فروش میش',deaths:'تلفات میش',youngLoss:'تلفات ماده جوان',replace:'تعویض قوچ',outside:'میش نیازمند قوچ بیرونی',endH:'میش هترو سال بعد',endB:'میش همو سال بعد',immature:'ماده نابالغ پایان سال',flock:'کل گله پایان سال'};
function show(t,body){$('dialogTitle').textContent=t;$('dialogBody').innerHTML=body;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
function close(){$('dialog').close()}
function detailsRow(i){
 const r=result.rows[i-1];
 function listing(t,k,d){return '<h3>'+t+'</h3><div class="dataList">'+Object.entries(k).map(([key,l])=>item(l,fa(d[key],2))).join('')+'</div>'}
 show('سال '+fa(i)+' تا '+date(r.year),'<div class="dataList">'+item('خالص نقدی سال',money(r.net),r.net<0?'negative':'positive')+item('مانده از شروع طرح',money(r.cash))+'</div>'+listing('گردش گله (رأس)',herdKeys,r)+listing('پرداخت‌ها (میلیون تومان)',{...costKeys,total:'جمع پرداخت'}, {...r.costs,total:r.cost})+listing('دریافتی‌ها (میلیون تومان)',{...salesKeys,total:'جمع درآمد'},{...r.income,total:r.rev}))
}
function payload(){return {p:{...p},mode,extras:JSON.parse(JSON.stringify(extras))}}
function restore(s){p={...defaults,...s.p};extras=s.extras||{};mode=s.mode||'base';planName=s.name||'';editorYear=1;invalid={};inputs();render();close()}
function getSaved(){try{const a=JSON.parse(localStorage.getItem('hemohetro.v1')||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function put(a){try{localStorage.setItem('hemohetro.v1',JSON.stringify(a));return true}catch{show('ذخیره انجام نشد','<p>مرورگر اجازه ذخیره محلی نداد. از منوی خروجی، فایل طرح را دریافت کنید.</p>');return false}}
function saveDialog(){
 const a=getSaved();
 show('ذخیره و بازیابی طرح','<p>طرح‌های ذخیره‌شده فقط روی همین مرورگر می‌مانند. برای انتقال طرح به دستگاه دیگر، فایل طرح را از بخش خروجی بگیرید.</p><form id="saveForm"><input class="nameInput" required maxlength="70" id="planName" aria-label="نام طرح" placeholder="نام طرح" value="'+esc(planName||'گله افشاری '+digit(p.year))+'"><button class="btn primary fullBtn" '+(!result?'disabled':'')+'>ذخیره به‌عنوان طرح جدید</button></form><button class="btn fullBtn" data-action="import">بازیابی از فایل طرح</button><input id="importFile" hidden type="file" accept=".json,application/json">'+(a.length?'<h3>طرح‌های من</h3>':'')+a.map((s,i)=>'<div class="saved"><b>'+esc(s.name)+'</b><button class="plain" data-load="'+i+'">باز کردن</button><button aria-label="حذف طرح" class="iconBtn" data-delete="'+i+'">'+ic('bin',18)+'</button></div>').join(''));
 $('saveForm').onsubmit=e=>{e.preventDefault();if(!result)return;let name=$('planName').value.trim();if(!name){$('planName').focus();return}let all=getSaved();all.unshift({...payload(),name});if(put(all)){planName=name;close();notify('طرح در همین مرورگر ذخیره شد.')}};
 $('importFile').onchange=async e=>{try{
 const file=e.target.files[0];if(!file)return;if(file.size>500000)throw Error();
 const s=JSON.parse(await file.text());if(!s.p||!s.extras||!['base','old','meat','custom'].includes(s.mode))throw Error();
 const clean={};for(const k of Object.keys(defaults)){const v=s.p[k],m=dataFields[k]||{year:{min:1380,max:1440},month:{min:1,max:12},years:{min:1,max:25}}[k];if(!Number.isFinite(v)||v<m.min||v>m.max||((!m.type&&['year','years','month'].includes(k)||['int','step'].includes(m.type))&&!Number.isInteger(v)))throw Error();clean[k]=v}
 let more={};for(const [n,obj] of Object.entries(s.extras)){if(!/^([1-9]|1\d|2[0-5])$/.test(n))throw Error();more[n]={};for(let k of Object.keys(obj)){if(!['cost','income','factor'].includes(k)||!Number.isFinite(obj[k])||obj[k]<0||obj[k]>(k==='factor'?10000:1e8))throw Error();more[n][k]=obj[k]}}
 if(clean.death+clean.cull>100||clean.het+clean.hom<1)throw Error();simulate(clean,more);
 restore({p:clean,extras:more,mode:s.mode,name:String(s.name||'').slice(0,70)});notify('طرح بازیابی شد.')
 }catch{show('فایل معتبر نیست','<p>فایل JSON ذخیره‌شده از همین محاسبه‌گر را انتخاب کنید.</p>')}}
}
function download(body,type,suffix){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download='hemohetro-'+p.year+'-'+p.years+'Y.'+suffix;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
const num=x=>Number(x.toFixed(5));
function csv(){
 const rows=[['دوره','ماه','سال شمسی','کل گله پایان دوره','بره سالم','هزینه (میلیون تومان)','درآمد (میلیون تومان)','خالص نقدی','مانده تجمعی',...Object.values(herdKeys).slice(0,-1),...Object.values(costKeys),...Object.values(salesKeys)],
 ['شروع',months[p.month-1],p.year,result.start,0,num(result.initial),0,num(-result.initial),num(-result.initial)]];
 result.rows.forEach(y=>rows.push([y.i,months[p.month-1],y.year,y.flock,y.lambs,y.cost,y.rev,y.net,y.cash,...Object.keys(herdKeys).slice(0,-1).map(k=>y[k]),...Object.values(y.costs),...Object.values(y.income)].map(v=>typeof v==='number'?num(v):v)));
 rows.push(['جمع دوره','',p.year+p.years,num(result.flock),num(result.lambTotal),num(result.expenses),num(result.revenue),num(result.cash),num(result.cash)]);
 download('\ufeff'+rows.map(a=>a.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8','csv');close()
}
function printParams(){
 $('printParams').innerHTML='<h3>فرض‌های محاسبه به میلیون تومان مگر در موارد مشخص‌شده</h3>'+Object.entries(dataFields).map(([k,f])=>item(f.t,digit(p[k])+(f.type==='%'?'٪':''))).join('')+Object.entries(extras).filter(([n])=>+n<=p.years).map(([n,x])=>item('سال '+digit(n)+'، ضریب نگهداری، هزینه و درآمد اضافه',fa(x.factor??100)+'٪، '+fa(x.cost||0)+'، '+fa(x.income||0))).join('')
}
window.onbeforeprint=()=>{printParams();hover=null;draw()};window.onafterprint=schedule;
const btn=(a,t,i)=>'<button data-action="'+a+'" class="btn fullBtn">'+(i?ic(i):'')+t+'</button>';
function act(a){
 if(['export','csv','json','print'].includes(a)&&!result){notify('ابتدا ورودی‌های نامعتبر را اصلاح کنید.');return}
 if(a==='reset')show('بازنشانی پارامترها','<p>همه مقادیر طرح جاری به پیش‌فرض برمی‌گردند. طرح‌های ذخیره‌شده باقی می‌مانند.</p><div class="dialogActions"><button class="btn" data-action="close">انصراف</button><button class="btn primary" data-action="confirm">بازنشانی</button></div>');
 if(a==='confirm'){restore({});notify('مقادیر پیش‌فرض اعمال شدند.')}
 if(a==='close')close();
 if(a==='more'){const showAll=$('parameters').classList.toggle('expanded');document.querySelector('[data-action="more"]').innerHTML=(showAll?'بستن تنظیمات پیشرفته':'تنظیمات پیشرفته')+ic('down');if(!showAll){document.querySelectorAll('details').forEach((el,i)=>el.open=i===0);$('parameters').scrollIntoView()}else document.querySelectorAll('details')[1].scrollIntoView({block:'nearest'})}
 if(a==='menu')show('بخش‌های طرح',btn('inputs','پارامترهای طرح','sliders')+btn('overview','نمای کلی','sale')+btn('annual','گزارش سالانه','table')+btn('help','راهنمای محاسبات','info'));
 if(['annual','inputs','overview'].includes(a)){close();$({annual:'report',inputs:'parameters',overview:'results'}[a]).scrollIntoView()}
 if(a==='save')saveDialog();
 if(a==='import')$('importFile').click();
 if(a==='export')show('خروجی گزارش',btn('csv','گزارش سالانه برای اکسل (CSV)','table')+btn('print','چاپ یا ذخیره PDF','printer')+btn('json','دریافت فایل طرح (JSON)','save'));
 if(a==='csv')csv();
 if(a==='json'){download(JSON.stringify({...payload(),name:planName},null,2),'application/json','json');close()}
 if(a==='print'){close();window.print()}
 if(a==='help')show('راهنمای محاسبات','<h3>از کجا شروع کنم؟</h3><p>زمان شروع، طول دوره و تعداد دام اولیه را تغییر دهید. نمودار و جدول هم‌زمان به‌روز می‌شوند. برای دیدن ریز محاسبات، یک سال را در جدول انتخاب کنید. تنظیمات قیمت‌ها در بخش پارامترها است.</p><h3>فرض‌های سه سناریو</h3><p>سناریوی پایه با فروش ۱۵٪ میش حذفی، تلفات ۳٪ مولد و ۲٪ جوان و فروش ۲۵٪ نرها به قیمت مولد شروع می‌شود. در فروش گوشتی همه نرها به قیمت وزن زنده فروخته می‌شوند. حالت بدون حذف و تلفات، تمام نرها را مولد می‌فروشد، قوچ را عوض نمی‌کند و برای بیش از ۵ میش به‌ازای هر قوچ، هزینه خدمات بیرونی دارد. با عوض کردن سناریو فقط همین فرض‌ها و ظرفیت قوچ به‌روز می‌شوند.</p><h3>تولیدمثل</h3><p>همه قوچ‌ها همو هستند. در هر دوره، نیمی از بره‌های میش هترو هترو و نیمی همو برآورد می‌شوند. بره‌های میش همو همگی همو هستند. بره‌های سالم سال از تعداد مولدها، نرخ بره سالم و دفعات زایش برآورد می‌شوند. مثلاً بره متولد سال اول با فرض دو سال تا اولین زایش در سال سوم طرح تولید دارد. دفعات زایش یک فرض محاسباتی است و هزینه و تلفات را باید متناسب با آن اصلاح کنید.</p><h3>جریان نقدی</h3><p>جمع درآمدها منهای خرید نخستین دام‌ها، تجهیز و تمام پرداخت‌های سالانه برابر مانده نقدی است. درآمد جانبی در مجموع دریافتی‌ها می‌آید. مانده نهایی با فروش گله شامل ارزش خالص دام‌هاست. نقطه سربه‌سر میانگین قیمت فروش لازم برای جبران کسری پیش از کسر هزینه فروش است. ارزش فعلی خالص با تنزیل جریان هر سال و فروش نهایی در پایان دوره محاسبه می‌شود.</p><h3>حدود برآورد</h3><p>قیمت‌ها فرضی‌اند و به بازار زنده وصل نیستند. انتخاب تاریخ، برچسب سال‌ها را جابه‌جا می‌کند و قیمت‌ها را تغییر نمی‌دهد. کسری نقدی در پایان سال سنجیده می‌شود و ممکن است نیاز نقدی در طول سال بیشتر باشد. ارزش زمین یا تجهیزات در پایان، مالیات و بهره وام خودکار محاسبه نمی‌شوند. هزینه‌هایی را که دارید وارد کنید. برای گله کوچک نتایج واقعی می‌تواند با میانگین اختلاف زیادی داشته باشد.</p>')
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,[data-row]');if(!t)return;
 const d=t.dataset;if(d.action)act(d.action);
 if(d.change){let k=d.target;$(k).value=digit(p[k]+Number(d.change));change({target:$(k)})}
 if(d.chart){chart=d.chart;hover=null;$('tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===t)));draw()}
 if(t.closest('[data-row]')&&result)detailsRow(+t.closest('[data-row]').dataset.row);
 if(d.load!==undefined){const s=getSaved()[+d.load];if(s){restore(s);notify('طرح ذخیره‌شده باز شد.')}}
 if(d.delete!==undefined){show('حذف طرح','<p>این طرح از مرورگر حذف شود؟</p><div class="dialogActions"><button class="btn" data-action="save">انصراف</button><button class="btn primary" data-remove="'+d.delete+'">حذف</button></div>')}
 if(d.remove!==undefined){const a=getSaved();a.splice(+d.remove,1);if(put(a))saveDialog()}
});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
function navigation(){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('current',a.hash===(location.hash==='#report'?'#report':'#home')))}
window.addEventListener('hashchange',navigation);navigation();inputs();render();

