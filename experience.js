// Обучение, результаты, достижения и поздравительные открытки.
let tutorialSeen=false,training=null,storyResults={},lastResultContent='';
try{tutorialSeen=localStorage.getItem('penny-puzzle-tutorial')==='done';const data=JSON.parse(localStorage.getItem('penny-puzzle-results'));if(data&&typeof data==='object'&&!Array.isArray(data))storyResults=data;}catch(e){}
const storyWishes=[
 'Пусть в новом году будет больше тёплых встреч и поводов улыбаться!',
 'Пусть забота возвращается к вам теплом, а каждый день приносит добрые сюрпризы!',
 'Пусть рядом всегда будут люди, с которыми спокойно, радостно и тепло!',
 'Пусть добрые слова находят адресатов, а самые тёплые пожелания сбываются!',
 'Пусть новый год подарит счастливые открытия и прекрасные совместные приключения!',
 'Пусть даже самый обычный день становится маленьким праздником!',
 'Пусть в доме будет уютно, а для близких всегда находится время!',
 'Пусть вдохновение помогает создавать маленькие чудеса своими руками!',
 'Пусть в новом году обязательно найдётся место для чуда!',
 'Пусть новый год будет щедрым на радость, добрые встречи и счастливые моменты!'
];
const finalWish='Пусть в новом году в вашем доме будет тепло, в сердце — радость, а рядом — любимые люди. Здоровья, добра и счастливых моментов!';
const finalWishPool=[finalWish,...storyWishes];
let unlockedAchievementIds=[],holidayRound={round:1,card:null,previous:null},displayedFinalCard=null;
function validFinalCard(card){return card&&Number.isInteger(card.story)&&card.story>=0&&card.story<10&&Number.isInteger(card.wish)&&card.wish>=0&&card.wish<finalWishPool.length;}
try{const badges=JSON.parse(localStorage.getItem('penny-puzzle-achievements'));if(Array.isArray(badges))unlockedAchievementIds=badges.filter(x=>['first','collection','expert','independent'].includes(x));const round=JSON.parse(localStorage.getItem('penny-puzzle-holiday-round'));if(round&&Number.isSafeInteger(round.round)&&round.round>=1)holidayRound={round:round.round,card:validFinalCard(round.card)?round.card:null,previous:validFinalCard(round.previous)?round.previous:null};}catch(e){}
function randomDifferent(size,previous){if(Number.isInteger(previous)&&previous>=0&&previous<size){const picked=Math.floor(Math.random()*(size-1));return picked>=previous?picked+1:picked;}return Math.floor(Math.random()*size);}
function drawFinalCard(previous){return {story:randomDifferent(10,previous&&previous.story),wish:randomDifferent(finalWishPool.length,previous&&previous.wish),round:holidayRound.round};}
function saveHolidayRound(){try{localStorage.setItem('penny-puzzle-holiday-round',JSON.stringify(holidayRound))}catch(e){}}
function ensureFinalCard(){if(!validFinalCard(holidayRound.card)){holidayRound.card=drawFinalCard(holidayRound.previous);saveHolidayRound();}return holidayRound.card;}
let achievementRenderId=0;
function achievementArt(symbol){const cell={gift:0,puzzle:1,tree:2,star:3}[symbol]??3,x=cell%2*500,y=Math.floor(cell/2)*500,id='gold-achievement-'+(++achievementRenderId);return `<svg class="achievement-art" viewBox="${x} ${y} 500 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${y}" width="500" height="500"/></clipPath></defs><g clip-path="url(#${id})"><image href="assets/achievement-gold.png" width="1000" height="1000"/></g></svg>`;}
const achievementDefs=[
 {id:'first',title:'Первый подарок',description:'Собрать первый пазл',symbol:'gift'},
 {id:'collection',title:'Вся коллекция',description:'Собрать все десять картинок на любой сложности',symbol:'tree'},
 {id:'expert',title:'Новогодний эксперт',description:'Собрать пазл из 80 деталей',symbol:'puzzle'},
 {id:'independent',title:'Самостоятельный мастер',description:'Собрать все 10 разных картинок без помощи Пенни на любой сложности',symbol:'star'}
];
function verifiedResults(){return Object.entries(storyResults).filter(([key,r])=>/^[0-9]:[0-3]$/.test(key)&&r&&Number.isInteger(r.plays)&&r.plays>0&&Number.isFinite(r.bestTime)&&r.bestTime>=0&&Number.isInteger(r.leastHints)&&r.leastHints>=0&&r.leastHints<=3);}
function independentStoryCount(){return new Set(verifiedResults().filter(([,r])=>r.leastHints===0).map(([key])=>key.split(':')[0])).size;}
function earnedAchievements(){return {
 first:unlockedAchievementIds.includes('first')||earnedCount()>0,
 collection:unlockedAchievementIds.includes('collection')||earnedCount()===stories.length,
 expert:verifiedResults().some(([key,r])=>key.endsWith(':3')&&(r.pieces===undefined||r.pieces===80)),
 independent:independentStoryCount()===10
};}
function rememberAchievements(){const earned=earnedAchievements();unlockedAchievementIds=achievementDefs.filter(b=>earned[b.id]).map(b=>b.id);try{localStorage.setItem('penny-puzzle-achievements',JSON.stringify(unlockedAchievementIds))}catch(e){}}
function achievementCards(onlyIds){const earned=earnedAchievements();return `<section class="achievements" aria-label="Достижения"><div class="achievement-heading"><div class="eyebrow">Маленькие победы</div><h2>Ваши достижения</h2></div><div class="badge-grid">${achievementDefs.filter(b=>!onlyIds||onlyIds.includes(b.id)).map(b=>`<article class="badge-card ${earned[b.id]?'unlocked':'locked'}" aria-label="${b.title}: ${earned[b.id]?'получен':'пока не получен'}"><span class="badge-medal">${achievementArt(b.symbol)}</span><div><h3>${b.title}</h3><p>${b.description}</p><small>${earned[b.id]?'✓ Получено':b.id==='independent'?independentStoryCount()+' из 10 картинок без помощи':'Ещё впереди'}</small></div></article>`).join('')}</div></section>`;}
function markTutorialSeen(){tutorialSeen=true;try{localStorage.setItem('penny-puzzle-tutorial','done')}catch(e){}}
function showTutorial(){
 if(!game||game.placed.length===counts[game.level])return;
 training={stage:'intro',piece:null};paused=true;
 showModal(`<div class="tutorial-intro"><span class="mascot penny" aria-hidden="true"></span><div class="eyebrow">Пенни рядом</div><h2>Соберём первую деталь вместе?</h2><p>Начнём с уголков! Я подсвечу одну деталь и её место. Перетащи её на поле или нажми на неё, а затем — на подсвеченное место.</p><p class="quiet">Деталь сама закрепится, когда найдёт своё место. Ошибаться можно — штрафов нет.</p><button class="primary full" onclick="beginTutorial()">Попробовать</button><button class="text-button" onclick="skipTutorial()">Пропустить обучение</button></div>`);
}
function beginTutorial(){
 if(!game)return;
 const remaining=game.order.filter(i=>!game.placed.includes(i));
 const corner=remaining.find(i=>(i%game.cols===0||i%game.cols===game.cols-1)&&(i<game.cols||i>=game.cols*(game.rows-1)));
 const piece=corner===undefined?remaining[0]:corner;
 if(piece===undefined){skipTutorial();return}
 training={stage:'place',piece};selected=piece;edgesOnly=false;paused=false;
 game.order=[piece,...game.order.filter(i=>i!==piece)];persist();
 $('#modal').close();renderGame();
 const target=document.querySelector('[data-cell="'+piece+'"]');if(target&&target.scrollIntoView)target.scrollIntoView({block:'center',behavior:'smooth'});
}
function skipTutorial(){markTutorialSeen();training=null;paused=false;$('#modal').close();if(screen==='game')renderGame();}
function tutorialPanel(){if(!training||training.stage==='intro')return '';return `<aside class="tutorial-coach" role="status"><span class="mascot penny" aria-hidden="true"></span><div><strong>${training.stage==='success'?'Отлично, получилось!':'Найдём место для первой детали'}</strong><p>${training.stage==='success'?'Если понадобится помощь, нажми «Помощь Пенни». А готовую картинку можно посмотреть через «Образец».':'Деталь уже выбрана и подсвечена золотым. Нажми на такое же золотое место на поле или перетащи туда деталь.'}</p></div><button class="secondary" onclick="skipTutorial()">${training.stage==='success'?'Играть дальше':'Пропустить'}</button></aside>`;}
function onTrainingPlacement(i){if(training&&training.stage==='place'&&training.piece===i){training={stage:'success',piece:null};markTutorialSeen();}}
function replayTutorial(){
 $('#modal').close();paused=false;
 if(screen==='game'&&game&&game.placed.length<counts[game.level])showTutorial();
 else if(saved)start(true,true);
 else{storyId=0;level=0;start(false,true);}
}
function endScreenParticles(){return `<div class="celebration-particles" aria-hidden="true">${Array.from({length:16},(_,i)=>`<span style="--x:${(i*37+9)%100}%;--delay:${i%5*.13}s;--turn:${i%2?70:-65}deg">${i%3?'✧':'❄'}</span>`).join('')}</div>`;}
function completeStory(){
 if(!game||game.placed.length!==counts[game.level]||game.recorded)return;
 game.recorded=true;playEffect('complete');paused=true;training=null;markTutorialSeen();
 const before=earnedAchievements(),wasNewStory=!earnedStory(game.story),key=game.story+':'+game.level;
 if(!completed.includes(key))completed.push(key);
 const old=storyResults[key]||{},used=3-game.hints,newRecord=Number.isFinite(old.bestTime)&&game.elapsed<old.bestTime;
 storyResults[key]={pieces:counts[game.level],bestTime:Number.isFinite(old.bestTime)?Math.min(old.bestTime,game.elapsed):game.elapsed,leastHints:Number.isFinite(old.leastHints)?Math.min(old.leastHints,used):used,plays:(Number(old.plays)||0)+1,lastTime:game.elapsed,lastHints:used};
 try{localStorage.setItem('penny-puzzle-completed',JSON.stringify(completed));localStorage.setItem('penny-puzzle-results',JSON.stringify(storyResults));localStorage.removeItem('penny-puzzle-save')}catch(e){}
 saved=null;updateCount();
 const after=earnedAchievements(),newBadges=achievementDefs.filter(b=>after[b.id]&&!before[b.id]).map(b=>b.id),all=earnedCount()===stories.length;
 rememberAchievements();if(all)ensureFinalCard();
 const next=stories.findIndex((_,i)=>!earnedStory(i));
 showModal(`<div class="success result-screen">${endScreenParticles()}<div class="eyebrow">${all?'Вся коллекция собрана':'История собрана'}</div><h2>${all?'Вы собрали целый праздник!':'Вот оно — новогоднее настроение!'}</h2><div class="result-picture magical-reveal"><img src="${storyImage(game.story)}" alt="Собранная история «${stories[game.story][0]}»"></div><h3>${stories[game.story][0]}</h3><div class="result-stats"><span>${counts[game.level]} деталей</span><span>${icon('clock')} ${time(game.elapsed)}</span><span>Подсказок Пенни: ${used}</span></div>${newRecord?'<p class="new-record">★ Новый личный рекорд!</p>':''}<p class="result-wish">${storyWishes[game.story]}</p>${all?'<p class="collection-complete-note">Все десять игрушек на вашей ёлке. Гиппократ и Пенни приготовили для вас финальное поздравление!</p>':''}${wasNewStory?`<div class="earned-reward"><div class="mini-reward">${rewardArt(game.story)}</div><div><strong>Новая игрушка — ${rewardNames[game.story]}</strong><p>Она уже ждёт вас на личной ёлке.</p></div></div>`:''}${newBadges.length?achievementCards(newBadges):''}<div class="result-actions">${all?'<button class="primary" onclick="leaveResult(\'final\')">Открыть финальное поздравление</button>':`<button class="primary" onclick="nextStory(${next===-1?(game.story+1)%10:next})">Выбрать следующую картинку</button>`}${game.level<3?'<button class="secondary" onclick="harderStory()">Собрать сложнее</button>':''}<button class="secondary" onclick="leaveResult('collection')">На мою ёлку</button></div><p id="postcardStatus" class="quiet" role="status"></p></div>`);
 lastResultContent=$('#modalContent').innerHTML;
}
function showLastResult(){if(lastResultContent)showModal(lastResultContent);}
function leaveResult(target){$('#modal').close();paused=false;game=null;go(target);}
function nextStory(id){$('#modal').close();paused=false;game=null;storyId=id;go('choose');}
function harderStory(){const id=game.story,nextLevel=game.level+1;$('#modal').close();game=null;paused=false;storyId=id;level=nextLevel;go('choose');}
function finalScreen(previewMode=false){
 if(earnedCount()<stories.length){go('collection');return}
 const card=previewMode?drawFinalCard(displayedFinalCard||holidayRound.previous):ensureFinalCard();displayedFinalCard=card;
 const points=[[47,29],[59,37],[35,43],[52,49],[66,55],[39,60],[55,66],[27,72],[68,76],[45,82]];
 app.innerHTML=`${endScreenParticles()}<section class="final-hero"><div class="final-copy"><div class="eyebrow">Ваша новогодняя коллекция</div><h1>Праздник собран.<br>Чудеса продолжаются!</h1><p class="lead">Все десять историй сложились, а ваша ёлка сияет всеми игрушками. Спасибо, что провели это время с Гиппократом и Пенни!</p><div class="final-wish" data-card-wish="${card.wish}"><h2>С Новым годом!</h2><p>${finalWishPool[card.wish]}</p><strong>С заботой, «Экономная аптека»</strong></div><div class="hero-actions">${previewMode?'<p class="quiet">Это пример финала. Скачивание открытки откроется после сборки всех 10 картинок.</p>':`<button class="primary" onclick="downloadPostcard(this)">${icon('gift')} Скачать финальную открытку</button>`}<button class="secondary" data-go="collection">Моя ёлка</button><button class="secondary" onclick="confirmNewRound()">Начать новую игру</button></div><p class="quiet">Соберите праздник ещё раз — получите другую картинку и новое пожелание. Значки и рекорды останутся с вами.</p><p id="postcardStatus" class="quiet" role="status"></p></div><div class="final-tree tree illustration-tree"><img src="assets/collection-tree.png" alt="Ваша полностью украшенная новогодняя ёлка">${stories.map((_,i)=>`<span class="tree-reward" style="left:${points[i][0]}%;top:${points[i][1]}%">${rewardArt(i)}</span>`).join('')}</div></section><section class="final-postcard" data-card-story="${card.story}"><img src="${storyImage(card.story)}" alt="Ваша открытка «${stories[card.story][0]}»"><div><div class="eyebrow">Ваша случайная открытка</div><h2>${stories[card.story][0]}</h2><p>Для вас выбраны одна из десяти историй и тёплое пожелание. Сохраните эту открытку или начните новое прохождение, чтобы получить другую.</p></div></section>${achievementCards()}`;
}
function confirmNewRound(){showModal(`<div class="eyebrow">Ещё один праздник</div><h2>Начать новую игру?</h2><p>Ёлка снова станет пустой, а все десять пазлов будут ждать новой сборки. После прохождения вы получите другую открытку и новое пожелание.</p><p>Полученные значки, рекорды, настройки музыки и пройденное обучение сохранятся.</p><button class="primary full" onclick="startNewRound()">Начать новый круг</button><button class="text-button" onclick="document.querySelector('dialog').close()">Остаться на этом финале</button>`);}
function startNewRound(){
 rememberAchievements();
 const previous=validFinalCard(holidayRound.card)?holidayRound.card:displayedFinalCard;
 holidayRound={round:holidayRound.round+1,card:null,previous:validFinalCard(previous)?{...previous}:null};saveHolidayRound();
 completed=[];saved=null;game=null;training=null;selected=null;lastResultContent='';displayedFinalCard=null;paused=false;level=0;
 try{localStorage.setItem('penny-puzzle-completed','[]');localStorage.removeItem('penny-puzzle-save')}catch(e){}
 $('#modal').close();updateCount();go('catalog');
}
function loadCardImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Не удалось открыть иллюстрацию'));img.src=src;});}
function postcardTextLines(ctx,text,maxWidth){const words=text.split(' '),lines=[];let line='';for(const word of words){const proposed=line?line+' '+word:word;if(line&&ctx.measureText(proposed).width>maxWidth){lines.push(line);line=word}else line=proposed}if(line)lines.push(line);return lines;}
async function downloadPostcard(button){
 if(earnedCount()!==stories.length)return;
 const chosenFinalCard=ensureFinalCard(),id=chosenFinalCard.story,cardRound=holidayRound.round;
 const status=$('#postcardStatus'),oldText=button?button.innerHTML:'';
 if(button){button.disabled=true;button.setAttribute('aria-busy','true');button.textContent='Готовим открытку…'}
 if(status)status.textContent='Подготавливаем PNG-открытку…';
 try{
  const [art,logo]=await Promise.all([loadCardImage(storyImage(id)),loadCardImage('assets/logo-holiday.png')]);
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1460;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f6faf7';ctx.fillRect(0,0,1600,1460);
  ctx.drawImage(logo,52,20,440,440*logo.height/logo.width);
  ctx.fillStyle='#193f35';ctx.font='600 29px "Segoe UI", Arial';ctx.textAlign='right';ctx.fillText('СОБЕРИ НОВОГОДНЕЕ НАСТРОЕНИЕ',1548,91);
  ctx.save();ctx.beginPath();if(ctx.roundRect)ctx.roundRect(48,182,1504,1003,28);else ctx.rect(48,182,1504,1003);ctx.clip();ctx.drawImage(art,48,182,1504,1003);ctx.restore();
  ctx.textAlign='center';ctx.fillStyle='#df432c';ctx.font='700 45px "Segoe UI", Arial';ctx.fillText('С Новым годом!',800,1246);
  ctx.fillStyle='#193f35';ctx.font='29px "Segoe UI", Arial';const lines=postcardTextLines(ctx,finalWishPool[chosenFinalCard.wish],1430);lines.forEach((line,i)=>ctx.fillText(line,800,1300+i*41));
  ctx.font='23px "Segoe UI", Arial';ctx.fillStyle='#60766f';ctx.fillText('С заботой, «Экономная аптека»',800,1423);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось сохранить открытку')),'image/png'));
  if(button){button.disabled=false;button.setAttribute('aria-busy','false');button.innerHTML=oldText}
  if(holidayRound.round!==cardRound||earnedCount()!==stories.length)return;
  showPostcardPreview(blob,'С Новым годом — Экономная аптека.png');
 }catch(e){if(status)status.textContent='Не удалось подготовить открытку. Попробуйте ещё раз.';}
 finally{if(button){button.disabled=false;button.setAttribute('aria-busy','false');button.innerHTML=oldText}}
}
