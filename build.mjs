import fs from "node:fs"
const read=p=>fs.readFileSync(p,'utf8')
const result=await Bun.build({entrypoints:[process.argv[2]||'game.js'],minify:true,target:'browser'})
if(!result.success)throw result.logs
const code=await result.outputs[0].text()
const licenses=['node_modules/three/LICENSE','node_modules/cannon-es/LICENSE','FONT-LICENSE'].map(read).join('\n')
const page=read('page.html').replace('FONTDATA',fs.readFileSync('display.ttf').toString('base64')).replace('LICENSES',()=>licenses).replace('APPJS',()=>code.replaceAll('</script','<\\/script'))
fs.writeFileSync(process.argv[3]||'index.html',page)
