let comfort={showTime:true,effects:true,effectsVolume:.55},boardZoom=1,boardPan=false,lastPlaced=null,effectsContext=null,effectsOutput=null;
try{const data=JSON.parse(localStorage.getItem('penny-puzzle-comfort'));if(data)comfort={showTime:data.showTime!==false,effects:data.effects!==false,effectsVolume:Number.isFinite(data.effectsVolume)?Math.max(0,Math.min(1,data.effectsVolume)):.55}}catch(e){}
function saveComfort(){try{localStorage.setItem('penny-puzzle-comfort',JSON.stringify(comfort))}catch(e){}}
function activePuzzle(){return game&&!game.recorded&&game.placed.length<counts[game.level];}
function useHint(){if(!activePuzzle()||paused||boardPan||!game.hints)return;let i=selected;if(!Number.isInteger(i)||game.placed.includes(i))i=game.order.find(i=>!game.placed.includes(i));if(!Number.isInteger(i))return;game.hints--;selected=i;place(i);}
function gameTick(){if(screen==='game'&&activePuzzle()&&!paused&&!document.hidden&&!$('#modal').open){game.elapsed++;if($('#time'))$('#time').textContent=time(game.elapsed);if(game.elapsed%5===0)persist();}}
function visibilityPause(){if(document.hidden&&screen==='game'&&activePuzzle()){persist();pause();}}
function levelMarks(id){return `<div class="level-marks" aria-label="Пройденные сложности">${counts.map((n,l)=>`<span class="${completed.includes(id+':'+l)?'passed':''}">${completed.includes(id+':'+l)?'✓ ':''}${n}</span>`).join('')}</div>`;}
function progressLabel(id){return saved&&saved.story===id&&saved.placed.length<counts[saved.level]?`В процессе · ${saved.placed.length} из ${counts[saved.level]}`:earnedStory(id)?'✓ Уже собрано':'Можно собирать';}
function recordNote(){const result=storyResults[storyId+':'+level];return result?`<p class="record-note">${icon('star')} Ваш рекорд: ${time(result.bestTime)} · Минимум подсказок: ${result.leastHints}</p>`:'';}
function zoomTools(){return `<div class="zoom-tools" aria-label="Масштаб поля"><button onclick="setBoardZoom(boardZoom-.5)" aria-label="Уменьшить поле">−</button><output id="zoomValue">${Math.round(boardZoom*100)}%</output><button onclick="setBoardZoom(boardZoom+.5)" aria-label="Увеличить поле">+</button><button onclick="setBoardZoom(1)">Сбросить</button><button id="panMode" onclick="toggleBoardPan()" aria-pressed="${boardPan}">${boardPan?'Размещать детали':'Двигать поле'}</button><button onclick="toggleGameFullscreen()" aria-label="Развернуть игровое поле">На весь экран</button></div>`;}
function setBoardZoom(value){boardZoom=Math.max(1,Math.min(3,value));applyBoardZoom();}
function applyBoardZoom(){const board=$('.board'),scroller=$('.board-scroller');if(!board||!scroller)return;board.style.width=boardZoom*100+'%';board.style.maxWidth='none';scroller.classList.toggle('panning',boardPan);if($('#zoomValue'))$('#zoomValue').textContent=Math.round(boardZoom*100)+'%';if($('#panMode')){$('#panMode').textContent=boardPan?'Размещать детали':'Двигать поле';$('#panMode').setAttribute('aria-pressed',String(boardPan));}}
function toggleBoardPan(){boardPan=!boardPan;applyBoardZoom();}
async function toggleGameFullscreen(){const area=document.documentElement;try{if(document.fullscreenElement)await document.exitFullscreen();else if(area.requestFullscreen)await area.requestFullscreen();else showModal('<h2>Полный экран недоступен</h2><p>В этом браузере используйте увеличение поля кнопкой «+».</p>');}catch(e){showModal('<h2>Полный экран недоступен</h2><p>Можно увеличить поле кнопкой «+».</p>');}}
function bindBoardControls(){
 initPieceDragging();applyBoardZoom();const scroller=$('.board-scroller'),board=$('.board');if(!scroller||!board)return;
 let drag=null;
 scroller.onpointerdown=e=>{if(!boardPan)return;drag={x:e.clientX,y:e.clientY,left:scroller.scrollLeft,top:scroller.scrollTop};scroller.setPointerCapture(e.pointerId);e.preventDefault();};
 scroller.onpointermove=e=>{if(!drag)return;scroller.scrollLeft=drag.left+drag.x-e.clientX;scroller.scrollTop=drag.top+drag.y-e.clientY;};
 scroller.onpointerup=scroller.onpointercancel=()=>{drag=null};
 board.ondragover=e=>{e.preventDefault()};board.ondrop=boardDrop;
}
function placementFeedback(i){lastPlaced=i;playEffect('place');}
let trayGame=null;
let floatingPiece=null,dragPlaceholder=null,dragOffset={x:0,y:0},pieceDragReady=false,dragPatternId=0;
function beginPieceDrag(event,button){
 if(!activePuzzle()||paused||boardPan){event.preventDefault();return;}
 selectPiece(+button.dataset.piece);endPieceDrag();
 const original=button.querySelector('svg'),bounds=original.getBoundingClientRect();
 floatingPiece=original.cloneNode(true);
 // A separate SVG paints only the clipped puzzle silhouette, never the button box.
 floatingPiece.setAttribute('class','floating-puzzle-piece');floatingPiece.setAttribute('aria-hidden','true');
 floatingPiece.removeAttribute('tabindex');
 const pattern=floatingPiece.querySelector('pattern'),path=floatingPiece.querySelector('path');
 if(pattern&&path){pattern.id='moving-puzzle-'+(++dragPatternId);path.setAttribute('fill','url(#'+pattern.id+')');}
 floatingPiece.style.width=bounds.width+'px';floatingPiece.style.height=bounds.height+'px';
 dragOffset={x:event.clientX-bounds.left,y:event.clientY-bounds.top};
 document.body.appendChild(floatingPiece);movePieceDrag(event);
 // Suppress the browser's rectangular screenshot of the draggable button.
 dragPlaceholder=document.createElement('canvas');dragPlaceholder.width=1;dragPlaceholder.height=1;
 dragPlaceholder.className='puzzle-drag-placeholder';document.body.appendChild(dragPlaceholder);
 event.dataTransfer.setDragImage(dragPlaceholder,0,0);
 event.dataTransfer.setData('text/plain',String(selected));event.dataTransfer.effectAllowed='move';
}
function movePieceDrag(event){if(floatingPiece&&(event.clientX||event.clientY))floatingPiece.style.transform='translate3d('+(event.clientX-dragOffset.x)+'px,'+(event.clientY-dragOffset.y)+'px,0)';}
function endPieceDrag(){if(floatingPiece)floatingPiece.remove();if(dragPlaceholder)dragPlaceholder.remove();floatingPiece=null;dragPlaceholder=null;}
function initPieceDragging(){
 if(pieceDragReady)return;pieceDragReady=true;
 document.addEventListener('dragover',event=>{if(!floatingPiece)return;event.preventDefault();movePieceDrag(event);event.dataTransfer.dropEffect='move';});
 document.addEventListener('drop',event=>{if(!floatingPiece)return;if(!event.target.closest('.board')&&activePuzzle()&&selected!==null)rejectPlacement();endPieceDrag();});
 document.addEventListener('dragend',endPieceDrag);
 window.addEventListener('blur',endPieceDrag);
}
function captureTrayPosition(){
 if(trayGame!==game)return null;
 const tray=$('.tray'),pieces=$('.pieces');
 return {top:tray?tray.scrollTop:0,left:pieces?pieces.scrollLeft:0};
}
function restoreTrayPosition(position){
 trayGame=game;if(!position)return;
 const tray=$('.tray'),pieces=$('.pieces');
 if(tray)tray.scrollTop=position.top;if(pieces)pieces.scrollLeft=position.left;
}
function selectPiece(id){
 if(boardPan||paused||!activePuzzle()||game.placed.includes(id))return;
 clearPlacementRejection();
 selected=id;
 document.querySelectorAll('[data-piece]').forEach(button=>{const active=+button.dataset.piece===id;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
 const note=$('.tray p');if(note)note.textContent='Теперь нажмите на её место на поле';
}
function clearPlacementRejection(){document.querySelectorAll('.piece-rejected,.wrong-target').forEach(node=>node.classList.remove('piece-rejected','wrong-target'));}
function rejectPlacement(cellId){
 const piece=document.querySelector('[data-piece="'+selected+'"]');
 const cell=Number.isInteger(cellId)?document.querySelector('[data-cell="'+cellId+'"]'):null;
 for(const [node,name] of [[piece,'piece-rejected'],[cell,'wrong-target']]){
  if(!node)continue;node.classList.remove(name);void node.offsetWidth;node.classList.add(name);
  node.onanimationend=e=>{if(e.target===node||e.target===node.querySelector('svg'))node.classList.remove(name)};
 }
 const note=$('.tray p');if(note)note.textContent='Это место не подходит. Попробуйте другое — деталь остаётся выбранной.';
}
function updatePlacedPiece(id){
 // Keep the existing board and tray: only remove the piece that was placed.
 const piece=document.querySelector('[data-piece="'+id+'"]');if(piece)piece.remove();
 const cell=document.querySelector('[data-cell="'+id+'"]');
 if(cell){cell.setAttribute('fill','url(#picture)');cell.setAttribute('stroke','transparent');cell.setAttribute('tabindex','-1');cell.classList.add('just-placed');}
 const n=counts[game.level],done=game.placed.length;
 $('#progressText').textContent=done+' из '+n+' деталей';
 $('.progress i').style.width=100*done/n+'%';
 $('#hint').disabled=!activePuzzle()||!game.hints;
 $('#hint').innerHTML=icon('star')+' Помощь Пенни · '+game.hints;
 const note=$('.tray p');if(note)note.textContent='Выберите деталь для сборки';
 lastPlaced=null;
}
function playPlacementSound(ctx,output=ctx.destination){
 // A soft cardboard tap: filtered noise, no pitched oscillator or rising beep.
 const now=ctx.currentTime,duration=.16,buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),samples=buffer.getChannelData(0);
 let warm=0;for(let i=0;i<samples.length;i++){warm=.72*warm+.28*(Math.random()*2-1);samples[i]=warm;}
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;
 filter.type='lowpass';filter.frequency.setValueAtTime(850,now);filter.Q.setValueAtTime(.55,now);
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.24,now+.005);gain.gain.exponentialRampToValueAtTime(.035,now+.045);gain.gain.exponentialRampToValueAtTime(.0001,now+duration-.01);gain.gain.linearRampToValueAtTime(0,now+duration);
 source.connect(filter);filter.connect(gain);gain.connect(output);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};source.start(now);source.stop(now+duration);
}
function pauseMenu(){persist();paused=true;showModal(`<h2>Немного передохнём?</h2><p>Время на паузе. Прогресс сохранён.</p><div class="pause-settings"><label><input type="checkbox" ${comfort.showTime?'checked':''} onchange="comfort.showTime=this.checked;saveComfort()"> Показывать время сборки</label><label><input type="checkbox" ${comfort.effects?'checked':''} onchange="setEffectsEnabled(this.checked)"> Звуки игры: кнопки, детали и победа</label></div><div class="pause-actions"><button class="primary" onclick="resumePuzzle()">Продолжить</button><button class="secondary" onclick="confirmPuzzleRestart()">Начать этот пазл заново</button><button class="secondary" onclick="document.querySelector('dialog').close();go('catalog')">Выбрать другую картинку</button><button class="secondary" onclick="document.querySelector('dialog').close();go('home')">На главный экран</button></div>`);}
function resumePuzzle(){$('#modal').close();paused=false;renderGame();}
function confirmPuzzleRestart(){showModal(`<h2>Начать пазл заново?</h2><p>Сборка этой картинки начнётся с нуля. Игрушки, значки и рекорды сохранятся.</p><button class="primary full" onclick="restartPuzzle()">Начать заново</button><button class="text-button" onclick="pause()">Отмена</button>`);}
function restartPuzzle(){if(!game)return;storyId=game.story;level=game.level;$('#modal').close();paused=false;start(false);}
let postcardPreview=null;
function showPostcardPreview(blob,name){
 if(postcardPreview)URL.revokeObjectURL(postcardPreview.url);
 const previous=$('#modal').open?$('#modalContent').innerHTML:null;
 postcardPreview={url:URL.createObjectURL(blob),name,previous};
 showModal(`<h2>Ваша новогодняя открытка</h2><img class="postcard-preview" src="${postcardPreview.url}" alt="Готовая открытка с иллюстрацией и пожеланием"><a class="primary postcard-download" href="${postcardPreview.url}" download="${name}">Скачать PNG</a><button class="text-button" onclick="closePostcardPreview()">Вернуться к игре</button>`);
}
function closePostcardPreview(){if(postcardPreview&&postcardPreview.previous)showModal(postcardPreview.previous);else $('#modal').close();}

