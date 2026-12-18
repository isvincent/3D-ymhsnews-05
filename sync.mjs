import {readFile, writeFile, rename} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const root='13BCUSDr706Oahv922mA8EaUQfSoAPxsb'
const file=new URL('./public/catalog.js',import.meta.url)
const key=process.env.DRIVE_API_KEY
async function children(id){
  if(!/^[\w-]+$/.test(id)) throw Error('Invalid folder')
  if(key){
    let entries=[], pageToken
    do{
      const params=new URLSearchParams({key,q:"'"+id+"' in parents and trashed=false",fields:'nextPageToken,files(id,name,mimeType)',pageSize:'1000',...(pageToken?{pageToken}:{})})
      const r=await fetch('https://www.googleapis.com/drive/v3/files?'+params,{signal:AbortSignal.timeout(15000)})
      if(!r.ok) throw Error('Drive API '+r.status)
      const page=await r.json()
      entries.push(...page.files.map(f=>[f.name,f.id,f.mimeType]))
      pageToken=page.nextPageToken
    }while(pageToken)
    return entries
  }
  // Public folder view, without a service key. Never execute embedded scripts.
  const res=await fetch('https://drive.google.com/drive/folders/'+id+'?hl=zh-TW',{signal:AbortSignal.timeout(15000)})
  const raw=(await res.text()).match(/_DRIVE_ivd'\]\s*=\s*'((?:\\.|[^'\\])*)'/)?.[1]
  if(!res.ok||!raw) throw Error('無法讀取公開資料夾 '+id)
  const decoded=raw.replace(/\\(x[\da-f]{2}|u[\da-f]{4}|[\\/'])/gi,(_,s)=>s.length===1?s:String.fromCharCode(parseInt(s.slice(1),16)))
  const [items,token]=JSON.parse(decoded)
  if(token && typeof token==='string') console.warn(id,'可能有更多頁，請設定 DRIVE_API_KEY 讀取完整清單')
  return (items||[]).map(row=>[row[2],row[0],row[3]])
}
export async function update(){
  const old=JSON.parse((await readFile(file,'utf8')).replace(/^window\.catalog\s*=\s*/,'').trim().replace(/;$/,''))
  const data=key?{}:structuredClone(old)
  const folders=(await children(root)).filter(([name,,type])=>/^\d{4}年?$/.test(name)&&type?.endsWith('.folder'))
  if(!folders.length) throw Error('找不到年度資料夾')
  for(let i=0;i<folders.length;i+=3){
    await Promise.all(folders.slice(i,i+3).map(async ([name,id])=>{
      const y=parseInt(name)
      const next=(await children(id)).filter(([title,id])=>/\.(pdf|png|jpe?g)$/i.test(title)&&/^[\w-]+$/.test(id))
      if(!key&&next.length>=50)console.warn(y,'請用 DRIVE_API_KEY 確保列出所有頁面')
      const files=new Map((data[y]||[]).map(([t,id])=>[id,t]))
      for(const [t,id] of next)files.set(id,t)
      data[y]=Array.from(files,([id,t])=>[t,id])
    }))
  }
  const count=Object.values(data).flat().length
  if(!count)throw Error('清單是空的，保留原索引')
  const tmp=new URL('./public/catalog.tmp',import.meta.url)
  await writeFile(tmp,'window.catalog = '+JSON.stringify(data,null,1)+';\n')
  await rename(tmp,file)
  console.log('索引更新完成',Object.keys(data).length,'年',count,'份剪報')
  return data
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await update()
