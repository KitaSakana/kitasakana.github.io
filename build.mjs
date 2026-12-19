import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const posts = readdirSync('posts').filter(file => file.endsWith('.md')).map(file => {
  const raw = readFileSync('posts/' + file, 'utf8').replace(/\r\n?/g,'\n').trim();
  const [heading, attributes, summary, ...lines] = raw.split('\n');
  const [date, cover, category, ...tags] = attributes.trim().split(/\s+/);
  const slug = file.slice(0,-3);
  const body = lines.join('\n').trim();
  if(!/^[a-z0-9-]+$/.test(slug) || !heading.startsWith('# ') ||
     !/^\d{4}-\d\d-\d\d$/.test(date) || !/^[1-7]$/.test(cover) ||
     !category || !tags.length || !summary || !body || body.split('```').length%2===0)
    throw Error('请检查文章格式：' + file);
  const minutes = Math.max(1, Math.ceil(body.length/300));
  return { slug, title:heading.slice(2), date, cover, category, tags, summary, minutes, body };
}).sort((a,b)=>b.date.localeCompare(a.date));
writeFileSync('dist/content.js', '// 由 build.mjs 从 posts 生成\nconst posts = '+JSON.stringify(posts,null,2)+';\n');
console.log('已生成 '+posts.length+' 篇文章');
