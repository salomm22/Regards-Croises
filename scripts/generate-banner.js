const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

(async ()=>{
  try{
    const src = path.join(process.cwd(),'src','assets','images','banniere.png');
    const out = path.join(process.cwd(),'src','assets','images','banniere-1920x300.png');
    if(!fs.existsSync(src)){
      console.error('Source banner not found:', src);
      process.exit(1);
    }
    await sharp(src).resize(1920,300,{fit:'cover',position:'centre'}).png({compressionLevel:8}).toFile(out);
    console.log('Generated:', out);
  }catch(e){
    console.error('Error generating banner:', e && e.message ? e.message : e);
    process.exit(1);
  }
})();