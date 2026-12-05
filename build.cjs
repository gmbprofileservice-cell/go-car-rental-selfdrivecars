const fs=require('node:fs'); const path=require('node:path');
const root=__dirname, dist=path.join(root,'dist');
fs.rmSync(dist,{recursive:true,force:true}); fs.mkdirSync(dist,{recursive:true});
for(const f of ['style.css','script.js','robots.txt','images','gallery','sitemap.xml']){const p=path.join(root,f);if(fs.existsSync(p))fs.cpSync(p,path.join(dist,f),{recursive:true});}
const dir=path.join(root,'gallery');
const files=fs.readdirSync(dir,{withFileTypes:true}).filter(f=>f.isFile()&&/\.(jpe?g|png|webp|avif|gif)$/i.test(f.name)&&!f.name.startsWith('.')).map(f=>f.name).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(files.length){const cards=files.map((name,i)=>{const alt=esc('Go Car Rental Hyderabad – '+name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' '));return `<button type="button" class="gallery-photo" aria-label="View gallery photo ${i+1}"><img src="gallery/${encodeURIComponent(name)}" alt="${alt}" width="768" height="512" loading="lazy" decoding="async"></button>`}).join('');html=html.replace(/(<div class="gallery" id="gallery-grid">)[\s\S]*?(<\/div>)/,(_,a,b)=>a+cards+b).replace(/<p id="gallery-note">[\s\S]*?<\/p>/,'<p id="gallery-note">Explore photos shared by Go Car Rental.</p>');}
fs.writeFileSync(path.join(dist,'index.html'),html);console.log(`Static build complete: ${files.length} original gallery photos.`);
