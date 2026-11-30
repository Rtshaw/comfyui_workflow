import {get,put} from './lite_core.mjs';
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function descriptor(x){return x&&typeof x.filename==='string'&&x.filename&&!/[\\/]/.test(x.filename)&&typeof x.subfolder==='string'&&x.type==='output'?{filename:x.filename,subfolder:x.subfolder,type:'output'}:null;}
const key=x=>JSON.stringify([x.type,x.subfolder,x.filename]);
export function createImagePanel({section,field,checkbox,role,panel,api,onRun,onFocus,onError,onMessage,onTransfer,changed,controls,refs,isLocked}){
 const area=section('01','Image 2.1 · 图片抽卡','先抽图 → 点选候选图 → 放入 H3 参考位');
 const title=make('label','fieldlabel');title.append(make('span',null,'图片提示词'));
 const prompt=make('textarea','prompt');prompt.setAttribute('aria-label','图片提示词');prompt.value=get(role('image_text'),'prompt')||'';
 prompt.addEventListener('input',()=>{put(role('image_text'),'prompt',prompt.value);changed();});refs.push(()=>{if(prompt.getRootNode().activeElement!==prompt)prompt.value=get(role('image_text'),'prompt')||'';});controls.push(prompt);title.append(prompt);area.append(title);
 const row=make('div','image-settings');row.append(field('图片宽度',role('image_latent'),'width',null,{min:'256',max:'2048',step:'32'}),field('图片高度',role('image_latent'),'height',null,{min:'256',max:'2048',step:'32'}),field('每次抽卡 / 张',role('image_latent'),'batch_size',null,{min:'1',max:'4',step:'1'}),field('采样步数',role('image_sampler'),'steps',null,{min:'1',max:'100',step:'1'}));area.append(row);
 const run=make('button','run','① Image 2.1 · 生成 / 重新抽卡');run.type='button';run.addEventListener('click',()=>onRun('image'));controls.push(run);area.append(run);
 const advanced=make('details','image-advanced');advanced.append(make('summary',null,'图片采样设置 · 种子 / CFG / 负面提示词'));
 const params=make('div','advanced');params.append(field('抽卡种子',role('image_sampler'),'seed',null,{min:'0',max:'9007199254740991',step:'1'}),field('CFG',role('image_sampler'),'cfg',null,{min:'1',max:'20',step:'0.1'}),checkbox('每次抽卡随机换种子',panel,'image_randomize'));advanced.append(params);
 const neg=make('textarea','prompt');neg.setAttribute('aria-label','图片负面提示词');neg.style.height='64px';neg.addEventListener('input',()=>{put(role('image_text'),'negative_prompt',neg.value);changed();});refs.push(()=>{if(neg.getRootNode().activeElement!==neg)neg.value=get(role('image_text'),'negative_prompt')||'';});controls.push(neg);const negLabel=make('label','fieldlabel');negLabel.append(make('span',null,'图片负面提示词（可留空）'),neg);advanced.append(negLabel);
 const focus=make('button','link','定位 Image 2.1 模型与采样节点 →');focus.type='button';focus.addEventListener('click',()=>onFocus('image_model'));advanced.append(focus);area.append(advanced);
 const galleryTitle=make('div','minirow');galleryTitle.append(make('span','gallery-label','候选图 · 点选后放入参考位'),make('span','detailtext','保留最近24张'));area.append(galleryTitle);
 const gallery=make('div','gallery');gallery.setAttribute('aria-label','抽卡候选图');area.append(gallery);
 let entries=(Array.isArray(panel.properties.studioGallery)?panel.properties.studioGallery:[]).map(descriptor).filter(Boolean).slice(-24),selected=null;
 const selection=make('div','cardnote','尚未选择候选图。也可在下方直接上传图片。');area.append(selection);
 const useRow=make('div','use-row'),slot=make('select');slot.setAttribute('aria-label','使用选图的H3参考位');for(let i=1;i<=4;i++){const o=make('option',null,'H3 参考位 '+i);o.value=String(i);slot.append(o);}controls.push(slot);
 const use=make('button','small','使用选图 → H3 参考位');use.type='button';controls.push(use);useRow.append(slot,use);area.append(useRow);
 use.addEventListener('click',async()=>{
  if(!selected||isLocked())return;const pick=selected,index=Number(slot.value);onTransfer(1);
  try{const response=await api.fetchApi('/vacation/studio/use_image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pick)});const data=await response.json();if(!response.ok||!data.ok||!data.name)throw Error(data.error||'选图放入参考位失败：'+response.status);
   const image=role('image'+index),w=image.widgets?.find(w=>w.name==='image');if(Array.isArray(w?.options?.values)&&!w.options.values.includes(data.name))w.options.values.push(data.name);put(image,'image',data.name);await w?.callback?.(data.name);if(index>1)put(panel,'image_'+index,true);onMessage('已将选图放入 H3 参考位 '+index+'。填写视频提示词，再生成预览或高清。');
  }catch(e){onError(e.message);}finally{onTransfer(-1);changed();}
 });
 function render(){gallery.replaceChildren();if(!entries.length){gallery.append(make('div','gallery-empty','尚无候选图片，生成后会显示在这里。'));return;}
  for(const item of entries){const b=make('button','candidate');b.type='button';b.title=item.filename;b.setAttribute('aria-label','选择候选图 '+item.filename);b.setAttribute('aria-pressed',String(selected&&key(selected)===key(item)));const img=make('img');img.alt=item.filename;img.loading='lazy';img.src=(api.apiURL?.('/view')||'/view')+'?'+new URLSearchParams(item);b.append(img,make('span',null,item.filename));b.addEventListener('click',()=>{if(isLocked())return;selected=item;selection.textContent='已选：'+item.filename;render();refreshState(isLocked());});gallery.append(b);}
 }
 function refreshState(blocked){use.disabled=blocked||!selected;for(const b of gallery.querySelectorAll('button'))b.disabled=blocked;}
 function addCards(records){const fresh=records.map(x=>descriptor({...x,subfolder:x.subfolder??'',type:x.type??'output'})).filter(Boolean);if(!fresh.length)return;const map=new Map(entries.map(x=>[key(x),x]));for(const x of fresh)map.set(key(x),x);entries=[...map.values()].slice(-24);panel.properties.studioGallery=entries;render();refreshState(isLocked());onMessage('抽卡图片已保存。请点选候选图，再放入 H3 参考位。');changed();}
 render();return {addCards,refreshState};
}
