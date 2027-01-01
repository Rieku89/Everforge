// Preview only; no equipment creation, reward or collection progress hooks.
let showAccessoryCatalog=false, accessoryTier=1, accessoryCategory='ring', accessoryOpen=null;
function toggleAccessoryCatalog(){showAccessoryCatalog=!showAccessoryCatalog;render()}
function filterAccessoryCatalog(t,c){if(![1,2,3].includes(t)||!['ring','amulet','cloak','talisman','brooch'].includes(c))return;accessoryTier=t;accessoryCategory=c;accessoryOpen=null;render()}
function inspectAccessory(id){if(!AccessoryCatalog.entries.some(x=>x.id===id))return;accessoryOpen=accessoryOpen===id?null:id;render()}
function accessoryCatalogUI(){
 const heading='<div class="entry"><div><b>Accessory designs</b><small>54 future designs · Ring I only in gameplay</small></div><button onclick="toggleAccessoryCatalog()">'+(showAccessoryCatalog?'Hide':'Browse')+'</button></div>';
 if(!showAccessoryCatalog)return heading;
 const tabs=[1,2,3].map(t=>'<button '+(t===accessoryTier?'disabled ':'')+'onclick="filterAccessoryCatalog('+t+',accessoryCategory)">Tier '+['','I','II','III'][t]+'</button>').join('');
 const types=['ring','amulet','cloak','talisman','brooch'].map(c=>'<button '+(c===accessoryCategory?'disabled ':'')+'onclick="filterAccessoryCatalog(accessoryTier,\''+c+'\')">'+safe(c)+'</button>').join('');
 const rows=AccessoryCatalog.entries.filter(x=>x.generation===accessoryTier&&x.category===accessoryCategory).map(x=>'<div class="entry"><div><b>'+safe(x.displayName)+'</b><small>'+safe(x.purpose)+'</small>'+(accessoryOpen===x.id?'<small>'+safe(x.designDetails.join(' · '))+'</small><small>Signature: '+safe(x.signature.displayName)+' · proposed source class: '+safe(x.signature.sourceClass)+'</small><small>Design only — not obtainable; no recipe or numeric effect assigned.</small>':'')+'</div><button onclick="inspectAccessory(\''+x.id+'\')">'+(accessoryOpen===x.id?'Close':'Inspect')+'</button></div>').join('');
 return heading+'<div class="entry"><small>Design archive only. Ring I: actual lifetime floor 20; Copper Ring remains 100 gold at the merchant. Other slots are reserved.</small></div><div class="actions">'+tabs+'</div><div class="actions">'+types+'</div>'+rows;
}
