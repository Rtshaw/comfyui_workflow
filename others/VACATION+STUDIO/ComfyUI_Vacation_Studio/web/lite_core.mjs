export const SIZES=[[608,352],[736,416],[864,480],[960,544],[1056,608],[1152,640],[1216,672],[1280,736],[1344,768],[1376,768],[1504,832],[1664,928],[1824,1024],[1920,1088]];
export const PREVIEW_SIZES=[[416,256],[512,288],...SIZES];
export const label=([w,h])=>`${w}×${h}`;
export function dimensions(value,aspect,choices=SIZES){
 const size=choices.find(x=>label(x)===value);
 if(!size||!['16:9','9:16'].includes(aspect))throw Error('请选择有效的分辨率和比例。');
 return aspect==='9:16'?[size[1],size[0]]:[...size];
}
export const node=(g,r)=>{const n=g._nodes.find(n=>n.properties?.studioRole===r);if(!n)throw Error('缺少图影工作台节点：'+r);return n;};
export const get=(n,k)=>n.widgets?.find(w=>w.name===k)?.value;
export function put(n,k,v){const w=n.widgets?.find(w=>w.name===k);if(!w)throw Error('找不到参数：'+k+'，请安装完整图影工作台节点包。');w.value=v;}
export function configure(g,phase){
 if(phase==='image')return configureImage(g);
 if(!['preview','native'].includes(phase))throw Error('请选择预览或高清原生。');
 const p=node(g,'panel'),size=dimensions(get(p,phase+'_size'),get(p,phase+'_aspect'),phase==='preview'?PREVIEW_SIZES:SIZES);
 const fast=!!get(p,phase+'_turbo'),recipe=p.properties.studioTurbo||{steps:4,sampler:'euler',scheduler:'simple'};
 const steps=Number(fast?recipe.steps:get(p,phase==='preview'?'quality_steps':'native_steps'));
 if(!Number.isInteger(steps)||steps<1||steps>60)throw Error('采样步数须为1～60整数。');
 const seconds=Number(get(p,phase==='preview'?'duration':'native_duration'));if(!Number.isFinite(seconds)||seconds<1||seconds>15)throw Error('时长须在1～15秒。');
 let count=0,accel=0;const decisions=[];
 for(let i=1;i<=4;i++)if(i===1||get(p,'image_'+i)){
  if(!String(get(node(g,'image'+i),'image')||'').trim())throw Error('第'+i+'张参考图未选择，请上传或关闭。');count++;
 }
 for(let i=1;i<=5;i++){
  const n=node(g,'lora'+i),enabled=!!get(n,'enabled')&&Number(get(n,'strength'))!==0,accelerated=get(n,'kind')==='加速';
  if(enabled&&!String(get(n,'lora_name')||'').trim())throw Error('LoRA '+i+'已启用但未选择文件，请选择或关闭。');
  if(enabled&&accelerated)accel++;decisions.push([n,enabled&&(!accelerated||fast)]);
 }
 if(fast&&!accel)throw Error('加速模式需要至少一个已启用、用途设为加速的LoRA槽位。');
 const c=node(g,phase==='preview'?'condition':'native_condition');for(const r of ['condition','native_condition']){const target=node(g,r);for(let i=0;i<target.inputs.length;i++)if(target.inputs[i].name.startsWith('ref_images.')&&target.inputs[i].link!=null)target.disconnectInput(i);}
 for(const n of g._nodes){if(n.properties?.studioStage)n.mode=n.properties.studioStage===phase?0:2;if(n.properties?.studioFamily==='video')n.mode=0;}
 let ordinal=0;for(let i=1;i<=4;i++){
  const image=node(g,'image'+i),enabled=i===1||get(p,'image_'+i);image.mode=enabled?0:2;
  if(enabled){const idx=c.inputs.findIndex(x=>x.name==='ref_images.ref_image_'+ordinal);if(idx<0||!image.connect(0,c,idx))throw Error('参考图连接失败。');ordinal++;}
 }
 for(const [n,active] of decisions)put(n,'active',active);
 put(p,'phase',phase);put(node(g,phase+'_schedule'),'steps',steps);put(node(g,phase+'_schedule'),'denoise',1);put(node(g,phase+'_schedule'),'scheduler',fast?recipe.scheduler:'simple');
 put(node(g,phase+'_sampler'),'sampler_name',fast?recipe.sampler:'res_multistep');
 for(const name of ['preview','native'])node(g,name+'_save').mode=name===phase?0:2;
 put(node(g,phase+'_save'),'filename_prefix','VacationStudio/'+phase+'_'+size[0]+'x'+size[1]);g.setDirtyCanvas?.(true,true);
 return {phase,size,count,steps};
}
export function nextSeed(){if(globalThis.crypto?.getRandomValues){const v=new Uint32Array(2);globalThis.crypto.getRandomValues(v);return (v[0]&0x1fffff)*4294967296+v[1];}return Math.floor(Math.random()*9007199254740991);}

export function galleryKey(p){return p.properties.studioGalleryKey??=(globalThis.crypto?.randomUUID?.()||('studio_'+Date.now()+'_'+Math.random().toString(36).slice(2)));}
export function configureImage(g){
 const p=node(g,'panel'),text=node(g,'image_text'),latent=node(g,'image_latent'),sampler=node(g,'image_sampler');
 if(!String(get(text,'prompt')||'').trim())throw Error('请先填写图片提示词。');
 const width=Number(get(latent,'width')),height=Number(get(latent,'height')),count=Number(get(latent,'batch_size')),steps=Number(get(sampler,'steps'));
 if(![width,height].every(x=>Number.isInteger(x)&&x>=256&&x<=2048&&x%32===0))throw Error('图片宽高须为256～2048之间的32倍数。');
 if(!Number.isInteger(count)||count<1||count>4)throw Error('每次抽卡数量为1～4张。');
 if(!Number.isInteger(steps)||steps<1||steps>100)throw Error('图片步数须为1～100。');
 if(!Number.isFinite(Number(get(sampler,'cfg')))||Number(get(sampler,'cfg'))<1||Number(get(sampler,'cfg'))>20)throw Error('图片CFG须为1～20。');
 for(const r of ['condition','native_condition']){const c=node(g,r);for(let i=0;i<c.inputs.length;i++)if(c.inputs[i].name.startsWith('ref_images.')&&c.inputs[i].link!=null)c.disconnectInput(i);}
 for(const n of g._nodes){if(n.properties?.studioStage)n.mode=n.properties.studioStage==='image'?0:2;if(n.properties?.studioFamily==='video'||/^image[1-4]$/.test(n.properties?.studioRole||''))n.mode=2;}
 put(node(g,'image_save'),'gallery_key',galleryKey(p));put(p,'phase','image');g.setDirtyCanvas?.(true,true);return {phase:'image',size:[width,height],count,steps};
}
export function normalizeVideoNodes(g){for(const n of g._nodes){if(n.type!=='CreateVideo')continue;const c=n.widgets?.find(x=>x.name==='chroma_subsampling');if(c&&(c.value==null||c.value==='none'||Array.isArray(c.options?.values)&&!c.options.values.includes(c.value)))c.value=Array.isArray(c.options?.values)&&!c.options.values.includes('auto')?c.options.values[0]:'auto';}}
