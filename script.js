const $=id=>document.getElementById(id);
const STORE='avlok_demo_v3';
let state={posts:[],photo:'',name:'AVLOK Creator',bio:'Your space. Your spark.',xp:0,quests:[],following:[]};
try{const saved=JSON.parse(localStorage.getItem(STORE)||'null');if(saved)state={...state,...saved};if(!Array.isArray(state.posts))state.posts=[];state.posts.forEach(p=>{if(!Array.isArray(p.comments))p.comments=[]});if(!Array.isArray(state.following))state.following=[]}catch(e){}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(state))}catch(e){toast('Storage full. Large media upload nahi ho paya.')}} 
function toast(msg){const t=$('toast');t.textContent=msg;t.style.display='block';clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.style.display='none',2300)}
function iconHeart(){return '<svg class="ui-icon" viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/></svg>'}
function go(id){
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));
 document.querySelectorAll('.nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
 document.querySelectorAll('.bottom [data-bottom]').forEach(b=>b.classList.toggle('active',b.dataset.bottom===id));
 window.scrollTo({top:0,behavior:'smooth'});
 if(id==='profile')renderProfile();
 if(id==='reels')renderReels();
 if(id==='discover')$('search')?.focus({preventScroll:true});
}
function toggleTheme(){document.body.classList.toggle('light');localStorage.setItem('avlok_theme',document.body.classList.contains('light')?'light':'dark')}
if(localStorage.getItem('avlok_theme')==='light')document.body.classList.add('light');
function safeText(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderAvatar(){const html=state.photo?`<img src="${state.photo}" alt="Profile">`:safeText((state.name||'A').charAt(0).toUpperCase());$('profileAvatar').innerHTML=html;$('bottomProfileImg').src=state.photo||'';$('bottomProfile').classList.toggle('has-photo',!!state.photo);$('profileName').textContent=state.name;$('profileBio').textContent=state.bio}
function postCard(p){
 const media=p.media?(p.type==='video'?`<video class="postvideo" controls playsinline src="${p.media}"></video>`:`<img class="postmedia" src="${p.media}" alt="Post image">`):'<div class="art">CREATE<br><small style="font-size:12px;letter-spacing:4px">INSPIRE · CONNECT · GROW</small></div>';
 return `<article class="card feedcard" data-id="${p.id}"><div class="posthead"><div class="avatar">${p.mine&&state.photo?`<img src="${state.photo}" alt="">`:safeText(p.mine?(state.name[0]||'A'):(p.author[0]||'A'))}</div><div class="user">${safeText(p.author)}<small>${p.mine?'Just now · Creator':'Community creator'}</small></div><button class="dots" onclick="toast('Post options demo')">•••</button></div><p class="posttext">${safeText(p.caption)}</p>${media}<div class="actions">
 <button onclick="likePost('${p.id}',this)" class="${p.liked?'liked':''}"><svg class="ui-icon" viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/></svg><span>${p.liked?'Liked':'Like'}</span></button>
 <button onclick="commentPost('${p.id}')"><svg class="ui-icon" viewBox="0 0 24 24"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-9.5A7.5 7.5 0 0 1 10.5 4H12"/><path d="M8 11h.01M12 11h.01M16 11h.01"/></svg><span>Comment</span></button>
 <button onclick="sharePost('${p.id}')"><svg class="ui-icon" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4 10 14"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg><span>Share</span></button>
 <button onclick="savePost('${p.id}',this)" class="${p.saved?'saved':''}"><svg class="ui-icon" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span>${p.saved?'Saved':'Save'}</span></button>
 </div><div class="comment-list" id="comments-${p.id}">${(p.comments||[]).map(c=>`<div class="comment-item"><strong>${safeText(c.author||'Creator')}</strong>${safeText(c.text)}</div>`).join('')}</div></article>`;
}
function renderFeed(){
 const demo={id:'welcome',author:'avlok.creators',caption:'Every great idea starts with the courage to share it. Welcome to a place where your creativity gets its own spotlight. 💜',mine:false,media:'',liked:false,saved:false};
 $('feed').innerHTML=[demo,...state.posts].reverse().map(postCard).join('');
 renderReels();
}
function renderReels(){const box=$('reelsFeed');if(!box)return;const videos=state.posts.filter(p=>p.type==='video');box.innerHTML=videos.length?videos.slice().reverse().map(postCard).join(''):'<div class="empty">Abhi koi Reel nahi hai. Create Post mein video upload karein; woh yahan dikhai degi.</div>';}

function publish(){
 const caption=$('caption').value.trim(),file=$('media').files[0];
 if(!caption&&!file){toast('Caption ya photo/video add karo');return}
 const savePostData=(data,type)=>{state.posts.unshift({id:'p'+Date.now(),author:state.name,caption,mine:true,media:data,type,liked:false,saved:false,comments:[]});persist();$('caption').value='';$('media').value='';renderFeed();renderProfile();go('home');toast('Post publish ho gayi!')};
 if(file){if(file.size>3*1024*1024){toast('Demo mein 3 MB se chhoti file use karo');return}const reader=new FileReader();reader.onload=()=>savePostData(reader.result,file.type.startsWith('video/')?'video':'image');reader.readAsDataURL(file)}else savePostData('','');
}
function likePost(id,btn){const p=state.posts.find(x=>x.id===id);if(!p){btn.classList.toggle('liked');btn.querySelector('span').textContent=btn.classList.contains('liked')?'Liked':'Like';return}p.liked=!p.liked;persist();renderFeed()}
function savePost(id,btn){const p=state.posts.find(x=>x.id===id);if(!p){toast('Demo post saved');btn.classList.toggle('saved');return}p.saved=!p.saved;persist();renderFeed();toast(p.saved?'Saved':'Removed from saved')}
function commentPost(id){const card=document.querySelector(`.feedcard[data-id="${id}"]`);const box=card?.querySelector('.comment-list');if(!box)return;let row=card.querySelector('.comment-row');if(row){row.querySelector('input')?.focus();return}row=document.createElement('div');row.className='comment-row';row.innerHTML=`<input class="field" placeholder="Write a comment..." style="margin:0" maxlength="500"><button class="primary" type="button">Send</button>`;box.after(row);row.querySelector('button').addEventListener('click',()=>sendComment(id,row));row.querySelector('input').addEventListener('keydown',e=>{if(e.key==='Enter')sendComment(id,row)});row.querySelector('input').focus()}
function sendComment(id,row){const input=row?.querySelector('input');const text=input?.value.trim();if(!text)return;const p=state.posts.find(x=>x.id===id);if(!p){toast('Demo post par comment save nahi hota');row.remove();return}if(!Array.isArray(p.comments))p.comments=[];p.comments.push({author:state.name,text,createdAt:Date.now()});persist();renderFeed();renderProfile();toast('Comment save ho gaya!')}
function sharePost(id){if(navigator.share){navigator.share({title:'AVLOK',text:'Check out this AVLOK post!'})}else toast('Share link backend ke baad available hoga')}
function renderProfile(){renderAvatar();$('postCount').textContent=state.posts.length;$('myPosts').innerHTML=state.posts.length?state.posts.map(postCard).join(''):'<div class="empty">Abhi aapki koi post nahi hai. Pehli post banane ke liye Create par tap karein.</div>'}
$('profilePhoto').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/')){toast('Image file select karein');return}if(f.size>2*1024*1024){toast('Profile photo 2 MB se chhoti rakhein');return}const r=new FileReader();r.onload=()=>{state.photo=r.result;persist();renderAvatar();toast('Profile photo update ho gayi')};r.readAsDataURL(f)});
function editProfile(){const n=prompt('Your display name:',state.name);if(n===null)return;const b=prompt('Short bio:',state.bio);state.name=n.trim()||'AVLOK Creator';if(b!==null)state.bio=b.trim();persist();renderProfile();renderFeed();toast('Profile update ho gayi')}
function searchPeople(){const q=$('search').value.trim().toLowerCase();const people=['anaya · Art & design','rohan · Photography','mehak · Learning','arjun · Creator'];$('results').innerHTML=(q?people.filter(x=>x.toLowerCase().includes(q)):people).map(x=>`<div class="hallrow">${safeText(x)}</div>`).join('')||'No creators found.'}
function completeQuest(key){if(state.quests.includes(key)){toast('Ye quest pehle complete ho chuki hai');return}const points={post:50,learn:30,community:20,photo:40};state.quests.push(key);state.xp+=points[key];persist();updateXP();$('modalTitle').textContent='Quest completed!';$('modalText').textContent=`Aapko ${points[key]} XP mile. Great progress!`; $('modal').classList.add('show')}
function updateXP(){const x=state.xp;$('questXP').textContent=x+' XP';$('xpLabel').textContent=x+' / 1000 XP';$('xpPercent').textContent=Math.min(100,Math.round(x/10))+'%';$('xpBar').style.width=Math.min(100,x/10)+'%'}
function closeModal(){$('modal').classList.remove('show')}
renderAvatar();renderFeed();renderProfile();updateXP();
