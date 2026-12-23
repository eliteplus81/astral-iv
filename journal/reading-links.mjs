import { casePicture } from './print-art.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const esc = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function metadata(html, title, description, url) {
  return html.replace(/<title>.*?<\/title>/, () => '<title>'+esc(title)+' | Venus in Drafts</title>')
    .replace(/(<meta (?:name|property)="(og:title|og:description|description|og:url|twitter:title|twitter:description)" content=")[^"]*"/g,
      (_,prefix,key) => prefix + esc(key==='og:url' ? url : key.endsWith('title') ? title : description) + '"');
}

// Keep the exercise markup and the existing client behaviour, without the
// unrelated parent article, its navigation, or its save state.
function casePage(html, slug, title, back, url) {
  const start = html.indexOf('<details class="worked separate-case"');
  const end = html.indexOf('</details></div><details class="app-extra">',start);
  if(start<0 || end<0) throw Error('Missing case '+slug);
  const exercise = html
    .slice(start, end)
    .replace(/^[\s\S]*?<\/summary><a [^>]*>.*?<\/a>/, '')
    .replace(/<figure class="print prelude"><img[^>]*><figcaption>([\s\S]*?)<\/figcaption><\/figure>/g, '<p class="case-prelude-note">$1</p>');
  const description = exercise.match(/<p>([^<]+)<\/p>/)?.[1] || title;
  const main = `<main id="content" class="post-main case-reading"><article data-story="${slug}">
    <div class="post-body"><div class="case-heading"><a href="/casebook/#cases">${back}</a>
    <h1>${title}</h1><button type="button" hidden id="share">Copy link</button></div>
    ${casePicture(slug)}<div class="worked" id="case-study">${exercise}</div>
    <a class="return-library" href="/casebook/#cases">${back}</a></div></article></main>`;
  return metadata(html.replace(/<main [\s\S]*?<\/main>/,()=>main)
    .replace(/<link rel="canonical"[^>]+>/,'<link rel="canonical" href="'+url+'">')
    .replace(/<div class="credit-link">.*?<\/div>/,''),title,description,url);
}

export async function publishReadingLinks(output, staging, routes, origin) {
  const cases = JSON.parse(await readFile(new URL('./case-index.json',import.meta.url),'utf8'));
  const languages = ['pt-PT','pt-BR','fr','es'];
  const dictionaries = await Promise.all(languages.map(async l =>
    JSON.parse(await readFile(join(staging,'src/translations',l+'.json'),'utf8'))));
  const save = async (route,html) => {
    const dir = join(output,route);
    await mkdir(dir,{recursive:true});
    await writeFile(join(dir,'index.html'),html);
  };
  for (const [slug,row] of Object.entries(cases.topics)) {
    const route = '/casebook/'+slug+'/';
    const parent = await readFile(join(output,slug,'index.html'),'utf8');
    await save(route,casePage(parent,slug,row[0],cases.back[0],origin+route));
    routes.push(route);
  }
  // Crawlers do not execute the locale switch. Each copied link has its
  // own translated head, while the browser opens the same canonical reader.
  for (const route of routes) {
    const html = await readFile(join(output,route,'index.html'),'utf8');
    if (!html.includes('id="share"')) continue;
    const read = key => html.match(new RegExp('<meta property="og:'+key+'" content="([^"]*)"'))[1]
      .replaceAll('&amp;','&').replaceAll('&quot;','"').replace(/ \| Venus in Drafts$/,'');
    for (const [i,lang] of languages.entries()) {
      const dict = dictionaries[i];
      const title = dict[read('title')];
      const description = dict[read('description')];
      if (!title || !description) throw Error('Missing preview '+lang+route+' '+[!title&&read('title'),!description&&read('description')].filter(Boolean));
      const path = '/share/'+lang+route;
      const page = metadata(html,title,description,origin+path)
        .replace('<title>',()=>'<title data-source="'+esc(read('title'))+'">')
        .replace('<html lang="en"', '<html lang="'+lang+'" data-shared-language="'+lang+'"')
        .replace('</head>','<meta property="og:locale" content="'+({fr:'fr_FR',es:'es_ES'}[lang]||lang.replace('-','_'))+'"><meta name="robots" content="noindex"></head>');
      await save(path,page);
    }
  }
}
