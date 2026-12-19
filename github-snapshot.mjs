// Build-time backup. No access token is needed and pages stay readable without the APIs.
import { readFileSync,writeFileSync } from 'node:fs';
const dest = new URL('./dist/github-data.js',import.meta.url);
const prefix='window.kitaGithubData=';
const data = {};
try { Object.assign(data, JSON.parse(readFileSync(dest,'utf8').slice(prefix.length).trim().replace(/;$/, ''))); } catch {}
const user='KitaSakana';
async function get(url){
  const response=await fetch(url,{signal:AbortSignal.timeout(14000),headers:{'Accept-Language':'en-US'}});
  if(!response.ok)throw new Error('GitHub '+response.status);
  return response;
}
async function calendar(){
  const html=await (await get('https://github.com/users/'+user+'/contributions')).text();
  const counts=new Map();
  for(const [,id,count] of html.matchAll(/<tool-tip [^>]*for="(contribution-day-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g)){
    counts.set(id,count==='No'?0:Number(count.replaceAll(',','')));
  }
  const days=[];
  for(const [tag] of html.matchAll(/<td [^>]*data-date="[^"]+"[^>]*>/g)){
    const date=tag.match(/data-date="([\d-]+)"/)?.[1];
    const level=tag.match(/data-level="([0-4])"/)?.[1];
    const id=tag.match(/id="([^"]+)"/)?.[1];
    if(date && level && counts.has(id))days.push([date,counts.get(id),Number(level)]);
  }
  days.sort((a,b)=>a[0].localeCompare(b[0]));
  if(days.length<360)throw Error('GitHub calendar is incomplete');
  data.days=days;
  console.log(days.length+' days, '+days.reduce((sum,d)=>sum+d[1],0)+' contributions to '+days.at(-1)[0]);
}
async function projects(){
  const repos=await (await get('https://api.github.com/users/'+user+'/repos?sort=pushed&per_page=100')).json();
  data.projects=repos.filter(r=>!r.fork).slice(0,6).map(r=>[r.name,r.description,r.language,r.stargazers_count,r.pushed_at]);
  data.updated=Date.now();
  console.log(data.projects.map(r=>r[0]));
}
for(const r of await Promise.allSettled([calendar(),projects()]))if(r.status==='rejected')console.warn('Keeping saved GitHub data:',r.reason.message,r.reason.cause?.code||'');
writeFileSync(dest,prefix+JSON.stringify(data)+';\n');
