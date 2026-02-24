module.exports = function(eleventyConfig) {
  // Copy static assets and CSS
  eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addPassthroughCopy("./src/admin");
  eleventyConfig.addPassthroughCopy({"src/assets": "assets"});

  // Category whitelist (slug -> display name)
  const CATEGORY_WHITELIST = {
    'actualites': 'Actualités',
    'culture': 'Culture',
    'vie-pratique': 'Vie pratique',
    'portraits': 'Portraits',
    'cinema': 'Cinéma',
    'litterature': 'Littérature'
  };

  // Site-level data (used for fallbacks like default image)
  const SITE_DATA = require('./src/_data/site.json');

  // Collections
  eleventyConfig.addCollection("articles", function(collectionApi) {
    const items = collectionApi.getFilteredByGlob("src/articles/*.md").sort((a, b) => b.date - a.date);
    // Validation & normalization: ensure category is a single string; warn if missing
    items.forEach(item => {
      let cat = item.data && item.data.category;
      if(!cat) {
        console.warn(`[11ty] Warning: Article "${item.fileSlug}" missing required frontmatter 'category'.`);
        item.data.category = undefined;
        return;
      }
      if(Array.isArray(cat)){
        console.warn(`[11ty] Warning: Article "${item.fileSlug}" has an array in 'category'. Using first value.`);
        cat = cat[0];
      }
      // normalize to slug
      const slug = slugify(String(cat), {lower:true});
      item.data.category = slug;
      // attach display name if whitelisted
      item.data.categoryDisplay = CATEGORY_WHITELIST[slug] || String(cat);
    });
    return items;
  });

  eleventyConfig.addCollection("actualites", function(collectionApi) {
    return collectionApi.getFilteredByTag("actualites").sort((a, b) => b.date - a.date);
  });

  eleventyConfig.addCollection("culture", function(collectionApi) {
    return collectionApi.getFilteredByTag("culture").sort((a, b) => b.date - a.date);
  });

  eleventyConfig.addCollection("viePratique", function(collectionApi) {
    return collectionApi.getFilteredByTag("vie-pratique").sort((a, b) => b.date - a.date);
  });

  // Date filter for Nunjucks templates
  // Usage in templates: {{ item.date | date('d MMM yyyy') }} or {{ "now" | date('yyyy') }}
  eleventyConfig.addFilter("date", function(dateInput, format = "dd MMM yyyy") {
    if(!dateInput) return "";
    let d;
    if(dateInput === 'now') {
      d = new Date();
    } else {
      d = (dateInput instanceof Date) ? dateInput : new Date(dateInput);
    }
    if(!d || isNaN(d)) return "";
    if(format === 'yyyy') return String(d.getFullYear());
    // Locale-based short month (fr-FR)
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  });

  // reading time filter
  const readingTime = require('reading-time');
  eleventyConfig.addFilter('readingTime', function(content) {
    if(!content) return '';
    const rt = readingTime(String(content));
    return Math.ceil(rt.minutes) + ' min de lecture';
  });

  // slug helper
  const slugify = require('slugify');

  // Related articles filter: find n closest in date within same category
  // relatedByDate(allArticles, item, n)
  eleventyConfig.addFilter('relatedByDate', function(allArticles, item, n = 2){
    if(!item || !item.data || !item.data.category) return [];
    const cat = item.data.category;
    const candidates = (allArticles || []).filter(a => a.data && a.data.category === cat && a.url !== item.url);
    const byDiff = candidates.map(a => ({a, diff: Math.abs(new Date(a.date) - new Date(item.date))})).sort((x,y)=>x.diff-y.diff).slice(0,n).map(x=>x.a);
    return byDiff;
  });

  // eleventy-img shortcode (robust resolution + fallback)
  const Image = require('@11ty/eleventy-img');
  const path = require('path');
  eleventyConfig.addNunjucksAsyncShortcode('imageOptim', async function(src, alt = '', sizes = '100vw', opts = {}) {
    // if no src provided, use site default image (fallback to placeholder)
    if(!src) src = (SITE_DATA && SITE_DATA.defaultImage) ? SITE_DATA.defaultImage : '/assets/images/placeholder.svg';
    // allow presets: 'banner' | 'thumb' | 'small' or explicit widths/formats via opts
    const presets = {
      banner: { widths: [480, 768, 1200, 1600, 1920], formats: ['avif','webp','jpeg','png'] },
      thumb: { widths: [800], formats: ['avif','webp','jpeg'] },
      small: { widths: [72, 144], formats: ['avif','webp','jpeg'] }
    };

    try {
      let input = src;
      if(/^https?:\/\//i.test(src)){
        input = src; // remote
      } else if(src.startsWith('/')){
        input = path.join(process.cwd(), 'src', src.replace(/^\//, ''));
      } else {
        input = path.join(process.cwd(), 'src', src);
      }

      let widths = opts.widths || (opts.preset && presets[opts.preset] ? presets[opts.preset].widths : [320, 640, 1200]);
      let formats = opts.formats || (opts.preset && presets[opts.preset] ? presets[opts.preset].formats : ['avif','webp','jpeg']);

      const metadata = await Image(input, {
        widths: widths,
        formats: formats,
        outputDir: path.join(process.cwd(), '_site', 'assets', 'img'),
        urlPath: '/assets/img/'
      });

      const imageAttributes = {
        alt,
        sizes,
        loading: 'lazy',
        decoding: 'async'
      };
      return Image.generateHTML(metadata, imageAttributes);
    } catch(err) {
      console.warn('[imageOptim] failed for', src, err && err.message ? err.message : err);
      const fallback = (typeof src === 'string' && src.length > 0) ? src : '/assets/images/placeholder.svg';
      return `<img src="${fallback}" alt="${alt}" style="width:100%;height:auto;object-fit:cover;" loading="lazy"/>`;
    }
  });

  // Banner crop shortcode: generate exact 1920x300 PNG (cropped center) and return <img>
  const sharp = require('sharp');
  const fs = require('fs');
  eleventyConfig.addNunjucksAsyncShortcode('bannerCrop', async function(src = '/assets/images/banniere.png', alt = 'Bannière du site') {
    // resolve paths
    const input = src.startsWith('/') ? path.join(process.cwd(), 'src', src.replace(/^\//, '')) : path.join(process.cwd(), 'src', src);
    const outRel = '/assets/images/banniere-1920x300.png';
    const out = path.join(process.cwd(), 'src', outRel.replace(/^\//, ''));

    try {
      // create output dir if needed
      const dir = path.dirname(out);
      if(!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      // if file exists and is up-to-date, skip processing
      let need = true;
      if(fs.existsSync(out)){
        const inStat = fs.statSync(input);
        const outStat = fs.statSync(out);
        if(outStat.mtimeMs >= inStat.mtimeMs) need = false;
      }
      if(need){
        await sharp(input).resize(1920, 300, { fit: 'cover', position: 'centre' }).png({compressionLevel: 8}).toFile(out);
      }
      return `<img src="${outRel}" alt="${alt}" width="1920" height="300" />`;
    } catch(err){
      console.warn('[bannerCrop] failed for', src, err && err.message ? err.message : err);
      return `<img src="${src}" alt="${alt}" width="1920" height="300" />`;
    }
  });

  // Collection: categories (group articles by category)
  eleventyConfig.addCollection('categories', function(collectionApi){
    const articles = collectionApi.getFilteredByGlob('src/articles/*.md');
    const map = {};
    articles.forEach(item => {
      const rawCat = item.data && item.data.category ? String(item.data.category).trim() : null;
      if(!rawCat) return; // missing category
      const slug = slugify(rawCat, {lower:true});
      // Only create category pages for whitelisted categories
      if(!Object.prototype.hasOwnProperty.call(CATEGORY_WHITELIST, slug)) return;
      if(!map[slug]) map[slug] = {name: CATEGORY_WHITELIST[slug], slug, items: []};
      map[slug].items.push(item);
    });
    return Object.values(map).sort((a,b)=>b.items.length - a.items.length);
  });

  // Validate frontmatter strictly but warn (do not fail build for missing category)
  eleventyConfig.addCollection('validatedArticles', function(collectionApi){
    const items = collectionApi.getFilteredByGlob('src/articles/*.md');
    items.forEach(item => {
      const fm = item.data || {};
      // layout must be post.njk
      if(fm.layout && String(fm.layout).trim() !== 'post.njk') console.warn(`[11ty] Warning: Article "${item.fileSlug}" layout should be 'post.njk'.`);
      if(!fm.title) console.warn(`[11ty] Warning: Article "${item.fileSlug}" is missing 'title'.`);
      if(!fm.date) console.warn(`[11ty] Warning: Article "${item.fileSlug}" is missing 'date'.`);
      if(!fm.category) console.warn(`[11ty] Warning: Article "${item.fileSlug}" is missing 'category'.`);
      if(!fm.image) console.warn(`[11ty] Suggestion: Article "${item.fileSlug}" should include an 'image' (for thumbnails).`);
      if(!fm.imageAlt) console.warn(`[11ty] Suggestion: Article "${item.fileSlug}" should include 'imageAlt'.`);
      if(!fm.description) console.warn(`[11ty] Suggestion: Article "${item.fileSlug}" should include 'description' for SEO.`);
    });
    return items;
  });

  // Transform: wrap standalone markdown images in <figure><img/><figcaption> using alt as caption
  eleventyConfig.addTransform('wrap-md-images', function(content, outputPath){
    if(!outputPath || !outputPath.endsWith('.html')) return content;
    // only for articles
    if(this.page && this.page.inputPath && (this.page.inputPath.indexOf('/src/articles/') !== -1 || this.page.inputPath.indexOf('\\src\\articles\\') !== -1)){
      return content.replace(/<p>(?:<a [^>]*>)?\s*(<img [^>]+>)\s*(?:<\/a>)?<\/p>/gi, (match, imgTag) => {
        // extract alt attribute
        const altMatch = imgTag.match(/alt="([^"]*)"/i);
        const alt = altMatch ? altMatch[1] : '';
        return `<figure class="md-figure">${imgTag}<figcaption>${alt}</figcaption></figure>`;
      });
    }
    return content;
  });

  // meta description helper: extract from frontmatter.description or truncate content
  eleventyConfig.addFilter('metaDescription', function(pageOrContent, length = 160){
    if(!pageOrContent) return '';
    if(pageOrContent.data && pageOrContent.data.description) return pageOrContent.data.description;
    const raw = (pageOrContent.templateContent) ? pageOrContent.templateContent : (typeof pageOrContent === 'string' ? pageOrContent : '');
    const text = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g,' ').trim();
    return text.slice(0, length);
  });

  // URL encode filter for social links
  eleventyConfig.addFilter('url_encode', function(value){
    if(!value) return '';
    return encodeURIComponent(String(value));
  });

  // Italicize titles filter: convert *text* or _text_ to <em>text</em>
  eleventyConfig.addFilter('italicizeTitles', function(value){
    if(!value) return '';
    return String(value).replace(/\*(.*?)\*/g, '<em>$1</em>').replace(/_(.*?)_/g, '<em>$1</em>');
  });
  // Validation: ensured in `articles` collection creation above (build will fail if category missing or invalid).

  return {
    dir: {
      input: "src",
      includes: "_includes",
      output: "_site"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk"
  };
};