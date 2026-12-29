const fs=require('fs'),cp=require('child_process'),path=require('path'),root=__dirname;
const files={Sword:'exec-21d03829-7b4c-4bfc-8d36-51a08bc2e034.png',Hammer:'exec-4487a547-e2a8-4700-943a-d92d92083b0a.png',Bracelet:'exec-9927fc2c-f4c1-4e60-b49d-75cc3fd1c858.png'};
const nodes=JSON.parse(fs.readFileSync(path.join(root,'weapon-map.json')));
const run=(...a)=>cp.execFileSync('magick',a,{encoding:'utf8'});
for(const n of nodes){
 const r=n.grade===0?0:['Smash','Beast','Exorcism'].indexOf(n.identity)+1,c=n.grade===0?0:n.grade-1;
 const x=Math.round(c*1254/4),y=Math.round(r*1254/4),w=Math.round((c+1)*1254/4)-x,h=Math.round((r+1)*1254/4)-y;
 const master=path.join(root,n.master),game=path.join(root,n.asset);
 for(const p of [master,game])fs.mkdirSync(path.dirname(p),{recursive:true});
 run(path.join(root,'../../generated_images',files[n.family]),'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-channel','A','-level','85%,97%','+channel','-background','none','-gravity','center','-extent','320x320',master);
 run(master,'-resize','256x256','-define','webp:lossless=true','-quality','90',game);
 const stat=run(game,'-alpha','extract','-format','%[fx:mean] %[fx:minima] %[fx:maxima]','info:').trim().split(' ').map(Number);
 if(!(stat[0]>.06&&stat[0]<.8&&stat[1]===0&&stat[2]>.9))throw Error(n.id+' bad alpha '+stat);
 console.log(n.id,stat[0].toFixed(3),fs.statSync(game).size);
}
