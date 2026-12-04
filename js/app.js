import {islands} from './content.js';
import {islandStudy} from './study-data.js';
import {IslandWorld} from './world.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 leaf:'M5 17C1 6 12 2 21 3c1 10-6 17-14 15M5 21 16 8M9 14l5 1',
 map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16',
 bag:'M6 7h12l2 14H4Zm3 0V5a3 3 0 0 1 6 0v2m-6 5h6m-5 4h4',
 gift:'M3 9h18v4H3Zm2 4v8h14v-8M12 9v12M12 9S4 9 5 5c1-4 7 1 7 4Zm0 0s8 0 7-4c-1-4-7 1-7 4Z',
 shell:'M4 19c-8-16 24-16 16 0l-5 2H9Zm8-14v14M7 7l3 12m7-12-3 12M4 11l4 8m12-8-4 8',
 sound:'M4 10h4l5-4v14l-5-4H4Zm13-2c4 3 4 7 0 10m-1-7c1 1 1 3 0 4',
 help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm-3-14c0-4 7-4 7 0 0 3-4 3-4 6m0 4v.1',
 flower:'M12 8c-7-11-11 1-4 3-13 2-3 13 1 6-1 12 12 8 8 1 11 2 9-11 1-8 5-10-8-11-6-2Zm0 1a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
 check:'m5 12 4 4L20 5',sun:'M12 4V2m0 20v-2M4 12H2m20 0h-2M5 5 4 4m16 16-1-1M5 19l-1 1M20 4l-1 1M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
 moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',compass:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm5-15-3 7-7 3 3-7Z',
 hand:'M6 12V5a2 2 0 0 1 4 0v6-8a2 2 0 0 1 4 0v8-6a2 2 0 0 1 4 0v8-4a2 2 0 0 1 4 0v7c0 5-4 6-8 6-5 0-7-4-10-7-2-3 1-5 3-2l3 2',
 badge:'m8 15-2 7 6-3 6 3-2-7M12 2l3 2 4 1 1 4-1 4-3 2-4 2-4-2-3-2-1-4 1-4 4-1Zm0 4 1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3L6.7 9l3-.4Z',
 sailboat:'M3 17h18l-3 4H6Zm9-15v13H3Zm2 3v10h7ZM3 23c3-2 4 2 7 0s4 2 7 0 4 2 6 0',
 cup:'M4 8h12v8c0 6-12 6-12 0Zm12 2h3c4 0 4 6 0 6h-3M7 3v2m6-2v2M3 22h15',
 tree:'m12 2-7 9h3l-5 7h7v4h4v-4h7l-5-7h3Z',lighthouse:'m9 9-3 13h12L15 9Zm-1-4h8v4H8Zm-2 0 6-4 6 4M3 12l-2 1m20-1 2 1M9 16h6',
 pencil:'m4 15 12-12 5 5L9 20l-6 1Zm9-9 5 5M4 15l5 5',tent:'M12 3 1 21h22ZM8 21l4-9 4 9M7 4l10 17M17 4 7 21'
};
function icon(name){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.leaf}"/></svg>`;}
function paintIcons(){ $$('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);}); }
function portrait(type){
 let body='#fff5df',ears='',extra='';
 if(type==='alpaca')ears='<ellipse cx="30" cy="19" rx="7" ry="18" fill="#fff5df"/><ellipse cx="65" cy="19" rx="7" ry="18" fill="#fff5df"/><ellipse cx="30" cy="17" rx="3" ry="11" fill="#e7b4ae"/><ellipse cx="65" cy="17" rx="3" ry="11" fill="#e7b4ae"/>';
 if(type==='rabbit')ears='<ellipse cx="31" cy="13" rx="8" ry="25" fill="#fff5df"/><ellipse cx="64" cy="13" rx="8" ry="25" fill="#fff5df"/><ellipse cx="31" cy="14" rx="4" ry="17" fill="#e7b4ae"/><ellipse cx="64" cy="14" rx="4" ry="17" fill="#e7b4ae"/>';
 if(type==='fox'||type==='cat'){body=type==='fox'?'#d99760':'#e3bf8e';ears=`<path d="M17 42 17 7 38 27M61 27 79 7 79 42" fill="${body}"/><path d="m22 17 2 19 9-8m34 0 7-11-1 19" fill="#e7af9f"/>`;extra='<ellipse cx="33" cy="56" rx="17" ry="12" fill="#fff1d7"/><ellipse cx="62" cy="56" rx="17" ry="12" fill="#fff1d7"/>';}
 if(type==='bird'){body='#f1ce76';ears='<path d="M40 25Q31 1 45 8l4 16Q55 2 60 10l-6 15" fill="#ddb364"/>';extra='<path d="m42 56 7 10 8-10Z" fill="#cf8a50"/>';}
 if(type==='turtle'){body='#a2bf84';extra='<g stroke="#8f795b" stroke-width="2" fill="none"><circle cx="33" cy="46" r="12"/><circle cx="64" cy="46" r="12"/><path d="M45 46h7"/></g>';}
 return `<svg viewBox="0 0 96 96" aria-hidden="true">${ears}<ellipse cx="48" cy="94" rx="32" ry="27" fill="#75a492"/><ellipse cx="48" cy="47" rx="34" ry="30" fill="${body}"/>${extra}<g fill="#324d3c"><ellipse cx="33" cy="46" rx="3.2" ry="4"/><ellipse cx="64" cy="46" rx="3.2" ry="4"/></g><g fill="#efb4ac"><ellipse cx="24" cy="57" rx="7" ry="3.5"/><ellipse cx="73" cy="57" rx="7" ry="3.5"/></g>${type!=='bird'?'<path d="m44 56 4 3 4-3" fill="#bc8e79"/><path d="M42 63q6 6 12 0" fill="none" stroke="#8b7659" stroke-width="1.5" stroke-linecap="round"/>':''}<path d="m40 79 8 6 8-6v12H40Z" fill="#ffe5a2"/></svg>`;
}
const STUDY_STORAGE='english-islands-study-v1';
const studyDefault=()=>({version:1,selected:0,tab:'summary',topicByIsland:{},readSummaries:[],readVocabulary:[],savedWords:[],night:false,paused:false,checkpoint:null,decorations:[]});
let state=studyDefault(),storageWorking=true,world=null,toastTimer,audioCtx=null,audioSource=null;
try{
 const stored=JSON.parse(localStorage.getItem(STUDY_STORAGE)||'null');
 if(stored?.version===1)state={...studyDefault(),...stored};
 else{const previous=JSON.parse(localStorage.getItem('english-islands-115-v1')||'null');if(previous){state.selected=previous.selected||0;state.night=!!previous.night;state.decorations=Array.isArray(previous.purchases)?previous.purchases:[];}}
}catch{storageWorking=false;}
state.selected=Math.min(islands.length-1,Math.max(0,Number(state.selected)||0));
if(!['summary','vocabulary'].includes(state.tab))state.tab='summary';
for(const key of ['readSummaries','readVocabulary','savedWords','decorations'])if(!Array.isArray(state[key]))state[key]=[];
if(!state.topicByIsland||typeof state.topicByIsland!=='object'||Array.isArray(state.topicByIsland))state.topicByIsland={};
let selected=state.selected,tab=state.tab;
const allTopics=()=>islands.flatMap(d=>islandStudy[d.id].topics.map(topic=>({...topic,islandId:d.id,islandName:d.name})));
const allVocabulary=()=>allTopics().flatMap(topic=>topic.vocabulary.map((word,index)=>({...word,key:topic.id+'::'+index,topicId:topic.id,topicTitle:topic.title,islandName:topic.islandName})));
const totalTopics=()=>allTopics().length;
function save(){try{localStorage.setItem(STUDY_STORAGE,JSON.stringify(state));}catch{storageWorking=false;}}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600);}
function currentTopic(){const list=islandStudy[islands[selected].id].topics;let topic=list.find(t=>t.id===state.topicByIsland[islands[selected].id])||list[0];state.topicByIsland[islands[selected].id]=topic.id;return topic;}
function hasRead(topicId,type){return state[type==='summary'?'readSummaries':'readVocabulary'].includes(topicId);}
function readCount(d){return islandStudy[d.id].topics.reduce((n,t)=>n+Number(hasRead(t.id,'summary'))+Number(hasRead(t.id,'vocabulary')),0);}
function updateHUD(){
 const d=islands[selected],study=islandStudy[d.id],done=islands.reduce((n,i)=>n+readCount(i),0),total=totalTopics()*2;
 $('#total-progress').textContent=Math.round(done/total*100)+'%';$('#total-bar').style.width=done/total*100+'%';$('#journey-hint').textContent=done+' / '+total+' 份大意與字詞重點已讀';
 $('#total-bar').parentElement.setAttribute('role','progressbar');$('#total-bar').parentElement.setAttribute('aria-label','閱讀進度');$('#total-bar').parentElement.setAttribute('aria-valuenow',Math.round(done/total*100));$('#total-bar').parentElement.setAttribute('aria-valuemin','0');$('#total-bar').parentElement.setAttribute('aria-valuemax','100');
 $('#dock-name').textContent=d.name;$('#dock-range').textContent=d.section+' · '+d.range;$('#dock-description').textContent=study.intro;$('#dock-portrait').innerHTML=portrait(d.animal);$('#dock-topics').textContent=study.topics.length;$('#dock-words').textContent=study.topics.reduce((n,t)=>n+t.vocabulary.length,0);
 $('#journal-portrait').innerHTML=portrait(d.animal);$('.guide-note p').textContent=study.intro;$('.note-sign').textContent=d.guide;$('#world-buddy-name').textContent=d.guide;$('#world-buddy-portrait').innerHTML=portrait(d.animal);
 $$('[data-island-jump]').forEach(b=>{const active=Number(b.dataset.islandJump)===selected;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 $$('.island-label').forEach((b,i)=>{b.classList.toggle('selected',i===selected);b.setAttribute('aria-pressed',String(i===selected));b.title=islands[i].name;});
 if($('#bag-count'))$('#bag-count').textContent=state.savedWords.length;
 const topic=currentTopic();$('#summary-count').textContent=islandStudy[d.id].topics.length;$('#vocabulary-count').textContent=topic.vocabulary.length;
 const islandTotal=study.topics.length*2,islandDone=readCount(d),percent=Math.round(islandDone/islandTotal*100);
 $('#notebook-progress').innerHTML='<div class="study-progress-row"><div><span>本島閱讀進度 · '+islandDone+' / '+islandTotal+'</span><strong>'+percent+'%</strong><div class="progress-track" role="progressbar" aria-label="本島閱讀進度" aria-valuenow="'+percent+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+percent+'%"></span></div></div><button class="pause-small" id="pause-study">Ⅱ 暫停</button></div>';
 $('#pause-study').onclick=pauseJourney;
 if(world){world.select(selected);world.setDecorations(state.decorations);world.setBadges(islands.filter(i=>readCount(i)===islandStudy[i.id].topics.length*2).map(i=>i.id));}
}
function selectIsland(index){selected=index;state.selected=index;if(world)world.focus(index);save();updateHUD();updateFocusButton();}
function showNotebook(index=selected,requestedTab='summary',topicId=null){
 selectIsland(index);tab=requestedTab;state.tab=tab;if(topicId)state.topicByIsland[islands[selected].id]=topicId;
 const d=islands[selected];$('#modal-portrait').innerHTML=portrait(d.animal);$('#notebook-title').textContent=d.name;$('#notebook-kicker').textContent=d.section+' · '+d.range;$('.notebook-header').style.background=d.color+'55';
 renderNotebook();if(!$('#notebook').open)$('#notebook').showModal();checkpointJourney(false);
}
function setTab(next){tab=next;state.tab=next;save();renderNotebook();}
function topicPicker(){const topics=islandStudy[islands[selected].id].topics,active=currentTopic();if(topics.length<2)return '';return '<nav class="study-topics" aria-label="選擇文章主題">'+topics.map(t=>'<button data-topic="'+esc(t.id)+'" class="'+(t.id===active.id?'active':'')+'" aria-pressed="'+(t.id===active.id)+'"><strong>'+esc(t.title)+'</strong><small>'+esc(t.range)+'</small></button>').join('')+'</nav>';}
function renderNotebook(){
 const d=islands[selected],topic=currentTopic();
 $$('.notebook-tabs [data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false');});
 $('#notebook-greeting').textContent=d.guide+'：一起認識「'+topic.title+'」的大意與重要字詞。';
 const intro='<div class="study-topic-intro"><h3>'+esc(topic.title)+'</h3><p>'+esc(topic.range)+'</p></div>';
 let content='';
 if(tab==='summary')content='<div class="study-summary-list">'+topic.summary.map((point,i)=>'<article><span class="study-leaf" aria-hidden="true">'+icon('leaf')+'</span><p><span>'+esc(point.zh)+'</span> <strong lang="en">'+esc(point.en)+'</strong></p></article>').join('')+'</div>';
 else content='<div class="study-vocabulary-grid">'+topic.vocabulary.map((word,i)=>{const key=topic.id+'::'+i,saved=state.savedWords.includes(key);return '<article class="study-word"><div class="study-word-heading"><h3 lang="en">'+esc(word.term)+'</h3><button class="study-save-word '+(saved?'saved':'')+'" data-save-word="'+esc(key)+'" aria-pressed="'+saved+'" aria-label="'+(saved?'取消收藏 ':'收藏 ')+esc(word.term)+'">'+icon(saved?'check':'bag')+'<span>'+(saved?'已收藏':'收藏')+'</span></button></div><p class="study-word-zh">'+esc(word.zh)+'</p><p class="study-usage" lang="en">'+esc(word.usage)+'</p></article>';}).join('')+'</div>';
 const read=hasRead(topic.id,tab),topics=islandStudy[d.id].topics,index=topics.findIndex(t=>t.id===topic.id);
 const actions='<div class="study-actions"><button class="primary" id="mark-read">'+(tab==='summary'?'讀過大意，看看單字片語':read?'這篇字詞已讀過':'單字片語看過了')+'</button>'+(tab==='vocabulary'&&index<topics.length-1?'<button class="secondary" id="next-topic">閱讀下一篇</button>':'')+'<span class="study-read-status">'+(read?'✓ 已記錄本篇閱讀':'依自己的步調閱讀即可')+'</span></div>';
 $('#notebook-body').innerHTML=topicPicker()+intro+content+actions;
 $$('[data-topic]').forEach(b=>b.onclick=()=>{state.topicByIsland[d.id]=b.dataset.topic;save();renderNotebook();});
 $$('[data-save-word]').forEach(b=>b.onclick=()=>{toggleWord(b.dataset.saveWord);const scroll=$('#notebook-body').scrollTop;renderNotebook();$('#notebook-body').scrollTo({top:scroll,behavior:'instant'});});
 $('#mark-read').onclick=()=>{const key=tab==='summary'?'readSummaries':'readVocabulary';if(!state[key].includes(topic.id))state[key].push(topic.id);save();if(tab==='summary')setTab('vocabulary');else{renderNotebook();toast('本篇單字片語已記錄，可以隨時回來讀。');}};
 if($('#next-topic'))$('#next-topic').onclick=()=>{state.topicByIsland[d.id]=topics[index+1].id;setTab('summary');};
 updateHUD();$('#notebook-body').scrollTop=0;
}
function toggleWord(key){state.savedWords=state.savedWords.includes(key)?state.savedWords.filter(id=>id!==key):[...state.savedWords,key];save();updateHUD();}
let bagMode='all';
function openUtility(type){const heading={map:['選一座島，讀讀文章重點','群島地圖'],bag:['重要單字與片語，中英一起看','單字口袋'],help:['和動物夥伴一起探索英文','使用說明']}[type];$('#utility-kicker').textContent=heading[0];$('#utility-title').textContent=heading[1];if(type==='map')renderMap();if(type==='bag')renderBag();if(type==='help')renderHelp();if(!$('#utility').open)$('#utility').showModal();}
function renderMap(){
 $('#utility-body').innerHTML='<div class="map-list">'+islands.map((d,i)=>{const study=islandStudy[d.id];return '<button class="island-list-item" data-travel="'+i+'"><span class="mini-pet">'+portrait(d.animal)+'</span><span><small>'+esc(d.section)+'</small><h3>'+esc(d.name)+'</h3><p>'+study.topics.length+' 篇主題 · '+study.topics.reduce((n,t)=>n+t.vocabulary.length,0)+' 個單字片語</p></span></button>';}).join('')+'</div>';
 $$('[data-travel]').forEach(b=>b.onclick=()=>{$('#utility').close();showNotebook(Number(b.dataset.travel));});
}
function renderBag(){
 $('#utility-body').innerHTML='<div class="subnav"><button class="'+(bagMode==='all'?'active':'')+'" data-bag-mode="all">全部字詞</button><button class="'+(bagMode==='saved'?'active':'')+'" data-bag-mode="saved">已收藏 '+state.savedWords.length+'</button></div><label class="draft-label" for="word-search">找單字、片語或中文意思</label><input type="search" class="bag-search" id="word-search" placeholder="例如：communicate、陪伴、方向"><div id="word-results" class="study-bag"></div>';
 const renderResults=()=>{$('[data-bag-mode="saved"]').textContent='已收藏 '+state.savedWords.length;const query=$('#word-search').value.trim().toLowerCase(),words=allVocabulary().filter(w=>(bagMode==='all'||state.savedWords.includes(w.key))&&[w.term,w.zh,w.usage,w.topicTitle].join(' ').toLowerCase().includes(query));$('#word-results').innerHTML=words.length?words.map(w=>'<article class="study-word"><small>'+esc(w.islandName)+' · '+esc(w.topicTitle)+'</small><div class="study-word-heading"><h3 lang="en">'+esc(w.term)+'</h3><button class="study-save-word" data-pocket-save="'+esc(w.key)+'" aria-label="'+(state.savedWords.includes(w.key)?'取消收藏 ':'收藏 ')+esc(w.term)+'">'+icon(state.savedWords.includes(w.key)?'check':'bag')+'</button></div><p class="study-word-zh">'+esc(w.zh)+'</p><p class="study-usage" lang="en">'+esc(w.usage)+'</p></article>').join(''):'<div class="study-empty"><p>'+(bagMode==='saved'?'還沒有符合的收藏。到島上點選字詞旁的「收藏」就能放進口袋。':'沒有找到這個詞，試試其他英文或中文關鍵字。')+'</p></div>';$$('[data-pocket-save]').forEach(b=>b.onclick=()=>{toggleWord(b.dataset.pocketSave);renderResults();});};
 $$('[data-bag-mode]').forEach(b=>b.onclick=()=>{bagMode=b.dataset.bagMode;renderBag();});$('#word-search').oninput=renderResults;renderResults();
}
function renderHelp(){
 $('#utility-body').innerHTML='<div class="help-steps">'+[['map','選一座大題島嶼','從大題按鈕或群島地圖選島。可以拖曳旋轉、滾輪縮放，切換全景與近景；也能直接點擊島上的動物。'],['leaf','先讀文章大意','大意以中文說明搭配英文關鍵句呈現。有多篇文章的大題可在主題按鈕間切換。'],['bag','認識重要單字片語','每個字詞都附中文意思與短英文搭配。喜歡的字詞可收藏到單字口袋，也能用中英文搜尋。'],['check','慢慢讀，稍後再回來','按下「讀過」會記錄閱讀進度；暫停可保存目前的島、主題和分頁，並停止海島動畫及音效。']].map(([i,title,body])=>'<div class="help-step"><span>'+icon(i)+'</span><div><h3>'+title+'</h3><p>'+body+'</p></div></div>').join('')+'</div><p class="study-source-note">內容依提供的 115 學測英文試卷整理。詞彙題、中譯英與作文沒有共同長篇文章，因此以題目情境或圖片主題概述。閱讀與收藏紀錄保存在這台裝置的瀏覽器；清除網站資料或更換裝置後不會自動同步。</p>';
}
function checkpointJourney(paused=state.paused){
 if(paused&&state.paused&&state.checkpoint&&$('#pause-dialog').open){save();return;}
 state.checkpoint={island:selected,topicId:currentTopic().id,tab,scroll:$('#notebook-body').scrollTop,notebookOpen:$('#notebook').open,camera:world?{focused:world.focused,yaw:world.yaw,pitch:world.pitch,zoom:world.zoom}:null,audioOn:audioCtx?.state==='running'||(paused&&state.paused&&state.checkpoint?.audioOn)||false};state.paused=paused;save();
}
function renderPause(){const cp=state.checkpoint,d=islands[cp?.island??selected],topic=islandStudy[d.id].topics.find(t=>t.id===cp?.topicId)||islandStudy[d.id].topics[0];$('#pause-portrait').innerHTML=portrait(d.animal);$('#pause-title').textContent='先休息一下吧';$('#pause-message').textContent=d.guide+'會在島上等你，閱讀位置已保存。';$('#pause-summary').innerHTML='<strong>'+esc(d.name)+'</strong><p>'+esc(topic.title)+' · '+(cp?.tab==='vocabulary'?'單字片語':'文章大意')+'</p>';if(!$('#pause-dialog').open)$('#pause-dialog').showModal();world?.setPaused(true);}
function pauseJourney(){checkpointJourney(true);if(audioCtx?.state==='running')audioCtx.suspend();$('#sound').setAttribute('aria-pressed','false');renderPause();}
function resumeJourney(){const cp=state.checkpoint;state.paused=false;$('#pause-dialog').close();world?.setPaused(false);if(cp){if(cp.notebookOpen)showNotebook(cp.island,cp.tab,cp.topicId);else selectIsland(cp.island);if(world&&cp.camera){if(cp.camera.focused===null)world.reset();else world.focus(cp.camera.focused);world.yaw=cp.camera.yaw;world.pitch=cp.camera.pitch;world.zoom=cp.camera.zoom;world.updateCamera();updateFocusButton();}if(cp.notebookOpen)requestAnimationFrame(()=>$('#notebook-body').scrollTo({top:cp.scroll||0,behavior:'instant'}));if(cp.audioOn)toggleSound();}save();}
async function toggleSound(){try{if(audioCtx?.state==='running'){await audioCtx.suspend();$('#sound').setAttribute('aria-pressed','false');$('#sound').setAttribute('aria-label','開啟海浪音效');return;}if(!audioCtx){audioCtx=new(window.AudioContext||window.webkitAudioContext)();const length=audioCtx.sampleRate*3,buffer=audioCtx.createBuffer(1,length,audioCtx.sampleRate),samples=buffer.getChannelData(0);let last=0;for(let i=0;i<length;i++){last=(last+.02*(Math.random()*2-1))/1.02;samples[i]=last*3.5;}audioSource=audioCtx.createBufferSource();audioSource.buffer=buffer;audioSource.loop=true;const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=450;const gain=audioCtx.createGain();gain.gain.value=.12;audioSource.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);audioSource.start();}await audioCtx.resume();$('#sound').setAttribute('aria-pressed','true');$('#sound').setAttribute('aria-label','關閉海浪音效');}catch{toast('這個瀏覽器暫時無法播放音效，仍可繼續閱讀。');}}
function applyNight(){document.body.classList.toggle('night',state.night);$('#weather-text').textContent=state.night?'星光陪你讀英文':'和小夥伴一起讀英文';$('#day-night').innerHTML=icon(state.night?'sun':'moon');$('#day-night').setAttribute('aria-label',state.night?'切換日間海島':'切換夜間海島');world?.setNight(state.night);}
function updateFocusButton(){$('#focus-island').innerHTML=icon('compass')+'<span>'+(world&&world.focused!==null?'群島全景':'近看小島')+'</span>';$('#talk-companion').hidden=!!world&&world.focused===null;}

