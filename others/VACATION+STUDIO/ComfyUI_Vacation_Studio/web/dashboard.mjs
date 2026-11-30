import {createImagePanel} from './image_panel.mjs';
import {BRAND} from './studio_layout.mjs';
import {node,get,put,SIZES,PREVIEW_SIZES,dimensions,label as sizeLabel} from './lite_core.mjs';
const CSS=`
:host{display:block;width:100%;height:100%;overflow:hidden;overscroll-behavior:contain;color:#e6edf6;font:14px/1.45 "Microsoft YaHei","PingFang SC",system-ui,sans-serif;color-scheme:dark;box-sizing:border-box}
*{box-sizing:border-box}button,input,textarea,select{font:inherit}button,select,input[type=checkbox]{cursor:pointer}
.shell{background:#101823;border:1px solid #304155;border-radius:16px;overflow:hidden;height:100%;display:flex;flex-direction:column;padding:22px}
.content{overflow:auto;flex:1;min-height:0;padding-right:6px;scrollbar-gutter:stable}.hero{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}.brand{font-size:25px;font-weight:750;letter-spacing:.5px}.version{font-size:12px;border:1px solid #3d526c;border-radius:20px;padding:5px 12px;color:#a9bdd5}.sub{color:#91a5bc;font-size:13px;margin-top:4px}
.section{background:#172231;border:1px solid #2a3b50;border-radius:12px;padding:15px;margin-bottom:13px}.heading{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700;margin-bottom:12px}.num{width:24px;height:24px;border-radius:7px;display:inline-grid;place-items:center;background:#244a62;color:#8cdeef;font-size:12px}.hint{font-size:12px;color:#99adc4;font-weight:400;margin-left:auto}
.images{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.card{position:relative;background:#101925;border:1px solid #31445a;border-radius:9px;padding:10px;min-width:0}.card.off{border-style:dashed;opacity:.6}.cardhead{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;font-size:12px}.tag{color:#8cdeef}.thumb{height:72px;display:grid;place-items:center;background:#0c131d;border-radius:6px;overflow:hidden;color:#667d96;font-size:12px}.thumb img{width:100%;height:100%;object-fit:contain}.filename{color:#a5b7cb;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;height:20px;margin-top:6px}
.small{width:100%;padding:6px 10px;border:1px solid #3b536c;border-radius:6px;background:#22344a;color:#dce8f8;font-size:12px}.small:hover{background:#304864}.hidden{display:none!important}.prompt{height:90px;resize:vertical;min-height:80px;max-height:300px}.field,textarea,select,input[type=number],input[type=text]{color:#e3ebf5;background:#0f1824;border:1px solid #3b4d64;border-radius:7px;padding:8px 10px;outline:none;width:100%;min-width:0}textarea:focus,select:focus,input:focus{border-color:#65b3ce;box-shadow:0 0 0 2px #33809933}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.half{border-top:2px solid #55b7d0}.half.main{border-top-color:#bc9b6a}.half.native{border-top-color:#6cc7a4}.native .run{background:#85d4b5;color:#112d21}.half{display:flex;flex-direction:column}.half .run{margin-top:auto}.cardnote{color:#92a9bf;font-size:12px;min-height:34px;margin:7px 0 12px}.native .num{color:#9ae4c7;background:#264e41}.fieldrow{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}label.fieldlabel{display:block;color:#b3c2d4;font-size:12px}label.fieldlabel>span{display:block;margin-bottom:6px}.check{display:flex;align-items:center;gap:7px;color:#cfdaea;font-size:12px}.check input{accent-color:#69bfd2;width:15px;height:15px}.detailtext{font-size:12px;color:#96aac2;margin-top:9px}.run{border:0;border-radius:9px;font-size:15px;font-weight:750;padding:12px 14px;width:100%;margin-top:12px;color:#09202a;background:#73c9df}.main .run{background:#d6b47f;color:#2a1c0d}.run:disabled{opacity:.35;cursor:not-allowed}.link{background:none;border:0;color:#87b4dd;font-size:12px;padding:5px 0}.link:hover{color:#c3e5ff}.minirow{display:flex;justify-content:space-between;gap:8px;align-items:center}
.status{border:1px solid #37526a;background:#152a3a;border-radius:9px;padding:11px 13px;color:#b5d5e8;font-size:12px;margin-top:0;overflow-wrap:anywhere;min-height:42px}.status.error{background:#382126;border-color:#8a4e56;color:#f3b6bd}.status.done{background:#15352e;border-color:#396e5c;color:#a3ddc3}
details{background:#151e2b;border:1px solid #2b3a4e;border-radius:9px;padding:11px 13px;margin-bottom:12px}summary{cursor:pointer;font-weight:650;color:#acbfd6;font-size:13px}.lora{display:grid;grid-template-columns:100px minmax(0,1fr) 100px 110px;gap:10px;align-items:center;margin-top:10px}.lora select,.lora input{font-size:12px}.advanced{margin-top:12px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}.footer{color:#748ba5;font-size:11px;display:flex;justify-content:space-between;margin-top:12px}.statefile{font-size:11px;color:#829bb6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:7px;min-height:16px}
.image-settings{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px}.image-advanced{margin-top:12px}.gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;max-height:280px;overflow:auto;margin-top:10px}.candidate{background:#101925;border:2px solid #30465d;border-radius:8px;padding:5px;color:#9cbbd2;min-width:0}.candidate[aria-pressed=true]{border-color:#7cdbdc;background:#1e3b46}.candidate img{width:100%;height:110px;object-fit:contain;display:block}.candidate span{display:block;font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gallery-empty{grid-column:1/-1;color:#758ba4;text-align:center;padding:24px;background:#101925;border-radius:8px}.gallery-label{font-size:13px;color:#b2c9de}.use-row{display:grid;grid-template-columns:200px 1fr;gap:12px}.model-links{display:flex;flex-wrap:wrap;gap:8px 20px;margin:4px 0 14px}@media(max-width:650px){.shell{padding:12px}.images{gap:6px}.card{padding:6px}.heading .hint{display:none}.grid{gap:8px}.fieldrow{gap:6px}.brand{font-size:21px}.lora{grid-template-columns:95px minmax(0,1fr) 65px}}
`;

