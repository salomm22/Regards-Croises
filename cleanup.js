const fs=require('fs');
const p='c:\\Users\\SaloméNocqs\\Downloads\\Perso\\Site\\src\\_includes\\post.njk';
let t=fs.readFileSync(p,'utf8');
let replaced=t.replace(/(<!-- Disqus comments start -->[\s\S]*?<!-- Disqus comments end -->)(\r?\n\s*)(<!-- Disqus comments start -->[\s\S]*?<!-- Disqus comments end -->)/, '$1$2');
fs.writeFileSync(p,replaced,'utf8');
console.log('duplicates cleaned');
