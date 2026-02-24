// Resize and crop banner to 1920x300 using sharp
const fs = require('fs');
const path = require('path');

(async function(){
  try{
    const sharp = require('sharp');
    const src = path.join(__dirname, '..', 'src', 'assets', 'images', 'banniere.png');
    const out = path.join(__dirname, '..', 'src', 'assets', 'images', 'banniere-1920x300.png');
    if(!fs.existsSync(src)){
      console.error('Source banner not found:', src);
      process.exit(1);
    }
    await sharp(src)
      .resize(1920, 300, { fit: 'cover', position: 'centre' })
      .png({ quality: 90 })
      .toFile(out);
    console.log('Banner resized:', out);
  } catch(err){
    console.error('Failed to run sharp:', err.message || err);
    process.exit(2);
  }
})();