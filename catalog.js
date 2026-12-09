"use strict";
window.OpenShelfCatalog = (() => {
const categories = [
 ["streaming","Streaming","play","Films, television and documentaries."],["ai","AI tools","spark","Assistants, research and models."],["downloads","Downloads","down","Software, project releases and third-party directories."],["torrents","Torrenting","layers","BitTorrent projects, clients and third-party indexes."],
 ["gaming","Gaming","game","Game projects, communities and third-party directories."],["reading","Books & reading","book","Books, comics, manga and reading resources."],["audio","Music & audio","music","Music, podcasts and reusable audio."],["learning","Learning","cap","Free courses and lessons."],["design","Design","pen","Creative tools and reusable assets."],["web","Web tools","globe","Useful browser-based utilities."],["mobile","Android & iOS","phone","Apps and resources for mobile devices."],["desktop","Linux & macOS","code","Open tools and official project documentation."],["languages","World languages","globe","Resources outside English, including Indian languages."],["privacy","Privacy","shield","Tools and guides for safer browsing."],["development","Development","code","Open tools and documentation."],["archives","Archives","archive","Cultural heritage and primary sources."]
 ,["misc","More resources","globe","A variety of useful links across the web."],
 ["system-tools","System tools","code","Desktop utilities and system resources."],["file-tools","File tools","archive","Tools for handling and converting files."],
 ["social-tools","Social media tools","globe","Tooling for social platforms and communities."],["text-tools","Text tools","pen","Writing, text editing and productivity tools."],
 ["gaming-tools","Gaming tools","game","Tools for games and emulation."],["video-tools","Video tools","play","Video editors, converters and utilities."],
 ["storage","Storage","archive","File storage and sharing resources."]
].map(([id,name,icon,desc])=>({id,name,icon,desc}));
// Catalogue provenance (not a claim of ownership or endorsement): FMHY public Markdown export, https://fmhy.net/other/backups.
const snapshot=window.OpenShelfFMHY;
const resources=snapshot.rows.map(([id,name,cat,url,tags,page])=>({
 id,name,cat,url,tags:tags.length?tags:["Directory"],page,
 access:"Not verified",region:"Unknown",featured:false
}));
const populated=new Set(resources.map(x=>x.cat));
const collections=[
 {id:"watch",name:"Watch & listen",desc:"Find places to watch and listen.",cats:["streaming","audio"]},
 {id:"create",name:"Make something",desc:"AI, design and video tools for creative projects.",cats:["ai","design","video-tools"]},
 {id:"learn",name:"Learn something",desc:"Courses, books and developer resources.",cats:["learning","reading","development"]},
 {id:"apps",name:"Set up your devices",desc:"Software, mobile apps and system tools.",cats:["downloads","mobile","desktop","system-tools"]}
].map(c=>({...c,ids:resources.filter(x=>c.cats.includes(x.cat)).map(x=>x.id)}));
return {categories:categories.filter(c=>populated.has(c.id)),resources,collections,imported:resources.length,sourceDate:snapshot.date};
})();
