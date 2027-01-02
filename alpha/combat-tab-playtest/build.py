"""Reproduce the navigation-only hotfix from the pinned alpha.3 source."""
from pathlib import Path
from hashlib import sha256
import json
here=Path(__file__).resolve().parent
parent=here.parent/'usability-playtest'/'index.html'
assert sha256(parent.read_bytes()).hexdigest()==(here/'parent.sha256').read_text().strip()
s=parent.read_text()
def edit(old,new):
    global s
    assert s.count(old)==1, (old[:80],s.count(old))
    s=s.replace(old,new,1)
edit("let tab='equipment',merchantTab=", "let tab='combat',merchantTab=")
edit('function setTab(v){tab=v;render();if(typeof window.matchMedia==="function"&&window.matchMedia("(max-width:1023px)").matches)document.getElementById("panel-"+v)?.scrollIntoView?.({block:"start",behavior:"auto"})}function focusCombat(){document.getElementById("combat")?.scrollIntoView?.({block:"start",behavior:"auto"})}', """function setTab(v){if(!['combat','equipment','merchant','relics','bestiary','journal','save'].includes(v))return;const changed=tab!==v;tab=v;render();if(changed)window.scrollTo?.(0,0)}function focusCombat(){setTab('combat')}""")
edit("const tabs=[['equipment','Equipment','Gear','⚔']", "const tabs=[['combat','Combat','Fight','⚡'],['equipment','Equipment','Gear','⚔']")
edit('<button class="fight-nav" aria-label="Combat" onclick="focusCombat()"><span class="nav-icon" aria-hidden="true">⚡</span><span>Fight</span></button>', '')
edit("function combatPanel(e){\n const advance=", """function combatPanel(e){
 if(tab!=='combat')return '<section class="combat-panel" id="combat" aria-label="Combat" hidden></section>';
 const advance=""")
edit('${combatPanel(e)}${uiNav()}<section id="panel-equipment"', '${uiNav()}${combatPanel(e)}<section id="panel-equipment"')
# Keep transaction feedback inside the selected noncombat panel, without pushing controls down.
edit('</section>`;patch(document.getElementById(\'app\'),template.content)}function checkUpdate()', '</section><div class="tab-feedback" role="status" ${tab===\'combat\'||tab===\'save\'||!notice?\'hidden\':\'\'}>${safe(notice)}</div>`;patch(document.getElementById(\'app\'),template.content)}function checkUpdate()')
edit('in the combat panel.', 'on the Combat tab.')
# Fix all exact release version strings (banner and game version constant).
assert s.count('0.5.0-alpha.3')==2
s=s.replace('0.5.0-alpha.3','0.5.0-alpha.4')
# Single active tab on all viewports. Keep toolbar height stable.
edit('</style>', (here/'combat-tab.css').read_text()+'\n</style>')
(here/'index.html').write_text(s)
