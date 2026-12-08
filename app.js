(function(){
'use strict';
var channels=[], current=-1, favorites=loadFav(), selected=0;
var list=document.getElementById('channels'), video=document.getElementById('video');
var statusEl=document.getElementById('status'), nameEl=document.getElementById('channelName');
function status(s){statusEl.textContent=s}
function loadFav(){try{return JSON.parse(localStorage.getItem('anton_favs')||'[]')}catch(e){return []}}
function saveFav(){localStorage.setItem('anton_favs',JSON.stringify(favorites))}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function parseM3U(text){
 var lines=text.replace(/^\uFEFF/,'').split(/\r?\n/), out=[], meta=null;
 lines.forEach(function(raw){
  var line=raw.trim(); if(!line)return;
  if(line.indexOf('#EXTINF:')===0){
   var comma=line.lastIndexOf(','), title=comma>=0?line.slice(comma+1).trim():'Channel';
   var g=line.match(/group-title="([^"]*)"/i), logo=line.match(/tvg-logo="([^"]*)"/i), id=line.match(/tvg-id="([^"]*)"/i);
   meta={name:title||'Channel',group:g?g[1]:'Lainnya',logo:logo?logo[1]:'',id:id?id[1]:''};
  }else if(line.charAt(0)!=='#' && meta){meta.url=line;out.push(meta);meta=null}
 });
 return out;
}
function render(){
 var q=document.getElementById('search').value.toLowerCase(), cat=document.getElementById('category').value;
 var filtered=channels.map(function(c,i){return {c:c,i:i}}).filter(function(x){
  return (!q||x.c.name.toLowerCase().indexOf(q)>=0) &&
   (cat==='all'||(cat==='fav'&&favorites.indexOf(x.c.url)>=0)||(cat!=='fav'&&x.c.group===cat));
 });
 list.innerHTML='';
 if(!filtered.length){list.innerHTML='<div class="empty">Tidak ada channel yang cocok.</div>';return}
 filtered.forEach(function(x){
  var row=document.createElement('div');row.className='channel'+(x.i===selected?' selected':'');row.tabIndex=0;
  row.innerHTML=(x.c.logo?'<img class="logo" src="'+esc(x.c.logo)+'" onerror="this.style.visibility=\'hidden\'">':'<div class="logo"></div>')+
   '<div class="chtext"><div class="chname">'+esc(x.c.name)+'</div><div class="group">'+esc(x.c.group)+'</div></div>'+
   '<div>'+(favorites.indexOf(x.c.url)>=0?'★':'')+'</div>';
  row.addEventListener('click',function(){selected=x.i;play(x.i);render()});
  row.addEventListener('keydown',function(e){if(e.key==='Enter'){selected=x.i;play(x.i);render()}});
  list.appendChild(row);
 });
}
function setCategories(){
 var sel=document.getElementById('category'), old=sel.value, groups=[];
 channels.forEach(function(c){if(c.group&&groups.indexOf(c.group)<0)groups.push(c.group)});
 sel.innerHTML='<option value="all">Semua kategori</option><option value="fav">Favorit</option>';
 groups.sort().forEach(function(g){var o=document.createElement('option');o.value=g;o.textContent=g;sel.appendChild(o)});
 if(Array.prototype.some.call(sel.options,function(o){return o.value===old}))sel.value=old;
}
function loadText(t){channels=parseM3U(t);selected=0;setCategories();render();status(channels.length+' channel ditemukan');}
function play(i){
 if(!channels[i])return;current=i;var c=channels[i];nameEl.textContent=c.name;
 document.getElementById('placeholder').style.display='none';
 document.getElementById('fav').disabled=false;
 document.getElementById('fav').textContent=favorites.indexOf(c.url)>=0?'★ Favorit':'☆ Favorit';
 try{
  if(window.webapis&&webapis.avplay){
   try{webapis.avplay.stop()}catch(e){}
   webapis.avplay.open(c.url);
   webapis.avplay.setDisplayRect(0,0,1920,1080);
   webapis.avplay.prepareAsync(function(){webapis.avplay.play();status('Memutar: '+c.name)},function(e){status('Gagal memutar channel')});
  }else{
   video.src=c.url;video.play().then(function(){status('Memutar: '+c.name)}).catch(function(){status('Tidak dapat diputar. Coba URL stream lain.')});
  }
 }catch(e){status('Gagal membuka stream: '+e.message)}
}
document.getElementById('loadUrl').onclick=function(){
 var url=document.getElementById('playlistUrl').value.trim();if(!url){status('Masukkan URL playlist terlebih dahulu');return}
 status('Mengambil playlist...');
 fetch(url).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(loadText).catch(function(e){status('Playlist gagal dimuat: '+e.message+' (mungkin CORS atau URL tidak aktif)')});
};
document.getElementById('search').addEventListener('input',render);
document.getElementById('category').onchange=render;
document.getElementById('stop').onclick=function(){try{if(window.webapis&&webapis.avplay)webapis.avplay.stop();else{video.pause();video.removeAttribute('src');video.load()}}catch(e){}status('Pemutaran dihentikan');document.getElementById('placeholder').style.display='flex';nameEl.textContent='Belum ada channel dipilih'};
document.getElementById('fav').onclick=function(){if(current<0)return;var u=channels[current].url,p=favorites.indexOf(u);if(p>=0)favorites.splice(p,1);else favorites.push(u);saveFav();this.textContent=p>=0?'☆ Favorit':'★ Favorit';render()};
document.getElementById('addSample').onclick=function(){loadText('#EXTM3U\n#EXTINF:-1 group-title="Contoh",Contoh channel (demo)\nhttps://example.com/live.m3u8')};
document.addEventListener('keydown',function(e){
 if(e.key==='ArrowDown'&&document.activeElement.tagName!=='INPUT'&&channels.length){e.preventDefault();selected=Math.min(channels.length-1,selected+1);render();var el=list.querySelector('.selected');if(el)el.scrollIntoView({block:'nearest'})}
 if(e.key==='ArrowUp'&&document.activeElement.tagName!=='INPUT'&&channels.length){e.preventDefault();selected=Math.max(0,selected-1);render();var el=list.querySelector('.selected');if(el)el.scrollIntoView({block:'nearest'})}
 if(e.key==='Enter'&&document.activeElement===document.body&&channels.length)play(selected);
});
try{if(window.tizen&&tizen.tvinputdevice){['MediaPlay','MediaPause','MediaStop'].forEach(function(k){try{tizen.tvinputdevice.registerKey(k)}catch(e){}})}}catch(e){}
})();
