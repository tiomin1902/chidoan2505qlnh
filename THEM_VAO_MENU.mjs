import fs from 'node:fs';
const file=process.argv.slice(2).find(a=>!a.startsWith('--'))||'index.html';const s=fs.readFileSync(file,'utf8');const tag='<script src="./sacmau-entry.js?v=1.0.0" defer></script>';
if(process.argv.includes('--rollback')){fs.writeFileSync(file,s.replace(tag,''));console.log('Removed Sac Mau entry');process.exit()}
if(s.includes('sacmau-entry.js')){console.log('Already integrated');process.exit()}
const re=/<script\s+src="\.\/gamehub-v41\.js(?:\?[^"]*)?"\s+defer><\/script>/g;
if([...s.matchAll(re)].length!==1){console.error('Không tìm thấy đúng một gamehub-v41; không sửa index.');process.exit(1)}
fs.copyFileSync(file,file+'.backup-sacmau-'+Date.now());fs.writeFileSync(file,s.replace(re,m=>m+tag));console.log('Added Sac Mau entry; backup created');
