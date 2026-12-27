// Build the portable version without touching the extension's MV3-safe external scripts.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const data=n=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,n)).toString('base64');
let html=read('index.html').replace('icons/48.png',data('icons/48.png')).replace('icons/48.png',data('icons/48.png'));
html=html.replace('audio/dew.mp3','data:audio/mpeg;base64,'+fs.readFileSync(path.join(dir,'audio','dew.mp3')).toString('base64'));
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>');
const sources=Object.fromEntries(['farm','hall','grove','arena'].map(k=>[k,data('art/'+k+'.png')]));
html=html.replace(/<script src="(\w+\.js)"><\/script>/g,(_,name)=>{
 let js=read(name);
 if(name==='game.js'){
   js=js.replace("img.src='art/'+name+'.png';",'img.src=('+JSON.stringify(sources)+')[name];');
 }
 new vm.Script(js);
 return '<script>\n'+js+'\n</script>';
});
if(/<script src=|<link rel="stylesheet"|<img src="(?!data:)|'art\/'\+name/.test(html))throw Error('Missing local asset');
fs.mkdirSync(path.join(dir,'dist'),{recursive:true});
fs.writeFileSync(path.join(dir,'dist','ouk-adventure-'+JSON.parse(read('manifest.json')).version+'.html'),html);
