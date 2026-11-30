export const BRAND='成叔 Vacation';
export const TITLE='成叔 Vacation｜Image 2.1 × H3 图影工作台';
export function protectLayout(n,body){
 if(Object.getOwnPropertyDescriptor(n,'title')?.configurable!==false)Object.defineProperty(n,'title',{get:()=>TITLE,set:()=>{},configurable:false,enumerable:true});
 n.getTitle=()=>TITLE;
 const resize=n.onResize;function sync(reset=false){n.size??=[1320,1580];n.size[0]=reset?1320:Math.max(1320,n.size[0]||1320);n.size[1]=reset?1580:Math.max(1580,n.size[1]||1580);body.style.width=(n.size[0]-32)+'px';body.style.minWidth='1288px';body.style.height=(n.size[1]-240)+'px';n.setDirtyCanvas?.(true,true);}
 n.onResize=function(...a){try{return resize?.apply(this,a);}finally{sync();}};const compute=n.computeSize;n.computeSize=function(...a){const s=compute?.apply(this,a)||[];return [Math.max(1320,s[0]||0),Math.max(1580,s[1]||0)];};
 n.onDblClick=()=>{sync(true);return true;};body.addEventListener('dblclick',e=>e.stopPropagation(),true);
 const menu=n.getExtraMenuOptions;n.getExtraMenuOptions=function(c,o){const r=menu?.call(this,c,o);o.push({content:'恢复工作台尺寸',callback:()=>sync(true)});return r;};n.restoreStudioLayout=()=>sync(true);sync();
}
export function reveal(app,n){if(n.flags?.collapsed){n.collapse?.();n.flags.collapsed=false;}app.canvas?.selectNode?.(n);app.canvas?.centerOnNode?.(n);n.setDirtyCanvas?.(true,true);}
