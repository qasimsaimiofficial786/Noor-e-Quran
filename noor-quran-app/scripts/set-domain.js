#!/usr/bin/env node
/* Run once you know your address:  npm run seo -- https://your-domain.com
   It adds canonical and social tags, the JSON-LD data, sitemap.xml, robots.txt and an IndexNow key.
   It is safe to run again: it replaces what it wrote before. */
const path=require('path');process.chdir(path.join(__dirname,'..','public'));
const fs=require('fs'),crypto=require('crypto');
const site=(process.argv[2]||'').replace(/\/+$/,'');
if(!/^https:\/\/[^\s\/]+$/.test(site)){console.error('Usage: npm run seo -- https://your-domain.com   (https, no path)');process.exit(1)}
const today=new Date().toISOString().slice(0,10);
const pages=[['index.html','/',1.0,'weekly'],['about.html','/about.html',0.6,'monthly'],['privacy.html','/privacy.html',0.3,'yearly'],['terms.html','/terms.html',0.3,'yearly'],['share.html','/share.html',0.5,'monthly'],['contact.html','/contact.html',0.4,'yearly']];
const esc=s=>s.replace(/&(?!amp;|lt;|gt;|quot;)/g,'&amp;').replace(/"/g,'&quot;');
for(const [file,path] of pages){
  let h=fs.readFileSync(file,'utf8');
  h=h.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->\n?/,'');
  h=h.replace(/<meta property="og:(?:image|url|site_name|title|description|type)"[^>]*>/g,'').replace(/<meta name="twitter:[^"]*"[^>]*>/g,'');
  const title=(h.match(/<title>([\s\S]*?)<\/title>/)||[])[1]||'Noor al-Quran';
  const desc=(h.match(/<meta name="description" content="([^"]*)"/)||[])[1]||'';
  let b='<!-- seo:start -->\n<link rel="canonical" href="'+site+path+'">\n<meta property="og:type" content="website"><meta property="og:site_name" content="Noor al-Quran"><meta property="og:url" content="'+site+path+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+desc+'"><meta property="og:image" content="'+site+'/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+desc+'"><meta name="twitter:image" content="'+site+'/og-image.png">\n';
  if(file==='index.html'){const ld=fs.readFileSync('seo/jsonld.template.json','utf8').split('__SITE__').join(site);JSON.parse(ld);b+='<script type="application/ld+json">'+JSON.stringify(JSON.parse(ld))+'</script>\n'}
  b+='<!-- seo:end -->\n';
  h=h.replace('</head>',b+'</head>');fs.writeFileSync(file,h);
}
const url=p=>'  <url>\n    <loc>'+site+p[1]+'</loc>\n    <lastmod>'+today+'</lastmod>\n    <changefreq>'+p[3]+'</changefreq>\n    <priority>'+p[2].toFixed(1)+'</priority>\n  </url>';
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(url).join('\n')+'\n</urlset>\n');
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\nDisallow: /offline.html\nDisallow: /404.html\n\nSitemap: '+site+'/sitemap.xml\n');
let cfg={};try{cfg=JSON.parse(fs.readFileSync('indexnow.json','utf8'))}catch(e){}
const key=cfg.key||crypto.randomBytes(16).toString('hex');
fs.writeFileSync(key+'.txt',key);
fs.writeFileSync('indexnow.json',JSON.stringify({host:site.replace('https://',''),key,keyLocation:site+'/'+key+'.txt',urlList:pages.map(p=>site+p[1])},null,1));
console.log('Done for '+site+'\n- canonical, social tags and JSON-LD added\n- sitemap.xml and robots.txt written\n- IndexNow key file: '+key+'.txt\nNext: deploy, then run "npm run indexnow" to notify Bing, Yandex and others.');
