const fs=require('node:fs'); const path=require('node:path');
const root=__dirname, dist=path.join(root,'dist');
fs.rmSync(dist,{recursive:true,force:true}); fs.mkdirSync(dist,{recursive:true});
for(const f of ['style.css','script.js','robots.txt','images','gallery','sitemap.xml']){const p=path.join(root,f);if(fs.existsSync(p))fs.cpSync(p,path.join(dist,f),{recursive:true});}
const dir=path.join(root,'gallery');
fs.mkdirSync(dir,{recursive:true});
const files=fs.readdirSync(dir,{withFileTypes:true}).filter(f=>f.isFile()&&/\.(jpe?g|png|webp|avif|gif)$/i.test(f.name)&&!f.name.startsWith('.')).map(f=>f.name).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(files.length){const cards=files.map((name,i)=>{const alt=esc('Go Car Rental Hyderabad – '+name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' '));return `<button type="button" class="gallery-photo" aria-label="View gallery photo ${i+1}"><img src="gallery/${encodeURIComponent(name)}" alt="${alt}" width="768" height="512" loading="lazy" decoding="async"></button>`}).join('');html=html.replace(/(<div class="gallery" id="gallery-grid">)[\s\S]*?(<\/div>)/,(_,a,b)=>a+cards+b).replace(/<p id="gallery-note">[\s\S]*?<\/p>/,'<p id="gallery-note">Explore photos shared by Go Car Rental.</p>');}

// Editable SEO settings: generated into static HTML at build time.
const seo=JSON.parse(fs.readFileSync(path.join(root,'seo-config.json'),'utf8'));
const url=new URL(seo.siteUrl);
if(url.protocol!=='https:' || url.pathname!=='/' || url.search || url.hash) throw Error('siteUrl must be the HTTPS homepage URL');
const canonical=url.href;
const social=new URL(seo.socialImage,canonical).href;
for(const key of ['title','description','googleVerification','socialImage']) if(typeof seo[key]!=='string') throw Error('Invalid SEO field: '+key);
html=html.replace(/<title>[\s\S]*?<\/title>/,()=>`<title>${esc(seo.title)}</title>`)
.replace(/<meta name="description"[^>]*>/,()=>`<meta name="description" content="${esc(seo.description)}">`)
.replace(/<meta property="og:title"[^>]*>/,()=>`<meta property="og:title" content="${esc(seo.title)}">`)
.replace(/<meta property="og:description"[^>]*>/,()=>`<meta property="og:description" content="${esc(seo.description)}">`)
.replace('<!-- Add canonical, og:url and Google verification after publishing. -->',()=>`<link rel="canonical" href="${esc(canonical)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(social)}"><meta name="twitter:card" content="summary_large_image">${seo.googleVerification.trim()?`<meta name="google-site-verification" content="${esc(seo.googleVerification.trim())}">`:''}`)
.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,(_,a,b,c)=>{const data=JSON.parse(b);data.url=canonical;data.image=social;return a+JSON.stringify(data).replace(/</g,'\\u003c')+c;});
fs.writeFileSync(path.join(dist,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(canonical)}</loc></url></urlset>\n`);
fs.writeFileSync(path.join(dist,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${canonical}sitemap.xml\n`);

fs.writeFileSync(path.join(dist,'index.html'),html);console.log(`Static build complete: ${files.length} original gallery photos.`);
