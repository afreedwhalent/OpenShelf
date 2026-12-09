"use strict";
(() => {
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const {categories,resources,collections,imported,sourceDate}=window.OpenShelfCatalog;
const byCat=new Map(categories.map(c=>[c.id,c])); const byID=new Map(resources.map(r=>[r.id,r]));
const paths={
grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
mark:'<path d="M6 4h12v17l-6-4-6 4V4z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
moon:'<path d="M20.8 14a8.5 8.5 0 0 1-10.8-10.8A9 9 0 1 0 20.8 14z"/>',search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
shuffle:'<path d="M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-4c1-2 2-4 4-4h3m-3-3 3 3-3 3"/>',
play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',spark:'<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/>',
down:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
game:'<path d="M6 8h12c2 0 3 1 4 6s-2 6-5 2H7c-3 4-6 3-5-2s2-6 4-6Z"/><path d="M7 10v4m-2-2h4m7 0h1m2 2h1"/>',
book:'<path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2zm0 0v15"/>',
music:'<path d="M9 17V6l10-2v11M9 17c0 1.5-1.4 2.5-3 2.5S3 19 3 17.5 4.4 15 6 15s3 .7 3 2Zm10-2c0 1.5-1.4 2.5-3 2.5s-3-.5-3-2 1.4-2.5 3-2.5 3 .7 3 2Z"/>',
cap:'<path d="m2 9 10-5 10 5-10 5-10-5Zm5 3v5c3 2 7 2 10 0v-5m4-3v7"/>',
pen:'<path d="m4 20 2-5L17 4l3 3L9 18l-5 2zm10-13 3 3"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z"/>',
phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',shield:'<path d="m12 3 8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3Zm-3 9 2 2 4-4"/>',
code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-14-2 16"/>',
archive:'<path d="M3 4h18v5H3zm2 5v11h14V9m-10 4h6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',plus:'<path d="M12 4v16M4 12h16"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m5 12 4 4 10-10"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>'
};
const ico=(i)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[i]||paths.grid)+'</svg>';
const e=(x)=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem("openshelf."+k)??"null")??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem("openshelf."+k,JSON.stringify(v));return true}catch{return false}};
let saved=new Set([].concat(read("saved",[])).filter(x=>byID.has(x)));
let recent=[].concat(read("recent",[])).filter(x=>byID.has(x));
let suggestions=[].concat(read("suggestions",[])).filter(x=>x&&typeof x.name==="string"&&typeof x.url==="string");
let theme=["dark","light","amoled"].includes(read("theme","light"))?read("theme","light"):"dark";
let filters={sort:"order",topic:"any"}, activeDetail=null, toastTimer=0, lastHash="", composing=false;
const counts=new Map(categories.map(c=>[c.id,0]));
const searchIndex=new Map();
for(const x of resources){
 counts.set(x.cat,counts.get(x.cat)+1);
 searchIndex.set(x.id,[x.name,x.cat,byCat.get(x.cat).name,x.access,x.region,x.source,x.tags.join(" "),hrefHost(x.url),x.source?"":x.desc].join(" ").toLowerCase());
}
const PAGE_SIZE=24, fmt=n=>n.toLocaleString("en-IN");
const cachedLists=new WeakMap();
const ref='<a href="https://fmhy.net/other/backups" target="_blank" rel="noopener noreferrer">FMHY</a>';
let pageNum=1;
const query=$("#query"), view=$("#view"), detail=$("#detail");

