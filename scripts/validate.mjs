import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const html = readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) {
  throw new Error('Expected exactly one inline script, found ' + scripts.length);
}

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) {
  throw new Error('Duplicate HTML id values: ' + [...new Set(duplicates)].join(', '));
}

const requiredChecks = [
  ['stage-scaled passive drift', 'p.vx+=dx*.0000012*S.gravity*dt*60/p.mass'],
  ['obstacle escape resolution', 'if(d2<.0001)'],
  ['run-wide combo scoring', 'S.runScore+=gained'],
  ['run-wide high score', 'if(S.runScore>S.high)'],
  ['resize coordinate scaling', 'const sx=W/oldW,sy=H/oldH'],
  ['aimed pulse fallback', 'S.pointer?.x??W*.48'],
  ['damped particle collision response', 'const impulse=-(.55)*rel/sum'],
  ['swept field control', 'const t=len2>1?clamp(((p.x-a.x)*sx+(p.y-a.y)*sy)/len2,0,1):1'],
  ['single active pointer ownership', 'e.pointerId!==S.activePointerId'],
  ['pointer release ownership', 'e.pointerId!==S.activePointerId)return;S.drag=false;S.activePointerId=null'],
  ['1000 particle stress ceiling', 'S.particles.length<1000'],
  ['performance overlay toggle', "e.code==='F3'"],
  ['raw frame-time sampling', 'S.frameMs*.9+rawMs*.1'],
  ['repeatable particle load presets', 'const levels=[200,400,700,1000]'],
  ['load test keyboard shortcut', "e.code==='F4'" ],
  ['cached static background rendering', 'ctx.drawImage(bgCanvas,0,0,W,H)'],
  ['collision-free numeric spatial hash keys', 'const cell=13,offset=32768,stride=65536,grid=collisionGrid'],
  ['reusable collision grid buckets', 'for(const k of collisionActiveKeys)grid.get(k).length=0'],
  ['precomputed particle render colors', 'ctx.fillStyle=p.color'],
  ['static background rebuild on stage changes', 'rebuildBackground();seed(190+index*35)'],
  ['eight-stage campaign', "name:'최종 군집'"],
  ['five selectable pilots', 'data-pilot="guardian"'],
  ['pilot passive selection', 'function applyPilot()'],
  ['randomized upgrade draft', 'function renderUpgradeChoices()'],
  ['eight upgrade modules', "id:'drone'"],
  ['armored particle class', "type==='armored'"],
  ['charged particle class', "type==='charged'"],
  ['stage-specific current mechanics', 'cfg[S.stage].wind||0'],
  ['pilot active skill shortcut', "e.key.toLowerCase()==='q'"],
  ['pilot skill cooldown state', 'skillReadyAt:0'],
  ['navigator active skill', "S.skillMode==='navigator'?1.8:1"],
  ['guardian energy shield', "S.skillMode==='guardian'?.35:1"],
  ['collector vacuum skill', "S.skillMode==='collector'&&S.pointer"],
  ['pilot skill status display', "$('skillStatus').textContent"],
  ['touch pilot skill control', "$('skillBtn').addEventListener('click',activatePilotSkill)"],
  ['persistent research profile', "const profileKey='swarmShiftProfile'"],
  ['persistent research currency', 'profile.research++'],
  ['permanent capacitor upgrade', 'profile.levels.capacitor*10'],
  ['permanent magnetic upgrade', 'profile.levels.magnet*.05'],
  ['permanent generator upgrade', 'profile.levels.generator*.5'],
  ['pilot progression unlocks', 'profile.maxStage>=need'],
  ['achievement archive', "$('achievementList').textContent"],
  ['moving boss gate at key stages', '(index===3||index===7)'],
  ['boss gate particle collision', 'obstacleCollision(p,top);obstacleCollision(p,bottom)'],
  ['boss gate visual rendering', 'if(S.bossGate){const g=S.bossGate;ctx.save()'],
  ['safe profile integer normalization', 'const safeInt=(value,min,max,fallback)=>'],
  ['storage failure resilience', 'function saveProfile(){try{localStorage.setItem(profileKey,JSON.stringify(profile))}catch(e){}}'],
  ['pilot unlock text restoration', 'small.textContent=unlocked?small.dataset.baseText'],
  ['guardian completion unlock rule', "id==='guardian'?'캠페인 완주 시 해금'"],
  ['pilot unlock stage alignment', 'need={battery:2,surge:4,collector:6}'],
  ['pilot skill duration expiry', 'performance.now()/1000>=S.skillUntil'],
  ['boss gate responsive resize', 'S.bossGate.x=W*.755;S.bossGate.y=H*.5'],
  ['touch-accessible pulse action', "$('pulseBtn').addEventListener('click',pulse)"],
  ['touch-accessible pause action', "$('pauseBtn').addEventListener('click',pause)"],
  ['full initial permanent battery energy', 'S.maxEnergy=100+profile.levels.capacitor*10;S.energy=S.maxEnergy;'],
  ['cooldown disables pilot skill control', "$('skillBtn').disabled=!S.running||S.paused||skillLeft>0"],
  ['energy disables unavailable pulse control', "$('pulseBtn').disabled=!S.running||S.paused||S.energy<(S.selectedPilot==='surge'?22:28)"],
  ['charged particle oscillating drift', "if(p.type==='charged'){p.vy+=Math.sin(p.life*5+p.x*.018)*.018*dt*60"],
  ['armored particle field resistance', "typeFactor=p.type==='armored'?.58"],
  ['three shifting target lanes', 'S.laneIndex=(S.laneIndex+1+(S.stage%2))%3'],
  ['target lane score alignment', 'Math.abs(p.y-goalY)<58'],
  ['missed lane rejection and return', 'p.x=W*.82;p.vx=-Math.max(1.1,Math.abs(p.vx)*.72)'],
  ['active lane visual indicator', "ctx.fillText(active?'TARGET':'',W*.905,ly-42)"],
  ['target lane HUD indicator', "$('laneStatus').textContent"],
  ['combo chain reaction threshold', 'S.combo>=4&&S.chainTier<1'],
  ['overdrive chain reaction threshold', 'S.combo>=8&&S.chainTier<2'],
  ['chain reaction particle pull', 'const force=(1-d/radius)*(tier===1?5.5:8.5)/p.mass'],
  ['chain bonus score and energy reward', 'S.energy=Math.min(S.maxEnergy,S.energy+(tier===1?7:14))'],
  ['chain reaction visual callout', "text:tier===1?'CHAIN x4  +12':'OVERDRIVE x8  +28'"],
  ['combo tier reset after timeout', 'if(performance.now()/1000>S.comboUntil){S.combo=1;S.chainTier=0}'],
  ['chain reward HUD indicator', "$('chainStatus').textContent"],
];
for (const [label, snippet] of requiredChecks) {
  if (!html.includes(snippet)) {
    throw new Error('Missing gameplay invariant: ' + label);
  }
}

const tempFile = join(tmpdir(), 'swarm-shift-' + process.pid + '.js');
writeFileSync(tempFile, scripts[0][1]);
const result = spawnSync(process.execPath, ['--check', tempFile], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

console.log('Validation passed: JavaScript syntax, ' + ids.length + ' unique HTML ids, and ' + requiredChecks.length + ' gameplay invariants.');
