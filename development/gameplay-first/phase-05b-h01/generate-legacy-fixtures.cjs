const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
// Usage: node generate-legacy-fixtures.cjs /path/to/extracted/archive/history
const dir=process.argv[2];if(!dir)throw Error('Supply extracted archive history directory');
let fixtures=[];
for(const file of fs.readdirSync(dir).filter(f=>/^Everforge_v0\.1(?:\.1)?\.html$|^Everforge_v0\.2\.1_reconstructed\.html$/.test(f)).sort()){
 const bytes=fs.readFileSync(dir+'/'+file),src=bytes.toString().split('<script>')[1].split('</script>')[0];
 const ctx=vm.createContext({localStorage:{getItem:()=>null,setItem:()=>{}},document:{addEventListener:()=>{},getElementById:()=>({innerHTML:''})},setInterval:()=>{},window:{addEventListener:()=>{}},console});
 vm.runInContext(src.replace(/}render\(\);(?=setInterval|catchup)/, '}render=()=>{};render();'),ctx);
 vm.runInContext('render=()=>{}; let seed=789;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}; if(typeof choose==="function")choose("Sword");s.running=true;for(let j=0;j<400;j++)tick(.2);s.running=false; if(!s.enemy)spawn();save();',ctx);
 let save=JSON.parse(vm.runInContext('JSON.stringify(s)',ctx));
 if(save.savedAt!==undefined)save.savedAt=1700000000000;
 fixtures.push({source:file,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),save});
 console.log(file,save.version,save.kills,save.enemy.name);
}
fs.writeFileSync(__dirname+'/legacy-fixtures.json',JSON.stringify(fixtures,null,2)+'\n');
