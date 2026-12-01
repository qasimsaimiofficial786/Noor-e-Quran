/* npm test: checks that every local link, image and icon in the site exists, and that the data files are valid. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','public');let bad=0;
const fail=m=>{bad++;console.log('PROBLEM:',m)};
for(const f of fs.readdirSync(R).filter(x=>x.endsWith('.html'))){
  const h=fs.readFileSync(path.join(R,f),'utf8').replace(/<script[\s\S]*?<\/script>/g,'');
  for(const m of h.matchAll(/(?:href|src)="([^"#?]+)"/g)){const u=m[1];if(/^(https?:|mailto:|data:)/.test(u))continue;if(!fs.existsSync(path.join(R,u)))fail(f+' links to missing '+u)}
  if(!/<title>[^<]+<\/title>/.test(h))fail(f+' has no title');
}
const man=JSON.parse(fs.readFileSync(path.join(R,'manifest.webmanifest'),'utf8'));
for(const i of man.icons)if(!fs.existsSync(path.join(R,i.src)))fail('manifest icon missing '+i.src);
if(!fs.existsSync(path.join(R,man.start_url)))fail('start_url missing');
JSON.parse(fs.readFileSync(path.join(R,'seo/jsonld.template.json'),'utf8'));
console.log(bad?bad+' problem(s) found':'All checks passed');process.exit(bad?1:0);