paintIcons();
$('#island-selector').innerHTML=islands.map((d,i)=>'<button data-island-jump="'+i+'"><span class="selector-pet">'+portrait(d.animal)+'</span><span>'+esc(d.section)+'</span></button>').join('');
$('#island-labels').innerHTML=islands.map((d,i)=>'<button class="island-label" data-island="'+i+'" aria-label="'+esc(d.name)+'"><span class="pin-number">'+(i+1)+'</span><span class="label-name"><strong>'+esc(d.section)+'</strong><small>'+esc(d.name.split('・')[1]||d.name)+'</small></span></button>').join('');
$$('[data-island-jump]').forEach(b=>b.onclick=()=>selectIsland(Number(b.dataset.islandJump)));$$('[data-island]').forEach(b=>b.onclick=()=>selectIsland(Number(b.dataset.island)));$$('[data-action]').forEach(b=>b.onclick=()=>openUtility(b.dataset.action));$$('[data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
$('#embark').onclick=()=>showNotebook();$('#talk-companion').onclick=()=>showNotebook();$('#close-notebook').onclick=()=>$('#notebook').close();$('#notebook').addEventListener('close',()=>checkpointJourney(state.paused));$('#close-utility').onclick=()=>$('#utility').close();
for(const dialog of [$('#notebook'),$('#utility')])dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
$('#sound').onclick=toggleSound;$('#day-night').onclick=()=>{state.night=!state.night;save();applyNight();};$('#zoom-in').onclick=()=>world?.setZoom(world.zoom*1.12);$('#zoom-out').onclick=()=>world?.setZoom(world.zoom/1.12);$('#reset-view').onclick=()=>{world?.reset();updateFocusButton();};$('#focus-island').onclick=()=>{if(!world)return;if(world.focused===null)world.focus(selected);else world.reset();updateFocusButton();};
$('#pause-game').onclick=pauseJourney;$('#resume-game').onclick=resumeJourney;$('#pause-dialog').addEventListener('cancel',event=>event.preventDefault());window.addEventListener('pagehide',()=>checkpointJourney(state.paused));
try{world=new IslandWorld($('#world'),selectIsland,index=>showNotebook(index));world.setLabels($$('.island-label'));world.focus(selected);$('#loading').classList.add('hidden');}catch(error){console.error('3D scene unavailable:',error);$('#loading').classList.add('hidden');$('#island-labels').classList.add('fallback-map');}
updateHUD();applyNight();updateFocusButton();
if(state.paused)renderPause();else if(state.checkpoint?.notebookOpen){const cp=state.checkpoint;showNotebook(cp.island,cp.tab,cp.topicId);requestAnimationFrame(()=>$('#notebook-body').scrollTo({top:cp.scroll||0,behavior:'instant'}));}
if(!storageWorking)toast('目前瀏覽器無法保存閱讀紀錄，仍可正常閱讀。');
// Throttle the 3D backdrop while a reading panel is open.
if(world){const panels=['#notebook','#utility'].map(s=>$(s)),syncIdle=()=>world.setIdle(panels.some(d=>d.open));new MutationObserver(syncIdle).observe(panels[0],{attributes:true,attributeFilter:['open']});new MutationObserver(syncIdle).observe(panels[1],{attributes:true,attributeFilter:['open']});syncIdle();}
// Wandering animals on/off (remembered on this device).
{const button=$('#walk-toggle');if(button){let walking=localStorage.getItem('english-islands-walk')!=='off';const apply=()=>{world?.setWalking(walking);button.setAttribute('aria-pressed',String(walking));button.setAttribute('aria-label',walking?'暫停動物散步':'讓動物四處散步');button.title='動物散步：'+(walking?'開':'關');button.classList.toggle('off',!walking);};button.onclick=()=>{walking=!walking;try{localStorage.setItem('english-islands-walk',walking?'on':'off');}catch{}apply();toast(walking?'小動物出門散步囉！':'小動物先停下來休息。');};apply();if(!world)button.hidden=true;}}
