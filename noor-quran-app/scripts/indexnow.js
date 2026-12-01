#!/usr/bin/env node
/* After deploying (and after set-domain.js), run:  npm run indexnow
   Tells Bing, Yandex, Seznam and other IndexNow partners that your pages changed. Needs Node 18 or newer. */
const path=require('path');process.chdir(path.join(__dirname,'..','public'));
const fs=require('fs');const c=JSON.parse(fs.readFileSync('indexnow.json','utf8'));
fetch('https://api.indexnow.org/IndexNow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify(c)})
 .then(r=>console.log('IndexNow answered:',r.status,r.status===200||r.status===202?'(accepted)':'(check the key file is live at '+c.keyLocation+')'))
 .catch(e=>console.error('Could not reach IndexNow:',e.message));