function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function action(text,fn,cls='small'){const b=el('button',cls,text);b.type='button';b.addEventListener('click',e=>{e.stopPropagation();fn();});return b;}
function imageURL(api,filename){const parts=String(filename||'').replaceAll('\\','/').split('/');const name=parts.pop();if(!name)return '';const query=new URLSearchParams({filename:name,subfolder:parts.join('/'),type:'input'});return (api.apiURL?.('/view')||'/view')+'?'+query;}

export function createDashboard({graph,panel,api,onRun,onFocus,onError}){
 const host=el('div');const root=host.attachShadow({mode:'open'});root.append(el('style',null,CSS));const shell=el('div','shell');root.append(shell);
 // Do not let canvas shortcuts consume typing, scrolling, or drag operations inside the form.
 for(const type of ['keydown','keyup','pointerdown','mousedown','wheel','dragover','drop'])host.addEventListener(type,e=>e.stopPropagation());
 const refs=[],controls=[];let uploading=0,busy=false,currentMessage='先抽图或上传参考图，再填写视频提示词。任务执行中可继续编辑并排队。',error=false;
 const role=r=>node(graph,r);const changed=()=>{graph.setDirtyCanvas?.(true,true);refresh();};
 const heading=(n,title,hint)=>{const h=el('div','heading');h.append(el('span','num',n),el('span',null,title));if(hint)h.append(el('span','hint',hint));return h;};
 const section=(n,title,hint)=>{const s=el('section','section');s.append(heading(n,title,hint));content.append(s);return s;};
 const hero=el('header','hero');const brand=el('div');brand.append(el('div','brand',BRAND),el('div','sub','Image 2.1 抽卡 · H3四图参考 · 低清预览 / 原生高清'));hero.append(brand,el('span','version','图影工作台 V1'));shell.append(hero);
 const content=el('main','content');shell.append(content);
 const imageUI=createImagePanel({section,field,checkbox,role,panel,api,onRun,onFocus,onError,onMessage:t=>{currentMessage=t;error=false;},onTransfer:delta=>{uploading+=delta;refresh();},changed,controls,refs,isLocked:()=>busy||uploading>0});

 function checkbox(text,target,key){const l=el('label','check'),c=el('input');c.type='checkbox';c.addEventListener('change',()=>{put(target,key,c.checked);changed();});l.append(c,document.createTextNode(text));refs.push(()=>c.checked=!!get(target,key));controls.push(c);return l;}
 function field(label,target,key,choices,options={}){const l=el('label','fieldlabel');l.append(el('span',null,label));let c;
  if(choices){c=el('select');for(const x of choices){const v=Array.isArray(x)?x[0]:x,t=Array.isArray(x)?x[1]:x;const o=el('option',null,t);o.value=v;c.append(o);}}
  else{c=el('input');c.type=options.text?'text':'number';Object.assign(c,options);}
  c.setAttribute('aria-label',label);
  c.addEventListener('change',()=>{const v=c.type==='number'?Number(c.value):c.value;if(c.type==='number'&&(!Number.isFinite(v)||!c.checkValidity())){refresh();return;}put(target,key,v);changed();});
  refs.push(()=>{if(document.activeElement!==host||root.activeElement!==c)c.value=get(target,key)??'';});controls.push(c);l.append(c);return l;
 }
 const imageSection=section('02','H3 · 上传 / 使用参考图片','最多4张 · 按启用顺序编号');const cards=el('div','images');imageSection.append(cards);
 for(let i=1;i<=4;i++){
  const image=role('image'+i),card=el('div','card'),head=el('div','cardhead'),tag=el('span','tag','参考图');
  head.append(tag,i===1?el('span','sub','必选'):checkbox('启用',panel,'image_'+i));card.append(head);
  const thumb=el('div','thumb'),img=el('img');img.alt='参考图片';img.addEventListener('error',()=>{img.classList.add('hidden');placeholder.textContent='未找到图片，请重新上传';placeholder.classList.remove('hidden');});thumb.append(img);const placeholder=el('span',null,'上传图片');thumb.append(placeholder);card.append(thumb);
  const filename=el('div','filename');card.append(filename);
  const picker=el('input','hidden');picker.type='file';picker.accept='image/*';
  const upload=action('选择图片',()=>picker.click());card.append(upload,picker);controls.push(upload);
  picker.addEventListener('change',async()=>{
   const file=picker.files?.[0];if(!file)return;uploading++;refresh();
   try{const body=new FormData();body.append('image',file);body.append('type','input');body.append('overwrite','false');const response=await api.fetchApi('/upload/image',{method:'POST',body});if(!response.ok)throw Error('图片上传失败：'+response.status);const data=await response.json();if(!data.name)throw Error('上传接口未返回图片文件名');const path=(data.subfolder?data.subfolder+'/':'')+data.name;const w=image.widgets?.find(w=>w.name==='image');if(Array.isArray(w?.options?.values)&&!w.options.values.includes(path))w.options.values.push(path);put(image,'image',path);await w?.callback?.(path);}
   catch(e){onError(e.message);}finally{uploading--;picker.value='';changed();}
  });
  refs.push(()=>{const name=get(image,'image')||'',enabled=i===1||!!get(panel,'image_'+i);card.classList.toggle('off',!enabled);let ordinal=1;for(let j=2;j<=i;j++)if(get(panel,'image_'+j))ordinal++;tag.textContent=enabled?'<Picture '+ordinal+'>':'未启用';filename.textContent=name||'尚未选择';filename.title=name;const url=imageURL(api,name);if(img.dataset.url!==url){img.dataset.url=url;img.classList.toggle('hidden',!url);if(url)img.src=url;}placeholder.classList.toggle('hidden',!!url&&!img.classList.contains('hidden'));});
  cards.append(card);
 }
 const promptSection=section('03','H3 · 视频提示词','写清人物动作、运镜、对白和声音');const prompt=el('textarea','prompt');prompt.value=get(role('prompt'),'value')||'';
 prompt.addEventListener('input',()=>{put(role('prompt'),'value',prompt.value);changed();});refs.push(()=>{if(root.activeElement!==prompt)prompt.value=get(role('prompt'),'value')||'';});controls.push(prompt);promptSection.append(prompt);
 function resolutionField(caption,kind,choices){
  const l=field(caption,panel,kind+'_size',choices.map(sizeLabel));
  const c=l.querySelector('select');
  refs.push(()=>{for(const o of c.options){const dims=dimensions(o.value,get(panel,kind+'_aspect'),choices);o.textContent=sizeLabel(dims);}});
  return l;
 }
 const settings=el('div','grid');content.append(settings);
 function aspectField(kind){return field('画面比例',panel,kind+'_aspect',[['16:9','横屏 · 16:9'],['9:16','竖屏 · 9:16']]);}
 const preview=el('section','section half');preview.append(heading('04','导演 · 低清预览'));
 const lowrow=el('div','fieldrow');lowrow.append(aspectField('preview'),resolutionField('预览分辨率','preview',PREVIEW_SIZES));
 const lowrow2=el('div','fieldrow');lowrow2.append(field('预览时长 / 秒',panel,'duration',null,{min:'1',max:'15',step:'0.1'}),field('预览采样步数',panel,'quality_steps',null,{min:'1',max:'60',step:'1'}));
 preview.append(lowrow,lowrow2,checkbox('预览使用加速 LoRA',panel,'preview_turbo'),el('div','cardnote','先用低清检查提示词、动作、人物与运镜。'));
 const previewRun=action('① 生成 / 重做预览',()=>onRun('preview'),'run');preview.append(previewRun,action('查看预览输出 →',()=>onFocus('preview_save'),'link'));settings.append(preview);

 const native=el('section','section half native');native.append(heading('05','原生高清'));
 const natrow=el('div','fieldrow');natrow.append(aspectField('native'),resolutionField('原生分辨率','native',SIZES));
 const natrow2=el('div','fieldrow');natrow2.append(field('原生时长 / 秒',panel,'native_duration',null,{min:'1',max:'15',step:'0.1'}),field('原生采样步数',panel,'native_steps',null,{min:'1',max:'60',step:'1'}));
 native.append(natrow,natrow2,checkbox('原生使用加速 LoRA',panel,'native_turbo'),el('div','cardnote','直接按目标尺寸完整生成；默认每次换种子，不读取预览。'));
 const nativeRun=action('② 原生高清 · 直接生成',()=>onRun('native'),'run');native.append(nativeRun,action('查看原生输出 →',()=>onFocus('native_save'),'link'));settings.append(native);
 const status=el('div','status');content.append(status);
 const detail=el('details');detail.open=true;detail.append(el('summary',null,'H3 专用 · 5个空白 LoRA 控制器 · 文件 / 强度 / 用途'));content.append(detail);
 const loraSelects=[];
 for(const [r,label] of Array.from({length:5},(_,i)=>['lora'+(i+1),'LoRA '+(i+1)])){
  const n=role(r),row=el('div','lora');row.append(checkbox(label,n,'enabled'));
  const list=el('select');const current=get(n,'lora_name')||'';const option=el('option',null,current||'选择 LoRA 文件');option.value=current;list.append(option);list.title=current;list.addEventListener('change',()=>{put(n,'lora_name',list.value);list.title=list.value;changed();});refs.push(()=>{const value=get(n,'lora_name')||'';if(!Array.from(list.options).some(o=>o.value===value)){const o=el('option',null,value);o.value=value;list.append(o);}list.value=value;});row.append(list);loraSelects.push(list);controls.push(list);
  row.append(field('强度',n,'strength',null,{min:'-5',max:'5',step:'0.05'}),field('用途',n,'kind',['普通','加速']));detail.append(row);
 }
 const detailText=el('div','detailtext','普通LoRA供两种模式共用；用途为加速的槽位，还需开启对应模式的加速开关。5槽默认关闭且留空。');detail.append(detailText);
 const refreshFiles=action('刷新本机 LoRA 文件列表',loadChoices,'link');detail.append(refreshFiles);controls.push(refreshFiles);
 const tuning=el('div','advanced');tuning.append(field('预览固定种子',panel,'preview_seed',null,{min:'0',max:'9007199254740991',step:'1'}));
 const turboSettings=panel.properties.studioTurbo||(panel.properties.studioTurbo={steps:4,sampler:'euler',scheduler:'simple'});
 function preference(label,key,options){const l=el('label','fieldlabel');l.append(el('span',null,label));const c=el(options?'select':'input');c.setAttribute('aria-label',label);if(options){for(const t of options){const o=el('option',null,t);o.value=t;c.append(o);}}else{c.type='number';c.min='1';c.max='60';c.step='1';}c.value=turboSettings[key];c.addEventListener('change',()=>{if(!options&&!c.checkValidity())return;turboSettings[key]=options?c.value:Number(c.value);changed();});refs.push(()=>{if(root.activeElement!==c)c.value=turboSettings[key];});l.append(c);controls.push(c);return {label:l,input:c};}
 const steps=preference('加速模式步数','steps');tuning.append(steps.label);const sample=preference('加速采样器','sampler',['euler','res_multistep']);tuning.append(sample.label);const scheduler=preference('加速调度器','scheduler',['simple','normal','beta']);tuning.append(scheduler.label);detail.append(tuning);
 const seeds=el('div','advanced');seeds.append(field('原生抽卡种子',panel,'native_seed',null,{min:'0',max:'9007199254740991',step:'1'}),checkbox('原生每次随机换种子',panel,'native_randomize'));detail.append(seeds);

 const links=el('div','model-links');for(const [r,t] of [['image_model','Image 2.1 主模型'],['image_clip','Image 2.1 文本编码器'],['image_vae','Image 2.1 VAE'],['model','H3 主模型'],['clip','H3 文本编码器'],['vae','H3 视频 VAE'],['audio','H3 音频 VAE']])links.append(action('定位 '+t,()=>onFocus(r),'link'));content.append(links);
 const footer=el('div','footer');footer.append(el('span',null,'预览与高清均为原生生成；高清重新采样。'),el('span',null,'成叔Vacation'));content.append(footer);
 function refresh(){for(const fn of refs)fn();const blocked=busy||uploading>0;for(const c of controls)c.disabled=blocked;previewRun.disabled=blocked;nativeRun.disabled=blocked;imageUI.refreshState(blocked);status.textContent=uploading?'正在上传，请稍候…':currentMessage;status.className='status'+(error?' error':'');}
 async function loadChoices(){
  try{const types=['LoraLoaderModelOnly','KSamplerSelect','BasicScheduler'];const results=await Promise.all(types.map(async t=>{const r=await api.fetchApi('/object_info/'+t);if(!r.ok)throw Error('读取节点定义失败');return r.json();}));
   const names=results[0].LoraLoaderModelOnly?.input?.required?.lora_name?.[0];if(!Array.isArray(names))throw Error('LoRA列表不可用');
   for(const list of loraSelects){const current=list.value;list.replaceChildren();for(const name of [...new Set([current,...names])]){const o=el('option',null,name||'请选择LoRA文件');o.value=name;list.append(o);}list.value=current;}
   for(const [choice,values,key] of [[sample,results[1].KSamplerSelect?.input?.required?.sampler_name?.[0],'sampler'],[scheduler,results[2].BasicScheduler?.input?.required?.scheduler?.[0],'scheduler']])if(Array.isArray(values)){choice.input.replaceChildren();for(const name of [...new Set([turboSettings[key],...values])]){const o=el('option',null,name);o.value=name;choice.input.append(o);}choice.input.value=turboSettings[key];}
   detailText.textContent='已读取本机 '+names.length+' 个 LoRA。加速文件更换后，请匹配步数、采样器及调度器。';
  }catch{detailText.textContent='暂未读取到本机文件列表，可点击刷新；也可在右侧原始 LoRA 节点直接填写文件名。';}
 }
 refresh();return {element:host,refresh,loadChoices,addCards:imageUI.addCards,setStatus(text,isError=false){currentMessage=text;error=isError;refresh();},setBusy(value){busy=value;refresh();}};
}