const clean=id=>/^[a-z][a-z0-9-]*$/.test(id)?id:"";
function route(){const p=location.hash.replace(/^#/,"").split("/").filter(Boolean).map(clean);return p.length?p:["discover"]}
function current(){return route().join("/")}
function notice(s){$("#toast").textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$("#toast").textContent=""},2300)}
function hrefHost(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch{return ""}}
function niceURL(raw){try{const u=new URL(raw);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null}catch{return null}}
function setTheme(){document.documentElement.dataset.theme=theme;const b=$("#theme");b.innerHTML=ico(theme==="light"?"moon":"sun");b.setAttribute("aria-label",theme==="light"?"Switch to dark theme":"Switch to light theme");document.querySelector('meta[name="theme-color"]').content=theme==="light"?"#eff8f5":theme==="amoled"?"#050d0b":"#081916"}
function nav(){
 const s=current();
 $("#mobile-cats").innerHTML=[{id:"",name:"All resources",icon:"grid"},...categories].map(c=>{const id=c.id?"category/"+c.id:"browse";return '<a class="chip" href="#'+id+'" '+(s===id?'aria-current="page"':'')+'>'+ico(c.icon)+e(c.name)+'</a>'}).join("");
 for(const a of $$(".dock a,.topnav a")){const match=a.hash==="#"+s||(a.hash==="#browse"&&s.startsWith("category/")); if(match)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")}
 $("#saved-count").textContent=saved.size;
 $(".hero-strip").hidden=s!=="discover"||Boolean(query.value.trim());
 const counter=$("#hero-count");if(counter)counter.textContent=fmt(resources.length)+" links";
}
const tags=t=>'<ul class="tags">'+t.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul>';
function tile(cat,icon){return '<span class="tile" data-tone="'+(categories.findIndex(c=>c.id===cat)%4)+'">'+ico(icon||byCat.get(cat)?.icon||"grid")+'</span>'}
function card(x){const c=byCat.get(x.cat),is=saved.has(x.id);return '<article class="card"><div class="card-top">'+tile(x.cat)+'<button class="mark-btn" type="button" data-save="'+x.id+'" aria-pressed="'+is+'" aria-label="'+(is?'Unsave ':'Save ')+e(x.name)+'" title="'+(is?'Unsave':'Save')+'">'+ico("mark")+'</button></div><span class="type-label">'+e(c.name)+'</span><h3><button data-detail="'+x.id+'" type="button">'+e(x.name)+'</button></h3>'+tags(x.tags)+'<div class="card-foot"><span class="domain" title="'+e(hrefHost(x.url))+'">'+e(hrefHost(x.url))+'</span><a class="visit" data-visit="'+x.id+'" href="'+e(x.url)+'" target="_blank" rel="noopener noreferrer" aria-label="Visit '+e(x.name)+' (opens a new tab)">Visit site</a></div></article>'}
function heading(label,desc,extra=""){return '<div class="section-head"><div><h2>'+e(label)+'</h2><p>'+e(desc)+'</p></div>'+extra+'</div>'}
function cardGrid(items,empty){return items.length?'<div class="cards">'+items.map(card).join("")+'</div>':'<div class="module"><h3>No resources here yet</h3><p>'+e(empty)+'</p><div class="action-row"><a class="quiet" href="#browse">Browse resources</a></div></div>'}
function selector(id,label,values,active){return '<label for="'+id+'">'+label+'<select id="'+id+'">'+values.map(([k,v])=>'<option value="'+e(k)+'" '+(k===active?"selected":"")+'>'+e(v)+'</option>').join("")+'</select></label>'}
function filtered(items){
 const words=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 let list=items.filter(x=>words.every(w=>searchIndex.get(x.id).includes(w))&&(filters.topic==="any"||x.tags.includes(filters.topic)));
 if(filters.sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
 return list;
}
const filterUI=(items)=>{
 let topics=cachedLists.get(items);
 if(!topics){topics=[...new Set(items.flatMap(x=>x.tags))].sort((a,b)=>a.localeCompare(b));cachedLists.set(items,topics)}
 return '<div class="filterbar">'+selector("topic","Topic",[["any","All topics"],...topics.map(x=>[x,x])],filters.topic)+selector("sort","Sort",[["order","Directory order"],["az","A to Z"]],filters.sort)+'</div>';
};
function browse(items,label,desc){
 const list=filtered(items),pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
 pageNum=Math.min(pageNum,pages);
 const start=(pageNum-1)*PAGE_SIZE;
 const controls=pages>1?'<nav class="pagination" aria-label="Directory pages"><button class="quiet" type="button" data-page="-1" '+(pageNum<=1?"disabled":"")+'>Previous</button><span role="status">Page '+fmt(pageNum)+' of '+fmt(pages)+'</span><button class="quiet" type="button" data-page="1" '+(pageNum>=pages?"disabled":"")+'>Next</button></nav>':"";
 return heading(label,desc,'<small role="status">'+fmt(list.length)+' '+(list.length===1?"resource":"resources")+'</small>')+filterUI(items)+cardGrid(list.slice(start,start+PAGE_SIZE),"Try a shorter search, another category, or reset the filters.")+controls+'<p class="endnote">Imported listings are credited to '+ref+'. They are not verified or endorsed by OpenShelf. Check the site before downloading or entering personal information.</p>';
}
function collectionBox(c){return '<a class="collection" href="#collection/'+c.id+'">'+tile("design","layers")+'<h3>'+e(c.name)+'</h3><p>'+e(c.desc)+'</p><small>'+c.ids.length+' resources</small></a>'}
const guides=[
 ["Stream safely","play","Use the broadcaster, studio or an authorized streaming service.",["Free with ads is different from a free trial that bills you later.","Catalogues change by country. Follow the provider’s access rules.","Ignore pages that impersonate a known service or demand an unknown app."]],
 ["Use BitTorrent responsibly","layers","BitTorrent moves files between peers. Whether it’s authorized depends on the content.",["Use torrent files from official project pages, like Ubuntu or Debian.","Verify an installer checksum when the project publishes one.","Avoid repacks, cracks and files whose distribution you can’t verify."]],
 ["Read AI free-tier limits","spark","Try a free option before you commit to a subscription.",["Check tool and message limits before relying on it for a deadline.","Avoid uploading client, personal or confidential files without permission.","Review outputs and verify important facts against primary sources."]],
 ["Reuse assets with care","pen","Free to access does not always mean free for client work.",["Check the source’s license and any attribution requirements.","Keep a link or a copy of the license with your project files.","Verify whether commercial use and modification are allowed."]]
];
function misc(kind){
 if(kind==="start")return heading("Start page","Search this directory or jump to the links you’ve saved.")+cardGrid([...saved].slice(0,8).map(x=>byID.get(x)),"Save a link to add it here.");
 if(kind==="settings")return heading("Appearance & backup","Make OpenShelf look right and keep a portable copy of your shelf.")+'<section class="module"><h3>Theme</h3><div class="action-row">'+["dark","light","amoled"].map(x=>'<button type="button" class="quiet" data-theme-choice="'+x+'" aria-pressed="'+(theme===x)+'">'+(x==="amoled"?"AMOLED":x[0].toUpperCase()+x.slice(1))+'</button>').join("")+'</div></section><section class="module"><h3>Backup</h3><p>Export your bookmarks, recent resources and theme, or restore them from an OpenShelf backup. Restore merges bookmarks and recent resources into this device.</p><div class="action-row"><button class="quiet" data-action="backup" type="button">Export backup</button><label class="quiet import-label">Restore backup<input aria-label="Restore backup file" id="restore-backup" type="file" accept=".json,application/json"></label></div></section>';
 if(kind==="guides")return heading("Guides","A few checks that make free resources more useful.")+'<div class="guide-grid">'+guides.map(([name,ic,description,steps])=>'<article class="guide-card">'+tile("design",ic)+'<h3>'+e(name)+'</h3><p>'+e(description)+'</p><ul>'+steps.map(s=>'<li>'+e(s)+'</li>').join("")+'</ul></article>').join("")+'</div>';
 if(kind==="updates")return heading("Updates","Changes to the OpenShelf directory.")+'<article class="module"><h3>A new palette for the same index</h3><p>Brunswick green, emerald and polar mint now frame the same directory of '+fmt(imported)+' links from the '+e(sourceDate)+' FMHY snapshot.</p></article>';
 if(kind==="about")return heading("About OpenShelf","A searchable directory based on the FMHY community index.")+'<article class="module"><h3>Where the links come from</h3><p>OpenShelf lists names and URLs from the public '+ref+' directory. It does not host, grant rights to, or independently verify content on third-party websites. A listing is not a guarantee of safety or availability.</p><p>Bookmarks, recent links and preferences stay in this browser.</p></article>';
 if(kind==="suggest")return heading("Suggest a link","Save a suggested resource for later review.")+'<section class="module"><p>This form saves a suggestion to this browser. It doesn’t submit it to a server or add it to the public catalogue.</p><form id="suggest-form" class="form-grid"><label>Resource name<input name="name" required maxlength="100"></label><label>HTTPS address<input name="url" type="url" required maxlength="500" placeholder="https://"></label><label>Category<select name="cat">'+categories.map(x=>'<option value="'+x.id+'">'+e(x.name)+'</option>').join("")+'</select></label><label>Why is it useful?<textarea name="note" maxlength="450"></textarea></label><button class="primary" type="submit">Save suggestion</button></form></section><section class="module"><h3>Local suggestions</h3>'+(!suggestions.length?'<p>No suggestions saved yet.</p>':suggestions.map((s,i)=>'<div class="suggestion"><span><strong>'+e(s.name)+'</strong><br><small>'+e(s.url)+'</small></span><button class="quiet" type="button" data-remove-suggestion="'+i+'">Remove</button></div>').join("")+'<div class="action-row"><button type="button" class="quiet" data-action="export-suggestions">Export suggestions</button></div>')+'</section>';
 return "";
}
function render(){
 const [kind,id]=route();const searching=query.value.trim()!=="";
 $("#hero").hidden=kind!=="discover"||searching;$("#clear").hidden=!query.value;
 if(searching){const base=kind==="category"?resources.filter(x=>x.cat===id):kind==="saved"?resources.filter(x=>saved.has(x.id)):resources;view.innerHTML=browse(base,"Search results",kind==="category"?"Searching in "+(byCat.get(id)?.name||"this category"):kind==="saved"?"Searching your saved shelf.":"Search by title, topic, or provider.")}
 else if(kind==="discover"){
 const order=["streaming","ai","torrents","reading","gaming","audio","learning","design"];
 const labels=["Watch","Think","Share","Read","Play","Listen","Learn","Make"];
 view.innerHTML=heading("The shelves","A few places to begin.",'<a class="quiet" href="#browse">View all '+fmt(resources.length)+'</a>')+'<div class="shelf-grid">'+order.map((id,i)=>{
   const c=byCat.get(id);
   return '<a class="shelf" data-shelf="'+e(id)+'" href="#category/'+e(id)+'"><div class="shelf-cover" aria-hidden="true"><span class="shelf-stamp">'+ico(c.icon)+'</span><span class="cover-word">'+e(labels[i])+'</span></div><div class="shelf-caption"><h3>'+e(c.name)+'</h3><span>'+fmt(counts.get(id))+' links</span></div></a>';
 }).join("")+'</div>'+heading("All categories","Find the right shelf for what you’re looking for.")+'<div class="index-grid">'+categories.map(c=>'<a href="#category/'+c.id+'">'+ico(c.icon)+'<span>'+e(c.name)+'</span><small>'+fmt(counts.get(c.id))+'</small></a>').join("")+'</div>';
 }
 else if(kind==="browse")view.innerHTML=browse(resources,"All resources","Explore "+categories.length+" categories of free resources.");
 else if(kind==="category"&&byCat.has(id)){const c=byCat.get(id);view.innerHTML=browse(resources.filter(x=>x.cat===id),c.name,c.desc)}
 else if(kind==="collections")view.innerHTML=heading("Collections","Handpicked shelves for a few useful goals.")+'<div class="collection-grid">'+collections.map(collectionBox).join("")+'</div>';
 else if(kind==="collection"&&collections.some(x=>x.id===id)){const c=collections.find(x=>x.id===id);view.innerHTML=browse(c.ids.map(x=>byID.get(x)),c.name,c.desc)}
 else if(kind==="saved")view.innerHTML=heading("Your saved shelf","Bookmarks stay in this browser.")+'<div class="action-row"><button class="quiet" data-action="export-bookmarks" type="button" '+(saved.size?'':'disabled')+'>Export browser bookmarks</button></div>'+cardGrid([...saved].map(x=>byID.get(x)).filter(Boolean),"Tap a resource’s bookmark icon to save it here.");
 else if(kind==="recent")view.innerHTML=heading("Recently opened","See outbound resources you opened from OpenShelf.")+'<div class="action-row"><button class="quiet" data-action="clear-recent" type="button" '+(recent.length?'':'disabled')+'>Clear history</button></div>'+cardGrid(recent.map(x=>byID.get(x)).filter(Boolean),"Once you visit a resource, it’ll appear here.");
 else view.innerHTML=misc(kind)||heading("This shelf doesn’t exist","Pick a category or return to Discover.")+'<a class="quiet" href="#discover">Go to Discover</a>';
 nav();
}
function updateSave(id){
 if(!byID.has(id))return;
 if(saved.has(id)){saved.delete(id);notice("Removed from your shelf")}else{saved.add(id);notice("Saved to your shelf")}
 if(!write("saved",[...saved]))notice("Saved for this session only");
 const fromDetail=detail.open, trigger=!fromDetail&&document.activeElement?.dataset.save===id;
 render();
 if(fromDetail&&activeDetail===id){detailBody(id);$("#detail [data-save]")?.focus()}
 else if(trigger)($('[data-save="'+id+'"]')||$("#main")).focus({preventScroll:true});
}
function detailBody(id){
 const x=byID.get(id);if(!x)return;const c=byCat.get(x.cat);
 $("#detail-content").innerHTML='<div class="detail"><div class="card-top">'+tile(x.cat)+'<button class="icon-btn" id="close-detail" type="button" aria-label="Close details">'+ico("close")+'</button></div><span class="type-label">'+e(c.name)+' · '+e(x.source)+'</span><h2 id="detail-title">'+e(x.name)+'</h2><p>'+e(x.desc)+'</p>'+tags(x.tags)+'<p class="domain">'+e(x.url)+'</p><div class="action-row"><a class="primary" data-visit="'+id+'" href="'+e(x.url)+'" target="_blank" rel="noopener noreferrer">Visit site</a><button class="quiet" type="button" data-save="'+id+'" aria-pressed="'+saved.has(id)+'">'+ico("mark")+(saved.has(id)?"Saved":"Save")+'</button><button class="quiet" data-copy="'+id+'" type="button">Copy link</button></div><p class="ext-note">'+(x.source?'Source: '+ref+'. OpenShelf has not verified this listing.':'Opens an external site. Availability and access terms vary.')+'</p></div>';
}
function openDetail(id){if(!byID.has(id))return;activeDetail=id;detailBody(id);if(!detail.open)detail.showModal();$("#close-detail").focus()}
function random(){const [kind,id]=route();const items=filtered(kind==="category"?resources.filter(x=>x.cat===id):resources);if(!items.length){notice("No matching resources to pick from");return}const pool=items.length>1?items.filter(x=>x.id!==activeDetail):items;openDetail(pool[Math.floor(Math.random()*pool.length)].id)}
function download(name,content,type){const href=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement("a");a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),5000)}
function exportBookmarks(){const lines=[...saved].map(id=>byID.get(id)).filter(Boolean).map(x=>'<DT><A HREF="'+e(x.url)+'">'+e(x.name)+'</A>').join("\n");download("openshelf-bookmarks.html",'<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>OpenShelf Bookmarks</TITLE>\n<H1>OpenShelf Bookmarks</H1>\n<DL><p>\n'+lines+'\n</DL><p>',"text/html;charset=utf-8");notice("Bookmarks exported")}
function record(id){if(!byID.has(id))return;recent=[id,...recent.filter(x=>x!==id)].slice(0,30);write("recent",recent)}
document.addEventListener("click",async event=>{
 const b=event.target.closest("button,a");if(!b)return;
 if(b.classList.contains("skip")){event.preventDefault();$("#main").focus();$("#main").scrollIntoView({block:"start"});return}
 if(b.hash&&b.hash===location.hash&&b.hash.startsWith("#")&&query.value&&b.getAttribute("href")==b.hash){event.preventDefault();query.value="";pageNum=1;filters={sort:"order",topic:"any"};render();return}
 if(b.dataset.page){pageNum+=Number(b.dataset.page);render();$("#view h2")?.setAttribute("tabindex","-1");$("#view h2")?.focus();$("#directory").scrollIntoView({block:"start"});return}
 if(b.dataset.visit){record(b.dataset.visit);return}
 if(b.dataset.save){updateSave(b.dataset.save);return}
 if(b.dataset.detail){openDetail(b.dataset.detail);return}
 if(b.dataset.copy){const x=byID.get(b.dataset.copy);try{await navigator.clipboard.writeText(x.url);notice("Link copied")}catch{notice("Copy the address shown above")};return}
 if(b.id==="close-detail"){detail.close();return}
 if(b.id==="shuffle-hero"){random();return}
 if(b.id==="clear"){query.value="";pageNum=1;render();query.focus();return}
 if(b.dataset.themeChoice){theme=b.dataset.themeChoice;write("theme",theme);setTheme();render();$('[data-theme-choice="'+theme+'"]')?.focus();return}
 if(b.id==="theme"){theme=theme==="light"?"dark":"light";write("theme",theme);setTheme();if(current()==="settings")render();return}
 if(b.dataset.action==="backup"){download("openshelf-backup.json",JSON.stringify({version:1,saved:[...saved],recent,theme},null,2),"application/json");notice("Backup exported");return}
 if(b.dataset.action==="export-bookmarks"){exportBookmarks();return}
 if(b.dataset.action==="export-suggestions"){download("openshelf-suggestions.json",JSON.stringify(suggestions,null,2),"application/json");notice("Suggestions exported");return}
 if(b.dataset.action==="clear-recent"){recent=[];write("recent",recent);render();notice("Recent history cleared");return}
 if(b.dataset.removeSuggestion!==undefined){suggestions.splice(Number(b.dataset.removeSuggestion),1);write("suggestions",suggestions);render();notice("Suggestion removed")}
});
detail.addEventListener("click",event=>{if(event.target===detail){const b=detail.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)detail.close()}});
detail.addEventListener("close",()=>{activeDetail=null});
view.addEventListener("submit",event=>{
 if(event.target.id!=="suggest-form")return;event.preventDefault();
 const f=new FormData(event.target),url=niceURL(f.get("url")),name=String(f.get("name")).trim();if(!url||!name){notice("Enter a name and an HTTPS address");return}
 if(suggestions.some(x=>x.url===url)){notice("That address is already saved");return}
 suggestions.unshift({name,url,cat:f.get("cat"),note:String(f.get("note")).trim()});const ok=write("suggestions",suggestions);render();notice(ok?"Suggestion saved on this device":"Suggestion saved for this session only")
});
view.addEventListener("change",async event=>{if(event.target.id==="restore-backup"){
 const file=event.target.files?.[0];if(!file)return;
 try{if(file.size>100000)throw Error();const d=JSON.parse(await file.text());if(d?.version!==1||!Array.isArray(d.saved)||!Array.isArray(d.recent))throw Error();
 saved=new Set([...saved,...d.saved.filter(i=>byID.has(i))]);recent=[...new Set([...recent,...d.recent.filter(i=>byID.has(i))])].slice(0,30);
 if(["dark","light","amoled"].includes(d.theme))theme=d.theme;
 write("saved",[...saved]);write("recent",recent);write("theme",theme);setTheme();render();notice("Backup restored");}catch{notice("That file is not a valid OpenShelf backup");}
 return
 }if(["topic","sort"].includes(event.target.id)){const id=event.target.id;filters[id]=event.target.value;pageNum=1;render();$("#"+id)?.focus({preventScroll:true})}});
query.addEventListener("compositionstart",()=>composing=true);query.addEventListener("compositionend",()=>{composing=false;pageNum=1;render()});query.addEventListener("input",()=>{if(!composing){pageNum=1;render()}});
document.addEventListener("keydown",event=>{const tag=event.target?.tagName;if(event.defaultPrevented||detail.open||event.target?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(tag))return;if(event.key==="/"||((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k")){event.preventDefault();query.focus()}});
window.addEventListener("hashchange",()=>{const hash=current();if(lastHash!==hash){query.value="";pageNum=1;filters={sort:"order",topic:"any"};lastHash=hash}render();window.scrollTo({top:0,behavior:"instant"})});
for(const x of $$("[data-icon]"))x.innerHTML=ico(x.dataset.icon);
lastHash=current();setTheme();render();
})();
