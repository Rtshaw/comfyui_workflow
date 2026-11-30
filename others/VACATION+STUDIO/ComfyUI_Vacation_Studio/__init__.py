"""Four reference images, one original H3 engine, five optional LoRAs."""
import folder_paths
from .sizes import SIZES,PREVIEW_SIZES,ASPECTS,label,dimensions,frame_count
class VacationStudioPanel:
 @classmethod
 def INPUT_TYPES(cls):
  fields={
   'preview_size':([label(x) for x in PREVIEW_SIZES],{'default':'416×256'}),'preview_aspect':(list(ASPECTS),),
   'duration':('FLOAT',{'default':5,'min':1,'max':15,'step':0.1}),'quality_steps':('INT',{'default':20,'min':1,'max':60}),
   'preview_turbo':('BOOLEAN',{'default':False}),
   'native_size':([label(x) for x in SIZES],{'default':'1280×736'}),'native_aspect':(list(ASPECTS),),
   'native_duration':('FLOAT',{'default':5,'min':1,'max':15,'step':0.1}),'native_steps':('INT',{'default':20,'min':1,'max':60}),
   'native_turbo':('BOOLEAN',{'default':False}),
   'preview_seed':('INT',{'default':1086852921214826,'min':0,'max':9007199254740991}),
   'native_seed':('INT',{'default':42,'min':0,'max':9007199254740991}),'native_randomize':('BOOLEAN',{'default':True}),
   'image_2':('BOOLEAN',{'default':False}),'image_3':('BOOLEAN',{'default':False}),'image_4':('BOOLEAN',{'default':False}),
   'phase':(['image','preview','native'],),'image_randomize':('BOOLEAN',{'default':True})}
  return {'required':fields}
 RETURN_TYPES=('INT',)*8
 RETURN_NAMES=('preview_width', 'preview_height', 'preview_frames', 'preview_seed', 'native_width', 'native_height', 'native_frames', 'native_seed')
 FUNCTION='settings'
 CATEGORY='成叔Vacation/图影工作台'
 def settings(self,phase,preview_size,preview_aspect,duration,native_size,native_aspect,native_duration,preview_seed,native_seed,**kwargs):
  if phase not in ('image','preview','native'):raise ValueError('请选择预览或原生生成。')
  return (*dimensions(preview_size,preview_aspect,PREVIEW_SIZES),frame_count(duration),int(preview_seed),*dimensions(native_size,native_aspect),frame_count(native_duration),int(native_seed))

class VacationStudioLora:
 @classmethod
 def INPUT_TYPES(cls):return {'required':{'model':('MODEL',),'enabled':('BOOLEAN',{'default':False}),'lora_name':('STRING',{'default':''}),'strength':('FLOAT',{'default':1,'min':-5,'max':5,'step':0.05}),'kind':(['普通','加速'],),'active':('BOOLEAN',{'default':False})}}
 RETURN_TYPES=('MODEL',)
 FUNCTION='apply'
 CATEGORY='成叔Vacation/图影工作台'
 def apply(self,model,enabled,lora_name,strength,kind,active):
  if not enabled or not active or strength==0:return (model,)
  if not lora_name or not folder_paths.get_full_path('loras',lora_name):raise ValueError('请选择实际存在的LoRA文件，或关闭该槽位：'+lora_name)
  from nodes import LoraLoaderModelOnly
  return LoraLoaderModelOnly().load_lora_model_only(model,lora_name,strength)
from .image_bridge import VacationStudioSaveImage
from . import routes
NODE_CLASS_MAPPINGS={'VacationStudioPanel':VacationStudioPanel,'VacationStudioLora':VacationStudioLora,'VacationStudioSaveImage':VacationStudioSaveImage}
NODE_DISPLAY_NAME_MAPPINGS={'VacationStudioPanel':'成叔Vacation · Image 2.1 × H3 图影工作台','VacationStudioLora':'成叔Vacation · 空白LoRA控制器'}
WEB_DIRECTORY='./web'
