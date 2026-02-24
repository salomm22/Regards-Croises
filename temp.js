const fs=require('fs');
const p='c:\\Users\\SaloméNocqs\\Downloads\\Perso\\Site\\src\\_includes\\post.njk';
let text=fs.readFileSync(p,'utf8');
const snippet = `
  <!-- Disqus comments start -->
  <div id="disqus_thread"></div>
  <script>
    var disqus_config = function () {
      this.page.url = '{{ page.url | url }}';
      this.page.identifier = '{{ page.fileSlug }}';
    };
    (function() {
      var d = document, s = d.createElement('script');
      s.src = 'https://YOUR_DISQUS_SHORTNAME.disqus.com/embed.js';
      s.setAttribute('data-timestamp', +new Date());
      (d.head || d.body).appendChild(s);
    })();
  </script>
  <noscript>Please enable JavaScript to view the comments powered by Disqus.</noscript>
  <!-- Disqus comments end -->
`;
const replaced = text.replace(/(<div class="post-body">[\s\S]*?<\/div>\r?\n)/, `$1${snippet}`);
fs.writeFileSync(p,replaced,'utf8');
console.log('insertion done');
