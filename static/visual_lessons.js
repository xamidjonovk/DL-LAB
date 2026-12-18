// Educational diagrams use small, explicit examples. The lab below runs the trained models.
const visualLessons = {
  0: {
    title: "Neyron va uni o‘qitish qanday ishlaydi?",
    steps: [
      ["1. Kirish", "Ma’lumot", "Har bir kirish bitta qiymat. Kirishlar soni masalaga va qatlam tuzilishiga bog‘liq.", "n-input"],
      ["2. Vaznlar", "Ko‘paytirish", "Har bir kirish o‘z vazniga ko‘paytiriladi. Vazn signalning ta’sirini belgilaydi.", "n-weight"],
      ["3. Yig‘indi", "Siljish", "Ko‘paytmalar va siljish qo‘shiladi. Natija aktivatsiya funksiyasiga beriladi.", "n-sum"],
      ["4. O‘qitish", "Xato va gradient", "Taxmin haqiqiy javob bilan solishtiriladi. Gradient yordamida vaznlar yangilanadi.", "n-train"]
    ],
    takeaway: "TensorFlow va PyTorch bir xil hisoblash g‘oyasini turli dasturlash vositalari orqali bajaradi. Amaliy loyihada ikkala kodni va haqiqiy o‘qitish qadamlarini ko‘ring."
  },
  1: {
    title: "Xom ma’lumot modelga qanday tayyorlanadi?",
    steps: [
      ["1. Yig‘ish", "Xom rasmlar", "Rasm va uning to‘g‘ri yorlig‘i bir juft bo‘ladi. Dublikat va xatolar tekshiriladi.", "data-collect"],
      ["2. Ajratish", "Uch to‘plam", "O‘qitish modelni o‘rgatadi. Validatsiya sozlashga, test esa yakuniy mustaqil baholashga xizmat qiladi.", "data-split"],
      ["3. Masshtab", "0 dan 1 gacha", "Kulrang piksel 0–255 oralig‘ida bo‘lsa, 255 ga bo‘lib 0–1 oralig‘iga o‘tkazish mumkin.", "data-scale"],
      ["4. Natija", "Modelga tayyor", "O‘quv qismidan olingan tayyorlash qoidasi qolgan qismlarga ham bir xil qo‘llanadi.", "data-ready"]
    ],
    takeaway: "Tajribada haqiqiy rasmdagi pikselni va validatsiya ulushi o‘zgarganda bo‘linishni ko‘ring."
  },
  2: {
    title: "Ko‘p qatlamli tarmoq XORni qanday yechadi?",
    steps: [
      ["1. Muammo", "Ikkita tugma", "Faqat bitta tugma yoqilganida chiroq yonsin. Har ikkisi bir xil bo‘lsa, o‘chiq bo‘ladi.", "xor-input"],
      ["2. Chegara", "Bitta neyron", "Bitta chiziqli chegara XORning to‘rt holatini to‘liq ajratolmaydi.", "xor-line"],
      ["3. Yashirin", "Ikki belgi", "Bir neyron birinchi tugma ustunligini, boshqasi ikkinchi tugma ustunligini ajratadi.", "xor-hidden"],
      ["4. Chiqish", "Natijalarni qo‘shish", "Ikki yashirin javob birlashtiriladi. Aynan bitta tugma yoqilganda chiqish 1 bo‘ladi.", "xor-output"]
    ],
    takeaway: "Amaliy tajribada vaznlarni o‘zingiz o‘qiting, qaror chegarasi va xatoning o‘zgarishini ko‘ring."
  },
  3: {
    title: "CNN rasmda shaklni qanday topadi?",
    steps: [
      ["1. Rasm", "Piksel", "Rasm — yorug‘lik sonlaridan tuzilgan jadval. Quyida 0 qorani, 1 yorug‘ nuqtani bildiradi.", "pixels"],
      ["2. Filtr", "3 × 3 oyna", "Filtr kichik oynani rasm ustida siljitadi. Har katak o‘z vazniga ko‘payadi va natijalar qo‘shiladi.", "filter"],
      ["3. Belgi", "Xarita", "Filtr mos kelgan joyda faollik yuqori bo‘ladi. Ko‘plab filtrlar turli chet va naqshlarni ajratadi.", "feature"],
      ["4. Javob", "Toifa", "Keyingi qatlamlar belgilarni birlashtiradi. Yakunda model har bir kiyim toifasiga ball beradi.", "class"]
    ],
    takeaway: "Amaliy tajribada o‘qitilgan filtrni va haqiqiy 28 × 28 rasmdagi natijasini o‘zingiz tanlaysiz."
  },
  4: {
    title: "RNN oldingi kunlarni qanday eslaydi?",
    steps: [
      ["1. Kirish", "Kunlik savdo", "Har kuni sotilgan mahsulot soni ketma-ket beriladi. Bu yerda uch kunlik kichik misol ko‘rsatilgan.", "days"],
      ["2. Xotira", "Yashirin holat", "Model bugungi sonni oldingi holat bilan birlashtirib, yangi holat hosil qiladi. Shu holat keyingi kunga o‘tadi.", "memory"],
      ["3. Farq", "RNN · LSTM · GRU", "Oddiy RNN bitta holatni yangilaydi. LSTM alohida xotira va darvozalar, GRU esa ikki darvozadan foydalanadi.", "gates"],
      ["4. Prognoz", "Keyingi kunlar", "Oxirgi holatdan kelajak qiymatlari chiqariladi. Keyin haqiqiy sotuv bilan taqqoslab xato hisoblanadi.", "forecast"]
    ],
    takeaway: "Pastdagi haqiqiy tajribada 28 kunlik tarix va uch modelning 7 kunlik prognozini solishtiring."
  },
  5: {
    title: "Matn qanday qilib songa va javobga aylanadi?",
    steps: [
      ["1. Matn", "Mijoz fikri", "Mijoz “Sifati yaxshi emas” deb yozdi. Bu gapning ma’nosini aniqlamoqchimiz.", "text"],
      ["2. Token", "Bo‘laklar", "Matn kichik harfga o‘tkaziladi va so‘zlarga ajraladi. Har token lug‘atdagi raqam bilan bog‘lanadi.", "tokens"],
      ["3. Vektor", "Sonlar", "Har token o‘rganilgan sonlar qatoriga aylanadi. Misoldagi qisqa vektorlar shaklni tushuntirish uchun.", "vectors"],
      ["4. Javob", "Fikr sinfi", "Model vektorlardan salbiy, betaraf va ijobiy sinflar uchun ball hisoblaydi. “Emas” ma’noni o‘zgartiradi.", "sentiment"]
    ],
    takeaway: "Amaliy bo‘limga o‘z izohingizni yozing va modelning haqiqiy javobini ko‘ring."
  },
  6: {
    title: "Transformer qaysi so‘zga e’tibor beradi?",
    steps: [
      ["1. Jumla", "Kontekst", "Modelga “krossovka narxi _ turadi” beriladi. Maqsad bo‘sh joydagi so‘zni topish.", "sentence"],
      ["2. So‘rov", "Q", "Bo‘sh joy boshqa tokenlardan qanday ma’lumot kerakligini ifodalovchi so‘rov hosil qiladi.", "query"],
      ["3. Moslik", "Q va K", "So‘rov har bir tokenning kaliti bilan solishtiriladi. Softmax bu mosliklardan ulushlar hosil qiladi.", "attention"],
      ["4. Natija", "V va javob", "Tokenlarning qiymatlari shu ulushlar bo‘yicha yig‘iladi. Model olingan kontekstdan so‘zlarni baholaydi.", "answer"]
    ],
    takeaway: "Sxemadagi ulushlar tushuntirish uchun. Haqiqiy diqqat xaritasi va model tanlovi amaliy tajribada hisoblanadi."
  },
  7: {
    title: "GAN yangi etik rasmini qanday yaratadi?",
    steps: [
      ["1. Kirish", "Tasodifiy sonlar", "Tasodifiy sonlar va tanlangan toifa generatorga beriladi. Ular yaratiladigan namunaga ta’sir qiladi.", "noise"],
      ["2. Generator", "Yangi rasm", "Generator sonlarni piksellarga aylantiradi. Natijada etikning yangi 28 × 28 tasviri hosil bo‘ladi.", "generator"],
      ["3. Tekshiruv", "Diskriminator", "Diskriminator haqiqiy va yaratilgan tasvirlarni farqlashni o‘rganadi. Ularning ikkalasini ko‘rib ball beradi.", "discriminator"],
      ["4. O‘rganish", "Ikki yangilash", "Avval diskriminator farqlashga, so‘ng generator diskriminator bahosini yaxshilashga o‘rganadi.", "ganloop"]
    ],
    takeaway: "Pastdagi tajribada haqiqiy o‘qitilgan generator vektorlarini almashtirib, o‘zi yaratgan etikni ko‘ring."
  }
};
function visualMarkup(kind) {
  const tiles = (arr) => '<div class="vx-grid">'+arr.map(n=>'<i class="'+(n?'on':'')+'"></i>').join('')+'</div>';
  const boot = [0,1,1,0,0,0,1,1,0,0,0,1,1,1,0,0,1,1,1,1,0,1,1,1,1];
  const feature = [0,1,0,0,0,0,1,0,0,0,0,1,1,0,0,1,0,0,1,0,1,1,1,1,0];
  const block = (label, content, sub) => '<div class="vx-block"><span>'+label+'</span><div class="vx-body">'+content+'</div><small>'+sub+'</small></div>';
  const arrow = '<span class="vx-arrow" aria-hidden="true">→</span>';
  const seq=(...x)=>'<div class="vx-flow">'+x.join(arrow)+'</div>';
  const chips=(xs)=>'<div class="vx-chips">'+xs.map(x=>'<b>'+x+'</b>').join('')+'</div>';
  const bars=(xs)=>'<div class="vx-bars">'+xs.map(([label,w])=>'<div><span>'+label+'</span><i><em style="width:'+w+'%"></em></i><b>'+w+'%</b></div>').join('')+'</div>';
  switch(kind) {
    case 'n-input': return seq(block('Kirishlar',chips(['x₁ = 1','x₂ = 0.5']),'Ikki belgili misol'),block('Neyron','<strong>Σ</strong>','Kirishlar soni o‘zgarishi mumkin'));
    case 'n-weight': return seq(block('Kirish × vazn',chips(['1 × 0.8','0.5 × −0.4']),'Har bir signal alohida'),block('Hissalar',chips(['0.8','−0.2']),'Vaznli qiymatlar'));
    case 'n-sum': return seq(block('Yig‘indi','<strong>0.8 − 0.2 − 0.6 = 0</strong>','b = −0.6'),block('Sigmoid','<strong>0.5</strong>','σ(0) = 0.5'));
    case 'n-train': return seq(block('Taxmin','<strong>0.5</strong>','Model chiqishi'),block('Xato','<strong>y − ŷ</strong>','Haqiqiy javob bilan solishtirish'),block('Yangilash','<strong>w ← w − η∇L</strong>','Gradient vaznni o‘zgartiradi'));
    case 'data-collect': return seq(block('Rasm',tiles(boot),'Piksel qiymatlari'),block('Yorliq','<strong>Etik</strong>','Rasmning to‘g‘ri sinfi'));
    case 'data-split': return '<div class="vx-types">'+[['O‘qitish','48 000 rasm'],['Validatsiya','12 000 rasm'],['Test','10 000 rasm']].map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>';
    case 'data-scale': return seq(block('Piksel','<strong>128</strong>','0–255 oralig‘i'),block('Bo‘lish','<strong>128 ÷ 255</strong>','Normallashtirish'),block('Natija','<strong>0.502</strong>','0–1 oralig‘i'));
    case 'data-ready': return seq(block('Rasm','<strong>28 × 28</strong>','784 piksel'),block('Tensor','<strong>1 × 28 × 28</strong>','Bitta kulrang kanal'),block('Model','<strong>CNN</strong>','Rasmdan belgilar oladi'));
    case 'xor-input': return block('Kirish va kerakli chiqish',chips(['0,0 → 0','0,1 → 1','1,0 → 1','1,1 → 0']),'To‘rtta holat');
    case 'xor-line': return block('Bitta chegara',chips(['0,0 → 0','0,1 → 1','1,0 → 1','1,1 → 1 ✕']),'x + y ≥ 1 qoidasi oxirgi holatda adashadi');
    case 'xor-hidden': return seq(block('Kirish','<strong>x, y</strong>','Ikki tugma'),block('Yashirin qatlam',chips(['ReLU(x−y)','ReLU(y−x)']),'Ikkita nochiziqli belgi'));
    case 'xor-output': return seq(block('Yashirin natijalar',chips(['max(0,x−y)','max(0,y−x)']),'Masalan, x=1, y=0'),block('Chiqish','<strong>1 + 0 = 1</strong>','Chiroq yondi'));

    case 'pixels': return seq(block('Kirish',tiles(boot),'5 × 5 pikselli kichik misol'),block('Bir katak','<strong>1</strong>','Yorug‘lik qiymati'));
    case 'filter': return seq(block('Rasm bo‘lagi',tiles([0,1,1,0,1,1,0,1,1]),'3 × 3 piksel'),block('Filtr','<code>−1  0  1<br>−1  0  1<br>−1  0  1</code>','Vertikal chetni izlash'),block('Yig‘indi','<strong>3</strong>','−1×0 + 1×1 har qatorda'));
    case 'feature': return seq(block('Kirish',tiles(boot),'Yorug‘ piksellar'),block('Filtr natijasi',tiles(feature),'Naqshni ko‘rsatuvchi sxema'));
    case 'class': return seq(block('Belgilar',tiles(feature),'Chet va shakllar'),block('10 ta ball',bars([['Etik',76],['Krossovka',17],['Boshqa',7]]),'Misol qiymatlari'));
    case 'days': return seq(...[12,18,14].map((n,i)=>block((i+1)+'-kun','<strong>'+n+'</strong>','sotilgan dona')));
    case 'memory': return seq(...[12,18,14].map((n,i)=>block((i+1)+'-kun','<strong>'+n+' + h'+i+'</strong>','yangi holat → h'+(i+1))));
    case 'gates': return '<div class="vx-types">'+[['RNN','Holat → yangi holat'],['LSTM','Xotira + 3 darvoza'],['GRU','Holat + 2 darvoza']].map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>';
    case 'forecast': return seq(block('Tarix',chips(['12','18','14']),'oldingi kunlar'),block('Model','<strong>hₜ</strong>','oxirgi holat'),block('Prognoz',chips(['15','16','17']),'namunaviy qiymatlar'));
    case 'text': return block('Mijoz yozadi','<strong>“Sifati yaxshi emas”</strong>','Matn kirishi');
    case 'tokens': return seq(block('Matn','<strong>Sifati yaxshi emas</strong>','Tozalash'),block('Tokenlar',chips(['sifati','yaxshi','emas']),'So‘zlarga ajratish'));
    case 'vectors': return '<div class="vx-types">'+[['sifati','[0.2, −0.1, …]'],['yaxshi','[0.7, 0.3, …]'],['emas','[−0.4, 0.6, …]']].map(x=>'<div><b>'+x[0]+'</b><code>'+x[1]+'</code></div>').join('')+'</div>';
    case 'sentiment': return seq(block('Tokenlar',chips(['sifati','yaxshi','emas']),'O‘rganilgan vektorlar'),block('Natija',bars([['Salbiy',72],['Betaraf',18],['Ijobiy',10]]),'Tasviriy ballar'));
    case 'sentence': return block('Kirish',chips(['krossovka','narxi','?','turadi']),'Bo‘sh tokenni topish');
    case 'query': return seq(block('Bo‘sh joy','<strong>?</strong>','Tanlangan token'),block('So‘rov','<strong>Q</strong>','Qanday ma’lumot kerak?'),block('Boshqa so‘zlar',chips(['krossovka','narxi','turadi']),'Har birida kalit K bor'));
    case 'attention': return seq(block('So‘rov','<strong>Q × K</strong>','Har token bilan moslik'),block('Ulushlar',bars([['krossovka',20],['narxi',55],['turadi',25]]),'Tasviriy ulushlar · jami 100%'));
    case 'answer': return seq(block('Ulushlar',chips(['20%','55%','25%']),'Token qiymatlariga qo‘llanadi'),block('Kontekst','<strong>Σ αᵢVᵢ</strong>','Vaznli yig‘indi'),block('Javob','<strong>?</strong>','Model nomzodlarni baholaydi'));
    case 'noise': return seq(block('Sonlar',chips(['0.2','−0.7','0.5','…']),'Tasodifiy vektor'),block('Toifa','<strong>Etik</strong>','Tanlangan sinf'));
    case 'generator': return seq(block('Sonlar + toifa',chips(['z','etik']),'Generator kirishi'),block('G','<strong>Generator</strong>','O‘rgangan hisob'),block('Tasvir',tiles(boot),'Kichraytirilgan rasm sxemasi'));
    case 'discriminator': return seq(block('Haqiqiy rasm',tiles(boot),'Ma’lumotlar to‘plamidan'),block('D','<strong>Diskriminator</strong>','Ikkala turdagi tasvirni baholaydi'),block('Yaratilgan',tiles(feature),'Generator chiqishi'));
    case 'ganloop': return seq(block('1','<strong>D</strong>','Haqiqiy va sun’iyni farqlaydi'),block('2','<strong>G</strong>','D bahosiga qarab yangilanadi'),block('3','<strong>Takrorlash ↻</strong>','Ko‘plab misollar bilan'));
  }
}
const sceneLabels = [
 ['Kirishlar', 'Vaznlar', 'Yig‘indi va siljish', 'Aktivatsiya'],
 ['Rasmlar', 'Tozalash', 'Uch to‘plam', 'Masshtab'],
 ['Kirish qatlami', 'Yashirin qatlam', 'Chiqish qatlami', 'Natijani tekshirish'],
 ['Piksellar', 'Filtr oynasi', 'Belgilar xaritasi', 'Pooling'],
 ['Sotuv tarixi', 'Ketma-ket hisob', 'Yashirin holat', 'Prognoz'],
 ['Matn tokenlari', 'So‘z vektorlari', 'Tasniflagich', 'Sinf ballari'],
 ['Tokenlar', 'So‘rov', 'Diqqat ulushlari', 'Vaznli yig‘indi'],
 ['Tasodifiy vektor', 'Generator', 'Ikki turdagi rasm', 'Diskriminator']
];
const sceneNotes = [
 'Har bir kirishning vazni bor. Pastki signal siljishni, yashil qism aktivatsiyani ifodalaydi. Kirishlar soni masalaga bog‘liq.',
 'Chapda rasmlar, o‘rtada tayyorlash, o‘ngda uch to‘plam ko‘rsatilgan. Har bir to‘plamda bir nechta kiyim sinfi bo‘lishi kerak.',
 'Chapdan o‘ngga kirish, yashirin va chiqish qatlamlari ko‘rsatilgan. Tugunlar soni tasviriy tanlangan.',
 'Kichik oyna rasm bo‘ylab siljiydi. Keyingi xaritalar belgi va kichraytirish g‘oyasini ko‘rsatadi.',
 'Har bir katak vaqt qadamini, yashil chiziq uzatiladigan holatni, oxirgi ustunlar prognozni bildiradi.',
 'Matn tokenlari vektorlarga, so‘ng sinflar bo‘yicha ballarga aylanadi.',
 'Yuqoridagi token so‘rovni, ulanish qalinligi esa moslikning tasviriy kuchini ko‘rsatadi.',
 'Generator yaratgan va ma’lumotdagi haqiqiy rasm diskriminatorga beriladi. O‘qlar o‘qitish jarayonini tasvirlaydi.'
];
function renderVisualLesson(i) {
  const info=visualLessons[i];
  if (!info) return;
  const host=document.getElementById('visual-explainer');
  let step=0;
  host.innerHTML='<div class="vx-head"><div><span>Ko‘rgazmali tushuntirish</span><h3>'+info.title+'</h3></div><span class="vx-counter"></span></div><figure class="vx-scene"><img src="/static/lesson-scenes/a'+(i+1)+'.webp" alt="'+esc(info.title)+' mavzusidagi 3D ko‘rgazmali tasvir" loading="lazy" decoding="async"><figcaption><div class="vx-scene-labels">'+sceneLabels[i].map((name,j)=>'<span data-scene-step="'+j+'">'+esc(name)+'</span>').join('')+'</div><p>'+sceneNotes[i]+'</p><small>3D tasvir soddalashtirilgan. Aniq hisob quyidagi sxemada.</small></figcaption></figure><div class="vx-tabs" aria-label="Bosqichlar"></div><div class="vx-canvas"></div><div class="vx-detail" aria-live="polite"></div><div class="vx-actions"><button class="vx-prev">Oldingi</button><button class="vx-next primary">Keyingi bosqich →</button></div><p class="vx-note">'+info.takeaway+'</p>';
  function paint() {
    const [name,tag,description,kind]=info.steps[step];
    host.querySelector('.vx-counter').textContent=(step+1)+' / '+info.steps.length;
    host.querySelectorAll('[data-scene-step]').forEach((el,j)=>el.classList.toggle('active',j===step));
    host.querySelector('.vx-tabs').innerHTML=info.steps.map((item,j)=>'<button type="button" data-step="'+j+'" aria-pressed="'+(j===step)+'">'+item[0]+'</button>').join('');
    host.querySelector('.vx-canvas').innerHTML=visualMarkup(kind);
    host.querySelector('.vx-detail').innerHTML='<b>'+tag+'</b><p>'+description+'</p>';
    host.querySelector('.vx-prev').disabled=step===0;
    host.querySelector('.vx-next').textContent=step===3?'Boshidan ko‘rish ↻':'Keyingi bosqich →';
    host.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.step;paint()});
  }
  host.querySelector('.vx-prev').onclick=()=>{step=Math.max(0,step-1);paint()};
  host.querySelector('.vx-next').onclick=()=>{step=(step+1)%4;paint()};
  paint();
  const live = document.createElement('div');
  live.className = 'vx-live';
  live.innerHTML = '<h4>'+(i < 3 ? 'Hisobni sinang' : 'O‘qitilgan modelni sinang')+'</h4><p>'+(i < 3 ? 'Namunani tanlang. Natija ko‘rsatilgan qoidalar bilan hisoblanadi.' : i === 6 ? 'MLM javobi modeldan olinadi. Dekoder ko‘rinishi tushuntirish uchun berilgan.' : 'Namunani tanlang. Natija laboratoriyadagi modeldan olinadi.')+'</p><div class="vx-live-choices"></div><div class="vx-live-status" role="status"></div><div class="vx-live-results"></div>';
  host.appendChild(live);
  const options = comparisons[i].options;
  live.querySelector('.vx-live-choices').innerHTML = options.map((label,j) => '<button type="button" data-live="'+j+'" aria-pressed="'+(j===0)+'">'+esc(label)+'</button>').join('');
  let request = 0;
  const stamp = serial;
  async function run(j) {
    const ticket=++request;
    live.querySelectorAll('[data-live]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.live===j)));
    live.querySelector('.vx-live-status').textContent='Hisoblanmoqda…';
    live.querySelector('.vx-live-results').innerHTML='';
    try {
      const result=await comparisonData(i+1,j);
      if(ticket!==request || stamp!==serial || !host.isConnected) return;
      live.querySelector('.vx-live-status').textContent='';
      live.querySelector('.vx-live-results').innerHTML=
        '<div class="vx-live-input">'+(result.preview || '')+'<span>'+esc(result.input)+'</span></div>'+
        '<div class="vx-live-grid">'+result.outputs.map((o,k)=>
          '<div><b>'+esc(comparisons[i].methods[k][0])+'</b>'+
          (o.visual ? '<div class="compare-vis">'+o.visual+'</div>' : '')+
          '<strong>'+esc(o.title)+'</strong><small>'+esc(o.note)+'</small>'+(o.bar === null ? '' : '<div class="vx-live-bar"><i style="width:'+Math.max(0,Math.min(100,o.bar*100))+'%"></i></div>')+'</div>').join('')+'</div>';
    } catch(e) {
      if(ticket===request && stamp===serial && host.isConnected) live.querySelector('.vx-live-status').textContent='Natija yuklanmadi. Namunani qayta tanlang.';
    }
  }
  live.querySelectorAll('[data-live]').forEach(b=>b.onclick=()=>run(+b.dataset.live));
  run(0);
}
