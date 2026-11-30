import {app} from '../../scripts/app.js';
import {api} from '../../scripts/api.js';
import {node,get,put,configure,nextSeed,galleryKey,normalizeVideoNodes} from './lite_core.mjs';
import {createDashboard} from './dashboard.mjs';
import {protectLayout,reveal} from './studio_layout.mjs';
let submitting=false;const boards=new WeakMap(),mounts=new WeakMap(),jobs=new Map();
const names={image:'Image 2.1抽卡',preview:'低清预览',native:'原生高清'};
function queueIds(q){const a=q.Running??q.queue_running,b=q.Pending??q.queue_pending;if(!Array.isArray(a)||!Array.isArray(b))throw Error('无法读取任务队列。');return [...a,...b].map(x=>Array.isArray(x)?x[1]:x?.id??x?.prompt_id).filter(x=>x!=null).map(String);}
function status(p,t,error=false){boards.get(p)?.setStatus(t,error);}
async function run(p,phase){
 if(submitting)return;submitting=true;boards.get(p)?.setBusy(true);
 try{
  let before;try{before=new Set(queueIds(await api.getQueue()));}catch{}
  if(phase==='native'&&get(p,'native_randomize'))put(p,'native_seed',nextSeed());
  if(phase==='image'&&get(p,'image_randomize'))put(node(app.graph,'image_sampler'),'seed',nextSeed());
  normalizeVideoNodes(app.graph);const prepared=configure(app.graph,phase);
  const accepted=await app.queuePrompt(0,1);if(accepted===false)throw Error('ComfyUI拒绝提交，请查看原生节点报错。');
  if(before){try{const added=queueIds(await api.getQueue()).filter(id=>!before.has(id));if(added.length===1)jobs.set(added[0],{p,phase});}catch{}}
  status(p,names[phase]+'已入队 · '+prepared.size.join('×')+' · '+prepared.steps+'步。可以继续编辑并排队。');
 }catch(e){status(p,e.message,true);}finally{submitting=false;boards.get(p)?.setBusy(false);}
}
function finish(e,error){const job=jobs.get(String(e?.prompt_id));if(!job)return;jobs.delete(String(e.prompt_id));status(job.p,error||names[job.phase]+'完成，请查看对应输出。',!!error);}
app.registerExtension({name:'Vacation.Image21.H3.Studio.V1',
 nodeCreated(n){if(n.type!=='VacationStudioPanel'&&n.comfyClass!=='VacationStudioPanel')return;for(const w of n.widgets||[]){w.type='converted-widget';w.computeSize=()=>[0,-4];}const m=document.createElement('div');m.style.height='1340px';const w=n.addDOMWidget('vacation_studio','VACATION_STUDIO',m,{serialize:false,hideOnZoom:false,getMinHeight:()=>1340});w.computeSize=()=>[1320,1340];mounts.set(n,m);protectLayout(n,m);},
 afterConfigureGraph(){const p=app.graph?._nodes.find(n=>n.properties?.studioRole==='panel');if(!p)return;const m=mounts.get(p);if(!m)return;p.restoreStudioLayout?.();galleryKey(p);normalizeVideoNodes(app.graph);put(node(app.graph,'image_save'),'gallery_key',galleryKey(p));const b=createDashboard({graph:app.graph,panel:p,api,onRun:phase=>run(p,phase),onFocus:r=>reveal(app,node(app.graph,r)),onError:t=>status(p,t,true)});boards.set(p,b);m.replaceChildren(b.element);b.loadChoices();},
 setup(){
  api.addEventListener('executed',e=>{const p=app.graph?._nodes.find(n=>n.properties?.studioRole==='panel'),out=e.detail?.output;if(!p||out?.vacation_studio_key?.[0]!==p.properties.studioGalleryKey)return;if(Array.isArray(out.images))boards.get(p)?.addCards(out.images);});
  api.addEventListener('execution_success',e=>finish(e.detail));api.addEventListener('execution_error',e=>finish(e.detail,e.detail?.exception_message||'运行失败，请查看后台。'));api.addEventListener('execution_interrupted',e=>finish(e.detail,'任务已停止。'));
 }
});
