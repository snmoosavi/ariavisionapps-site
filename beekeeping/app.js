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
  hive:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M3 12l9 5 9-5M7 6l9 5',
  honey:'M5 3h14v4H5zM7 7v2q-3 1-3 4v5q0 3 3 3h10q3 0 3-3v-5q0-3-3-4V7M12 11l-3 2v3l3 2 3-2v-3z',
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
 ['calendar','مشخصات اولیه',['date','period',['hives','تعداد کندوی فعال',1,99999,'step'],['kg','برداشت هر کندو (کیلو)',0,999], 'share']],
 ['wallet','سرمایه اولیه',['مبالغ به میلیون تومان است. اگر کندوها را از قبل دارید، برای برآورد بازده اقتصادی ارزش روز آن‌ها را وارد کنید. برای محاسبه فقط پرداخت‌های جدید، هزینه دارایی‌های موجود را صفر بگذارید.',['purchase','هر کندو با جمعیت'],['equipment','تجهیزات کل زنبورستان'],['setup','آماده‌سازی محل']]],
 ['honey','برداشت و فروش عسل',['قیمت‌ها به تومان برای هر کیلو عسل است. کل محصول قابل فروش بین مشتری مستقیم و خریدار عمده تقسیم می‌شود.',['bulk','قیمت عمده (تومان)'],['retail','قیمت مستقیم (تومان)'],['pack','بسته‌بندی و توزیع مستقیم (تومان)'],['unsold','سهم ضایعات و فروش‌نرفته',0,100,'%']]],
 ['heart','تلفات و جایگزینی',['تلفات در پایان فصل و پس از برداشت اعمال می‌شود. ابتدا از کلنی‌های جدید نگهداری‌شده و سپس با خرید جمعیت، کسری را جبران می‌کنیم.',['loss','تلفات سالانه کلنی‌ها',0,100,'%'],['replace','جبران کسری با خرید',0,100,'%'],['newColony','خرید جمعیت جایگزین (میلیون)']]],
 ['hive','تکثیر و توسعه',['درصدی از کلنی‌های آغاز سال برای بچه‌گیری انتخاب می‌شوند. از هر کلنی انتخابی حداکثر یک کلنی جدید به دست می‌آید.',['split','سهم کلنی‌های بچه‌ده',0,100,'%'],['success','موفقیت بچه‌گیری',0,100,'%'],['penalty','افت عسل هر کندوی بچه‌ده',0,100,'%'],['keep','نگهداری بچه‌کندوها',0,100,'%'],['cap','سقف کلنی‌های فعال',0,10000000,'int'],'سقف صفر یعنی بدون محدودیت. کلنی‌های جدید مازاد فروخته می‌شوند. مبالغ زیر به میلیون تومان برای هر مورد است.',['splitCost','هزینه هر اقدام به تکثیر'],['box','هزینه کندوی خالی جدید'],['splitSale','فروش هر بچه بدون جعبه']]],
 ['leaf','هزینه سالانه هر کندو',['مبالغ برای یک کلنی و به میلیون تومان است. هزینه تعویض ملکه از ضرب درصد تعویض در قیمت ملکه به دست می‌آید.',['feed','تغذیه و مکمل'],['health','دارو و کنترل آفات'],['queenRate','تعویض ملکه',0,100,'%'],['queen','قیمت هر ملکه'],['frames','موم، قاب و تعمیرات'],['move','حمل‌ونقل و کوچ'],['misc','سایر هزینه‌های هر کندو']]],
 ['home','هزینه‌های ثابت',['مبالغ به میلیون تومان برای کل زنبورستان است.',['wages','دستمزد ماهانه'],['rent','اجاره ماهانه'],['fixed','سایر هزینه‌های ثابت سالانه']]],
 ['coins','محصولات جانبی',['درآمد سالانه هر کلنی از محصولات زیر را به میلیون تومان وارد کنید.',['wax','موم'],['pollen','گرده گل'],['jelly','ژل رویال'],['propolis','بره‌موم'],['sideCost','هزینه تولید جانبی هر کلنی'],['other','درآمد دیگر کل زنبورستان در سال']]],
 ['sale','تورم و ارزش پایانی',['نرخ‌ها سالانه‌اند. با نرخ صفر محاسبات به قیمت ثابت سال اول است. تورم عمومی فقط برای محاسبه قدرت خرید استفاده می‌شود.',['growth','رشد قیمت محصولات',-95,300,'%'],['costGrowth','رشد هزینه‌ها',-95,300,'%'],['colonyGrowth','رشد قیمت کلنی و جمعیت',-95,300,'%'],['inflation','تورم عمومی',0,300,'%'],['discount','نرخ تنزیل اسمی',0,300,'%'],['endValue','ارزش هر کندوی فعال به قیمت سال اول'],['gearValue','ارزش کل تجهیزات در سال آخر'],['exit','هزینه فروش نهایی',0,99,'%']]],
 ['table','تنظیمات سال‌به‌سال',['extras']]
];
let p={...defaults},extras={},mode='base',result,chart='cash',hover=null,invalid={},timer,planName='';
const date=y=>months[p.month-1]+' '+digit(y);
function choice(k,opts,aria){return '<div class="choice"><select aria-label="'+aria+'" id="'+k+'">'+opts.map(([v,t])=>'<option value="'+v+'" '+(v===p[k]?'selected':'')+'>'+t+'</option>').join('')+'</select>'+ic('down')+'</div>'}
function field(a){
 if(a==='date')return '<div class="date"><label for="year">زمان شروع طرح</label><div class="yearPick">'+choice('month',months.map((t,i)=>[i+1,t]),'ماه شروع')+choice('year',Array.from({length:61},(_,i)=>[1380+i,digit(1380+i)]),'سال شروع')+'</div></div>';
 if(a==='period')return '<div class="durationBox"><div class="duration"><label for="years">طول دوره</label><strong id="yearsLabel"></strong></div><input class="slider" type="range" min="1" max="25" step="1" value="'+p.years+'" id="years"><div class="ends"><span>۱ سال</span><span>۲۵ سال</span></div></div>';
 if(a==='share'){
  dataFields.direct={min:0,max:100,t:'سهم فروش مستقیم',type:'%'};
  return '<div class="durationBox"><div class="duration"><label for="direct">سهم فروش مستقیم</label><strong id="directLabel"></strong></div><input class="slider" type="range" min="0" max="100" step="1" value="'+p.direct+'" id="direct" data-field="direct"><div class="ends"><span>همه عمده</span><span>همه مستقیم</span></div></div>';
 }
 if(a==='extras')return '<div class="wide" id="extraFields"></div>';
 if(typeof a==='string')return '<p class="helpText">'+a+'</p>';
 const [k,t,min=0,max=1e8,type='']=a;dataFields[k]={t,min,max,type};
 const step=type==='step',integer=step||type==='int';
 const q='<input id="'+k+'" autocomplete="off" data-field="'+k+'" type="text" inputmode="'+(integer?'numeric':'decimal')+'" value="'+(k==='kg'||p[k]<1000||!Number.isInteger(p[k])?digit(p[k]):fa(p[k],3))+'">';
 return '<div class="field"><label for="'+k+'">'+t+'</label>'+(step?'<div class="step"><button aria-label="کاهش '+t+'" data-change="-1" data-target="'+k+'">−</button>'+q+'<button aria-label="افزایش '+t+'" data-change="1" data-target="'+k+'">+</button></div>':'<div class="entry">'+q+(type==='%'?'<small>٪</small>':'')+'</div>')+'</div>';
}
function inputs(){
 $('inputs').innerHTML=fields.map(([iconName,title,items],j)=>'<details '+(!j?'open':'')+'><summary>'+ic(iconName)+title+ic('down')+'</summary><div class="fields">'+items.map(field).join('')+'</div></details>').join('')+'<button class="btn mobile mobileAll" data-action="more">تنظیمات پیشرفته '+ic('down')+'</button>';
 $('parameters').classList.remove('expanded');extraUI();updateControls()
}
let editorYear=1;
function extraUI(){
 editorYear=Math.min(editorYear,p.years);const v=extras[editorYear]||{};
 $('extraFields').innerHTML='<div class="fields" style="padding:0"><p class="helpText">برای خشکسالی یا برداشت بیشتر، ضریب برداشت را تغییر دهید. ۱۰۰٪ یعنی مقدار معمول. ضریب نگهداری روی هزینه‌های سالانه هر کندو اثر می‌گذارد. تلفات خالی از نرخ عمومی پیروی می‌کند. مبالغ اضافی مخصوص همین سال‌اند.</p><div class="choice"><select aria-label="سال تنظیمات" id="extraYear">'+Array.from({length:p.years},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===editorYear?'selected':'')+'>سال '+fa(i+1)+' تا '+date(p.year+i+1)+'</option>').join('')+'</select>'+ic('down')+'</div>'+[['yieldFactor','ضریب برداشت (٪)'],['factor','ضریب نگهداری (٪)'],['loss','تلفات این سال (٪)'],['cost','هزینه اضافه (میلیون)'],['income','درآمد اضافه (میلیون)']].map(([k,t])=>'<div class="field"><label for="ex'+k+'">'+t+'</label><div class="entry"><input id="ex'+k+'" data-extra="'+k+'" inputmode="decimal" placeholder="نرخ عمومی" value="'+digit(v[k]??(k.endsWith('actor')?100:k==='loss'?'':0))+'"></div></div>').join('')+'</div>'
}
function updateControls(){
 $('directLabel').textContent=fa(p.direct)+'٪';$('direct').style.setProperty('--pos',p.direct+'%');
 $('yearsLabel').textContent=fa(p.years)+' سال';$('years').style.setProperty('--pos',100*(p.years-1)/24+'%');
 $('scenario').value=mode;
 document.querySelectorAll('[data-change]').forEach(b=>{let k=b.dataset.target,m=dataFields[k],v=p[k]+Number(b.dataset.change);b.disabled=v<m.min||v>m.max});
}
function change(e){
 const el=e.target,k=el.dataset.field,x=el.dataset.extra;
 if(x==='loss'&&!el.value.trim()){
   delete invalid[el.id];if(extras[editorYear])delete extras[editorYear].loss;
   el.parentElement.classList.remove('bad');el.removeAttribute('aria-invalid');render();return;
 }
 if(k||x){
  const n=parse(el.value),m=k?dataFields[k]:{min:0,max:x==='loss'?100:x.endsWith('actor')?10000:1e8,t:'مقدار سالانه'};
  const bad=!Number.isFinite(n)||n<m.min||n>m.max||(['int','step'].includes(m.type)&&!Number.isInteger(n));
  el.parentElement.classList.toggle('bad',bad);el.setAttribute('aria-invalid',bad?'true':'false');
  if(bad){invalid[el.id]=m.t+' باید بین '+fa(m.min)+' و '+fa(m.max)+' باشد.'}
  else {delete invalid[el.id];if(x){extras[editorYear]??={};extras[editorYear][x]=n}else{p[k]=n;if(k in scenarios.base.values)mode=Object.keys(scenarios).find(id=>Object.entries(scenarios[id].values).every(([key,v])=>p[key]===v))||'custom'}}
 }else if(['year','month','years'].includes(el.id)){p[el.id]=+el.value;delete invalid.exfactor;delete invalid.exyieldFactor;delete invalid.exloss;delete invalid.excost;delete invalid.exincome;extraUI()}
 else if(el.id==='extraYear'){editorYear=+el.value;delete invalid.exfactor;delete invalid.exyieldFactor;delete invalid.exloss;delete invalid.excost;delete invalid.exincome;extraUI()}
 else return;
 updateControls();render()
}
$('inputs').addEventListener('input',change);
$('inputs').addEventListener('focusin',e=>{if(e.target.type==='text')e.target.select()});
$('inputs').addEventListener('focusout',e=>{let el=e.target;if(el.type==='text'&&el.value.trim()&&!invalid[el.id])el.value=Number.isInteger(parse(el.value))&&parse(el.value)>=1000?fa(parse(el.value),0):digit(parse(el.value))});
$('scenario').onchange=e=>{
 const v=e.target.value;if(!scenarios[v])return;mode=v;Object.assign(p,scenarios[mode].values);
 for(const k in scenarios[mode].values){$(k).value=k==='direct'?String(p[k]):digit(p[k]);delete invalid[k];$(k).parentElement.classList.remove('bad');$(k).removeAttribute('aria-invalid')}
 updateControls();render();notify('سهم فروش، برداشت، تلفات و بچه‌گیری طبق سناریو تنظیم شدند.')
};
function notify(t){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=t;timer=setTimeout(()=>$('toast').hidden=true,3400)}
function compact(x){const m=Math.abs(x);if(m>=1e9)return [fa(x/1e9,2),'میلیون میلیارد تومان'];if(m>=1e6)return [fa(x/1e6,2),'هزار میلیارد تومان'];return m>=1000?[fa(x/1000,2),'میلیارد تومان']:[fa(x,1),'میلیون تومان']}
const money=x=>compact(x).join(' ');
function card(k,title,pair){return '<article class="metric"><div class="metricTop">'+ic(k,21)+title+'</div><div class="metricValue"><strong>'+pair[0]+'</strong><span>'+pair[1]+'</span></div></article>'}
function item(t,v,color=''){return '<div><span>'+t+'</span><b class="'+color+'"><bdi>'+v+'</bdi></b></div>'}
function render(){
 let err=Object.values(invalid)[0];
 if(!err)try{result=simulate(p,extras)}catch(e){err=e.message}
 for(const el of [$('error'),$('warning')]){el.hidden=!err;el.textContent=err||''}
 document.querySelectorAll('#results > :not(#error)').forEach(el=>el.inert=!!err);
 if(err){result=null;return}
 const r=result,n=p.years;
 const mood=v=>v<0?'negative':'positive';
 $('metrics').innerHTML=card('honey','برداشت سالانه',[fa(r.totalKg/n),'کیلوگرم'])+card('sale','درآمد سالانه',compact(r.revenue/n))+card('cost','هزینه سالانه',compact(r.op/n))+card('wallet',r.net<0?'زیان سالانه':'سود سالانه',compact(Math.abs(r.net)/n));
 $('metrics').lastElementChild.classList.toggle('loss',r.net<0);
 $('range').textContent=date(p.year)+' تا '+date(p.year+n);
 const options=[['فروش عمده',0,r.bulkNet],['ترکیب دلخواه',50,(r.directNet+r.bulkNet)/2],['فروش مستقیم',100,r.directNet]];
 if(p.direct>0&&p.direct<100)options[1]=['فروش ترکیبی',p.direct,r.net];
 $('options').innerHTML=options.map(([t,d,v])=>'<button data-share="'+d+'" aria-pressed="'+(d===p.direct)+'"><span>'+t+' · '+fa(d)+'٪ مستقیم</span><strong class="'+mood(v)+'"><bdi>'+money(v/n)+'</bdi></strong></button>').join('');
 const diff=(r.directNet-r.bulkNet)/n;
 $('compareNote').textContent=diff===0?'با این ورودی‌ها، سود دو روش فروش برابر است.':'با فروش مستقیم همه عسل، سود سالانه پس از کسر بسته‌بندی و توزیع، '+money(Math.abs(diff))+(diff>0?' بیشتر':' کمتر')+' از فروش عمده است.';
 $('balance').innerHTML=item('سرمایه اولیه',money(r.initial))+item('سرمایه موردنیاز با هزینه‌های دوره',money(r.need))+item('میانگین سود ماهانه',money(r.net/n/12),mood(r.net))+item('سود سالانه به سرمایه موردنیاز',r.need>0?fa(r.net/n/r.need*100,2)+'٪':'تعریف نشده',mood(r.net))+item('میانگین سود سالانه هر کندوی فعال',r.rows.some(y=>y.opening>0)?money(r.net/r.rows.reduce((a,y)=>a+y.opening,0)):'—',mood(r.net))+item('بازگشت سرمایه',r.paid===null?'خارج از دوره':r.paid===0?'بدون خرید اولیه':'پایان سال '+fa(r.paid))+item('تعداد کلنی در پایان',fa(r.hives,2))+item('برداشت سربه‌سر سال اول',r.rows[0].minKg===null?'دست‌نیافتنی':fa(r.rows[0].minKg,2)+' کیلو در هر کندو')+item('مانده پس از خرید اولیه',money(r.cash),mood(r.cash))+item('ارزش خالص دارایی پایانی',money(r.residual))+item('خالص با فروش دارایی‌ها',money(r.result),mood(r.result))+item('ارزش فعلی خالص',money(r.npv),mood(r.npv))+item('میانگین سود سالانه به قیمت سال اول',money(r.netReal/n),mood(r.netReal))+item('خالص با فروش به قیمت سال اول',money(r.realResult),mood(r.realResult))+'<p class="micro">شاخص‌های سالانه میانگین دوره‌اند. هزینه و سود سالانه خرید اولیه را شامل نمی‌شوند. برای سرمایه موردنیاز، پرداخت کل هزینه‌های هر سال پیش از فروش همان سال فرض شده است.</p>';
 $('data').innerHTML='<tr><td>شروع طرح</td><td>'+fa(r.start)+'</td><td>—</td><td>'+fa(r.initial)+'</td><td>—</td><td class="negative"><bdi>'+fa(-r.initial)+'</bdi></td><td></td></tr>'+r.rows.map(y=>'<tr data-row="'+y.i+'"><td><button aria-label="جزئیات سال '+fa(y.i)+'">'+date(y.year)+'</button></td><td>'+fa(y.hives)+'</td><td>'+fa(y.harvest)+'</td><td>'+fa(y.cost)+'</td><td>'+fa(y.rev)+'</td><td class="'+mood(y.net)+'"><bdi>'+fa(y.net)+'</bdi></td><td>'+ic('left',16)+'</td></tr>').join('')+'<tr><th>کل دوره</th><th>'+fa(r.hives)+'</th><th>'+fa(r.totalKg)+'</th><th>'+fa(r.expenses)+'</th><th>'+fa(r.revenue)+'</th><th><bdi>'+fa(r.cash)+'</bdi></th><th></th></tr>';
 hover=null;draw()
}
$('options').addEventListener('click',e=>{
 const b=e.target.closest('button[data-share]');if(!b)return;
 $('direct').value=b.dataset.share;change({target:$('direct')});
 const preset=Object.entries(scenarios).find(([,s])=>Object.entries(s.values).every(([k,v])=>p[k]===v));
 if(preset){mode=preset[0];updateControls()}
 $('options').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
});
let graph={},pending;
const colors=['#d98a09','#197868'];
function series(){
 const r=result;
 if(chart==='hives')return ['روند تعداد کلنی‌ها','کلنی',[['کلنی فعال',[r.start,...r.rows.map(y=>y.hives)]],['تلفات سالانه',[0,...r.rows.map(y=>y.lost)]]]];
 if(chart==='yield')return ['برداشت و فروش عسل','کیلوگرم',[['برداشت',[0,...r.rows.map(y=>y.harvest)]],['فروش مستقیم',[0,...r.rows.map(y=>y.direct)]]]];
 if(chart==='money')return ['هزینه و درآمد سالانه','میلیون تومان',[['درآمد',[0,...r.rows.map(y=>y.rev)]],['هزینه',[r.initial,...r.rows.map(y=>y.cost)]]]];
 return ['جریان نقدی زنبورستان','میلیون تومان',[['مانده تجمعی',[-r.initial,...r.rows.map(y=>y.cash)]],['خالص سالانه',[0,...r.rows.map(y=>y.net)]]]]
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
 ctx.font='400 13px Vazir, Tahoma';ctx.fillStyle='#716d63';ctx.textBaseline='middle';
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
 {
  path(values[0][1]);ctx.lineTo(right,bottom);ctx.lineTo(left,bottom);ctx.closePath();
  const g=ctx.createLinearGradient(0,top,0,bottom);g.addColorStop(0,'rgba(229,153,22,0.22)');g.addColorStop(1,'rgba(229,153,22,0.015)');ctx.fillStyle=g;ctx.fill()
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
const costKeys={feed:'تغذیه و مکمل',health:'سلامت و آفات',queens:'ملکه',frames:'قاب و تعمیرات',move:'کوچ',misc:'متفرقه هر کلنی',split:'تکثیر',boxes:'کندوی جدید',replace:'جایگزینی تلفات',pack:'بسته‌بندی و توزیع',side:'هزینه محصولات جانبی',fixed:'ثابت',extra:'هزینه اضافه'};
const salesKeys={bulk:'فروش عمده عسل',direct:'فروش مستقیم عسل',splits:'فروش بچه‌کندو',wax:'موم',pollen:'گرده گل',jelly:'ژل رویال',propolis:'بره‌موم',other:'سایر درآمدها',extra:'درآمد اضافه'};
const hiveKeys={opening:'کلنی آغاز سال',attempts:'اقدام به تکثیر',produced:'بچه‌گیری موفق',lost:'تلفات',retained:'کلنی جدید نگهداری‌شده',soldSplits:'کلنی فروخته‌شده',restocked:'خرید جمعیت جایگزین',boxes:'خرید کندوی خالی',hives:'کلنی پایان سال'};
const honeyKeys={harvest:'برداشت عسل',bulk:'فروش عمده',direct:'فروش مستقیم',unsold:'ضایعات و فروش‌نرفته'};
function show(t,body){$('dialogTitle').textContent=t;$('dialogBody').innerHTML=body;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
function close(){$('dialog').close()}
function detailsRow(i){
 const r=result.rows[i-1];
 function listing(t,k,d){return '<h3>'+t+'</h3><div class="dataList">'+Object.entries(k).map(([key,l])=>item(l,fa(d[key],2))).join('')+'</div>'}
 show('سال '+fa(i)+' تا '+date(r.year),'<div class="dataList">'+item('خالص نقدی سال',money(r.net),r.net<0?'negative':'positive')+item('مانده از شروع طرح',money(r.cash))+'</div>'+listing('کلنی‌ها',hiveKeys,r)+listing('عسل (کیلوگرم)',honeyKeys,r)+listing('پرداخت‌ها (میلیون تومان)',{...costKeys,total:'جمع پرداخت'}, {...r.costs,total:r.cost})+listing('دریافتی‌ها (میلیون تومان)',{...salesKeys,total:'جمع درآمد'},{...r.income,total:r.rev}))
}
function payload(){return {p:{...p},mode,extras:JSON.parse(JSON.stringify(extras))}}
function restore(s){p={...defaults,...s.p};extras=s.extras||{};mode=s.mode||'base';planName=s.name||'';editorYear=1;invalid={};inputs();render();close()}
function getSaved(){try{const a=JSON.parse(localStorage.getItem('beekeeping.v1')||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function put(a){try{localStorage.setItem('beekeeping.v1',JSON.stringify(a));return true}catch{show('ذخیره انجام نشد','<p>مرورگر اجازه ذخیره محلی نداد. از منوی خروجی، فایل طرح را دریافت کنید.</p>');return false}}
function saveDialog(){
 const a=getSaved();
 show('ذخیره و بازیابی طرح','<p>طرح‌های ذخیره‌شده فقط روی همین مرورگر می‌مانند. برای انتقال طرح به دستگاه دیگر، فایل طرح را از بخش خروجی بگیرید.</p><form id="saveForm"><input class="nameInput" required maxlength="70" id="planName" aria-label="نام طرح" placeholder="نام طرح" value="'+esc(planName||'زنبورستان '+digit(p.year))+'"><button class="btn primary fullBtn" '+(!result?'disabled':'')+'>ذخیره به‌عنوان طرح جدید</button></form><button class="btn fullBtn" data-action="import">بازیابی از فایل طرح</button><input id="importFile" hidden type="file" accept=".json,application/json">'+(a.length?'<h3>طرح‌های من</h3>':'')+a.map((s,i)=>'<div class="saved"><b>'+esc(s.name)+'</b><button class="plain" data-load="'+i+'">باز کردن</button><button aria-label="حذف طرح" class="iconBtn" data-delete="'+i+'">'+ic('bin',18)+'</button></div>').join(''));
 $('saveForm').onsubmit=e=>{e.preventDefault();if(!result)return;let name=$('planName').value.trim();if(!name){$('planName').focus();return}let all=getSaved();all.unshift({...payload(),name});if(put(all)){planName=name;close();notify('طرح در همین مرورگر ذخیره شد.')}};
 $('importFile').onchange=async e=>{try{
 const file=e.target.files[0];if(!file)return;if(file.size>500000)throw Error();
 const s=JSON.parse(await file.text());if(!s.p||!s.extras||Array.isArray(s.extras)||typeof s.extras!=='object'||![...Object.keys(scenarios),'custom'].includes(s.mode))throw Error();
 const clean={};for(const k of Object.keys(defaults)){const v=s.p[k],m=dataFields[k]||{year:{min:1380,max:1440},month:{min:1,max:12},years:{min:1,max:25}}[k];if(!Number.isFinite(v)||v<m.min||v>m.max||((!m.type&&['year','years','month'].includes(k)||['int','step'].includes(m.type))&&!Number.isInteger(v)))throw Error();clean[k]=v}
 let more={};for(const [n,obj] of Object.entries(s.extras)){if(!/^([1-9]|1\d|2[0-5])$/.test(n))throw Error();more[n]={};for(let k of Object.keys(obj)){if(!['cost','income','factor','yieldFactor','loss'].includes(k)||!Number.isFinite(obj[k])||obj[k]<0||obj[k]>(k==='loss'?100:k.endsWith('actor')?10000:1e8))throw Error();more[n][k]=obj[k]}}
 if(!Number.isInteger(clean.direct))throw Error();simulate(clean,more);
 restore({p:clean,extras:more,mode:s.mode,name:String(s.name||'').slice(0,70)});notify('طرح بازیابی شد.')
 }catch{show('فایل معتبر نیست','<p>فایل JSON ذخیره‌شده از همین محاسبه‌گر را انتخاب کنید.</p>')}}
}
function download(body,type,suffix){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download='beekeeping-'+p.year+'-'+p.years+'Y.'+suffix;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
const num=x=>Number(x.toFixed(5));
function csv(){
 const keys=[...Object.values(hiveKeys),...Object.values(honeyKeys).map(k=>k+' (کیلوگرم)'),...Object.values(costKeys).map(k=>'هزینه '+k),...Object.values(salesKeys).map(k=>'درآمد '+k)];
 const rows=[['دوره','ماه','سال شمسی','هزینه (میلیون تومان)','درآمد (میلیون تومان)','خالص نقدی','مانده تجمعی','خالص به قیمت سال اول',...keys],
 ['شروع',months[p.month-1],p.year,num(result.initial),0,num(-result.initial),num(-result.initial),num(-result.initial),result.start]];
 result.rows.forEach(y=>rows.push([y.i,months[p.month-1],y.year,y.cost,y.rev,y.net,y.cash,y.real,...Object.keys(hiveKeys).map(k=>y[k]),...Object.keys(honeyKeys).map(k=>y[k]),...Object.keys(costKeys).map(k=>y.costs[k]),...Object.keys(salesKeys).map(k=>y.income[k])].map(v=>typeof v==='number'?num(v):v)));
 rows.push(['جمع دوره با خرید اولیه','',p.year+p.years,num(result.expenses),num(result.revenue),num(result.cash),num(result.cash),num(result.netReal-result.initial)]);
 rows.push(['ارزش خالص دارایی پایانی (میلیون تومان)',num(result.residual)],['خالص با فروش دارایی‌ها (میلیون تومان)',num(result.result)]);
 download('\ufeff'+rows.map(a=>a.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8','csv');close()
}
function printParams(){
 $('printParams').innerHTML='<h3>فرض‌های محاسبه به میلیون تومان مگر در موارد مشخص‌شده</h3>'+item('آغاز',date(p.year))+item('دوره',fa(p.years)+' سال')+Object.entries(dataFields).map(([k,f])=>item(f.t,digit(p[k])+(f.type==='%'?'٪':''))).join('')+Object.entries(extras).filter(([n])=>+n<=p.years).map(([n,x])=>item('سال '+digit(n)+'، ضرایب برداشت و نگهداری، تلفات، هزینه و درآمد اضافه',fa(x.yieldFactor??100)+'٪، '+fa(x.factor??100)+'٪، '+fa(x.loss??p.loss)+'٪، '+fa(x.cost||0)+'، '+fa(x.income||0))).join('')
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
 if(a==='help')show('راهنمای محاسبات',`<h3>تنظیم طرح</h3><p>ماه و سال شروع، مدت، تعداد کندو و میانگین برداشت هر کندو را وارد کنید. دوره‌ها از ماه شروع تا همان ماه در سال بعدند. انتخاب تاریخ فقط برچسب گزارش را تغییر می‌دهد. همه مبالغ به میلیون تومان‌اند، به‌جز قیمت و بسته‌بندی هر کیلو عسل که به تومان وارد می‌شوند.</p>
<h3>سناریوها</h3><p>حالت‌های عمده، ترکیبی و مستقیم به‌ترتیب صفر، ۵۰ و ۱۰۰ درصد فروش مستقیم دارند و برداشت ۱۲ کیلو، تلفات ۱۶٪ و تکثیر صفر را اعمال می‌کنند. توسعه، فروش ترکیبی و ۳۰٪ بچه‌گیری دارد. در سناریوی کم‌بازده برداشت ۸ کیلو و تلفات ۲۵٪ است. تغییر سناریو فقط این چهار متغیر را تغییر می‌دهد. بازنشانی همه ورودی‌ها را برمی‌گرداند.</p>
<h3>عسل و فروش</h3><p>برداشت از کلنی‌های ابتدای سال به دست می‌آید. افت حاصل از بچه‌گیری و ضریب برداشت سالانه در آن لحاظ می‌شود. برای مثال، بچه‌گیری از ۲۰٪ کلنی‌ها با افت ۲۵٪ در آن‌ها، برداشت کل را ۵٪ کم می‌کند. مانده پس از ضایعات به دو روش فروخته می‌شود. هزینه بسته‌بندی مستقیم فقط روی سهم فروش مستقیم اعمال می‌شود. عسل فروش‌نرفته به سال بعد منتقل نمی‌شود.</p>
<h3>چرخه کلنی‌ها</h3><p>تلفات پس از برداشت به جمعیت اول سال اعمال می‌شود. برای تلفات پیش از برداشت، ضریب برداشت همان سال را هم کم کنید. بچه‌های موفق تا سقف تعیین‌شده نگه داشته و بقیه فروخته می‌شوند. کلنی‌های جدید ابتدا جای خالی تلفات را می‌گیرند. در صورت باقی‌ماندن کسری، درصد انتخابی با خرید جمعیت جبران می‌شود. هزینه جعبه جدید فقط برای رشد خالص است. تولید کلنی جدید از سال بعد شروع می‌شود. اعشار میانگین آماری است.</p>
<h3>هزینه و سود</h3><p>هزینه هر سال شامل نگهداری، تکثیر، جایگزینی، بسته‌بندی و مبالغ اضافی است. سود عملیاتی سالانه پیش از خرید اولیه است. سرمایه موردنیاز، بیشترین کسری با فرض پرداخت همه هزینه‌های هر سال قبل از درآمد همان سال است. نسبت سود به سرمایه از تقسیم متوسط سود عملیاتی سالانه بر سرمایه موردنیاز به دست می‌آید. درآمد ماهانه به‌صورت میانگین نشان داده می‌شود و فروش می‌تواند فصلی باشد. بازگشت سرمایه، اولین پایان سال با مانده نامنفی است. نقطه سربه‌سر سال اول، حداقل برداشت هر کلنی پس از افت تولید و پیش از ضایعات برای پوشش هزینه جاری است.</p>
<h3>تورم و دارایی‌ها</h3><p>رشد قیمت فروش، هزینه‌ها و قیمت کلنی از سال دوم جداگانه اعمال می‌شوند. درآمد و هزینه اضافه هر سال و ارزش تجهیزات در پایان، مستقیماً با مبلغ همان سال محاسبه می‌شوند. برای قدرت خرید، سال اول مبناست. ارزش فعلی خالص با تنزیل جریان هر سال و ارزش خالص دارایی در پایان دوره به دست می‌آید. فروش نهایی فقط در شاخص‌های شامل دارایی منظور می‌شود.</p>
<h3>حدود برآورد</h3><p>مقادیر پیش‌فرض نمونه‌اند. بازار زنده، دستمزد مالک، بهره وام و مالیات خودکار لحاظ نمی‌شوند. درآمد جانبی به‌صورت مستقل وارد می‌شود. اثر برداشت محصولات دیگر بر عسل را در مقدار برداشت تنظیم کنید. طرح‌های ذخیره‌شده فقط در همین مرورگر می‌مانند.</p>`);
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

