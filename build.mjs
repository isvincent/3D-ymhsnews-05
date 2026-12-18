import {build} from 'esbuild'
import {readFileSync, mkdirSync, copyFileSync, writeFileSync} from 'node:fs'
const src='node_modules/@fontsource/noto-serif-tc/'
const glyphs=Array.from('楊梅高中新聞時光膠囊年份總覽校史剪報典藏統計使用說明檔案室員未來操作指南')
mkdirSync('public/fonts',{recursive:true})
const css=readFileSync(src+'700.css','utf8').split('}').filter(rule=>{
  const ranges=Array.from(rule.matchAll(/U\+([\dA-F]+)(?:-([\dA-F]+))?/gi))
  return ranges.some(([,a,b])=>glyphs.some(ch=>ch.codePointAt(0)>=parseInt(a,16)&&ch.codePointAt(0)<=parseInt(b||a,16)))
}).map(rule=>rule.replace(/src:.+?files\/(.*?\.woff2).+?;/,(_,file)=>{
  copyFileSync(src+'files/'+file,'public/fonts/'+file)
  return 'src:url(fonts/'+file+') format("woff2");'
})+'}').join('\n')
writeFileSync('public/fonts.css',css)
copyFileSync(src+'LICENSE','public/fonts/LICENSE')
copyFileSync('node_modules/three/LICENSE','public/THREE-LICENSE.txt')
await build({entryPoints:['src/app.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:'public/app.js'})
await import('./precache.mjs')