function boardDrop(e){e.preventDefault();endPieceDrag();const board=$('.board');if(!activePuzzle()||boardPan||!Number.isInteger(selected))return;const point=board.createSVGPoint();point.x=e.clientX;point.y=e.clientY;const p=point.matrixTransform(board.getScreenCTM().inverse()),x=selected%game.cols*game.w,y=Math.floor(selected/game.cols)*game.h,tolerance=Math.min(game.w,game.h)*.14;if(p.x>=x-tolerance&&p.x<=x+game.w+tolerance&&p.y>=y-tolerance&&p.y<=y+game.h+tolerance)place(selected);else{const col=Math.max(0,Math.min(game.cols-1,Math.floor(p.x/game.w))),row=Math.max(0,Math.min(game.rows-1,Math.floor(p.y/game.h)));rejectPlacement(row*game.cols+col);}}

function syncEffectsOutput(){
 const volume=comfort.effects?comfort.effectsVolume:0;
 if(effectsOutput)effectsOutput.gain.value=volume;
 const sound=$('#completionSound');if(sound){sound.volume=volume;sound.muted=volume===0;if(volume===0&&!sound.paused){sound.pause();try{sound.currentTime=0}catch(e){}}}
}
function updateEffectsControls(){
 const silent=!comfort.effects||comfort.effectsVolume===0,button=$('#muteEffects'),slider=$('#effectsVolume');
 if(button){button.innerHTML=icon('effects');button.setAttribute('aria-label',silent?'Включить звуки игры':'Выключить звуки игры');button.setAttribute('title',silent?'Включить звуки игры':'Выключить звуки игры');button.setAttribute('aria-pressed',String(!silent));button.classList.toggle('sounds-muted',silent);}
 if(slider){slider.value=Math.round(comfort.effectsVolume*100);slider.setAttribute('aria-valuetext',Math.round(comfort.effectsVolume*100)+'%');}
 syncEffectsOutput();
}
function setEffectsEnabled(enabled){comfort.effects=enabled;if(enabled&&comfort.effectsVolume===0)comfort.effectsVolume=.55;saveComfort();updateEffectsControls();}
function initEffectsControls(){
 icons.effects='m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z M20 2v4 M18 4h4';
 updateEffectsControls();
 $('#muteEffects').onclick=()=>{setEffectsEnabled(!comfort.effects||comfort.effectsVolume===0);if(comfort.effects)playEffect('button');};
 $('#effectsVolume').oninput=()=>{comfort.effectsVolume=Math.max(0,Math.min(1,Number($('#effectsVolume').value)/100));comfort.effects=comfort.effectsVolume>0;saveComfort();updateEffectsControls();};
 $('#effectsVolume').onchange=()=>playEffect('button');
 // Capture sees dynamic buttons before their handlers replace the screen.
 document.addEventListener('click',e=>{const target=e.target.closest&&e.target.closest('button,a[download]');if(!target||target.disabled||target.id==='muteEffects')return;playEffect('button');},true);
}
function playEffect(kind){
 if(!comfort.effects||comfort.effectsVolume===0)return;
 try{
  if(kind==='complete'){playCompletionSound();return;}
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  effectsContext=effectsContext||new Audio();
  if(!effectsOutput){effectsOutput=effectsContext.createGain();effectsOutput.connect(effectsContext.destination);}
  syncEffectsOutput();
  if(effectsContext.state==='suspended'){const resumed=effectsContext.resume();if(resumed&&resumed.catch)resumed.catch(()=>{});}
  if(kind==='place')playPlacementSound(effectsContext,effectsOutput);
  else playButtonSound(effectsContext,effectsOutput);
 }catch(e){}
}
function playButtonSound(ctx,output){
 const now=ctx.currentTime,duration=.065,buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),samples=buffer.getChannelData(0);
 let warm=0;for(let i=0;i<samples.length;i++){warm=.8*warm+.2*(Math.random()*2-1);samples[i]=warm;}
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=700;filter.Q.value=.5;
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.17,now+.004);gain.gain.exponentialRampToValueAtTime(.0001,now+duration-.005);gain.gain.linearRampToValueAtTime(0,now+duration);
 source.connect(filter);filter.connect(gain);gain.connect(output);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};source.start(now);source.stop(now+duration);
}
function playCompletionSound(){
 const sound=$('#completionSound');if(!sound)return;
 syncEffectsOutput();
 try{sound.currentTime=0;const playing=sound.play();if(playing&&playing.catch)playing.catch(()=>{});}catch(e){}
}
