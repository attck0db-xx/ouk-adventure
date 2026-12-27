const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('Manifest V3 points at packaged files with no host permissions',()=>{
 const m=JSON.parse(read('manifest.json'));assert.equal(m.manifest_version,3);
 assert(!m.host_permissions&&!m.permissions);assert(read(m.background.service_worker));
 for(let img of Object.values(m.icons))assert(read(img));
 for(const [,file] of read('index.html').matchAll(/(?:src|href)="([^"]+)"/g)){
   assert(!file.startsWith('http'));assert(read(file));
 }
});
test('click creates an extension tab or refocuses a running one',async()=>{
 for(let existing of [true,false]){
  let action,created,focused;
  const chrome={action:{onClicked:{addListener:f=>action=f}},runtime:{getURL:n=>'chrome-extension://test/'+n,getContexts:async()=>existing?[{tabId:1,windowId:5}]:[]},tabs:{update:async id=>focused=id,create:async d=>created=d.url},windows:{update:async()=>{}}};
  vm.runInNewContext(read('launch.js'),{chrome});await action();
  assert.equal(created,existing?undefined:'chrome-extension://test/index.html');assert.equal(focused,existing?1:undefined)
 }
});
