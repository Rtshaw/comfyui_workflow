"""Save normal PNG cards and explicitly copy a selected output into a unique input file."""
from pathlib import Path
import re,shutil,uuid
import folder_paths

def use_output_image(data):
 if not isinstance(data,dict) or data.get('type','output')!='output':raise ValueError('请选择本机输出的候选图片。')
 filename=data.get('filename','');subfolder=data.get('subfolder','')
 if not isinstance(filename,str) or not filename or Path(filename).name!=filename or '/' in filename or '\\' in filename:raise ValueError('图片文件名无效。')
 if not isinstance(subfolder,str):raise ValueError('图片目录无效。')
 root=Path(folder_paths.get_output_directory()).resolve();source=(root/subfolder/filename).resolve()
 try:source.relative_to(root)
 except ValueError:raise ValueError('只能使用当前ComfyUI输出目录内的图片。')
 if source.suffix.lower() not in ('.png','.jpg','.jpeg','.webp') or not source.is_file():raise FileNotFoundError('候选图片已不存在或格式不支持，请重新生成或上传。')
 from PIL import Image
 with Image.open(source) as im:im.verify()
 target_dir=Path(folder_paths.get_input_directory())/'VacationStudio';target_dir.mkdir(parents=True,exist_ok=True)
 target=target_dir/('ref_'+uuid.uuid4().hex+source.suffix.lower());shutil.copyfile(source,target)
 return {'ok':True,'name':'VacationStudio/'+target.name,'source':{'filename':filename,'subfolder':subfolder,'type':'output'}}

class VacationStudioSaveImage:
 @classmethod
 def INPUT_TYPES(cls):return {'required':{'images':('IMAGE',),'filename_prefix':('STRING',{'default':'VacationStudio/cards'}),'gallery_key':('STRING',{'default':''})},'hidden':{'prompt':'PROMPT','extra_pnginfo':'EXTRA_PNGINFO'}}
 RETURN_TYPES=()
 FUNCTION='save'
 OUTPUT_NODE=True
 CATEGORY='成叔Vacation/图影工作台'
 @classmethod
 def IS_CHANGED(cls,**kwargs):return float('nan')
 def save(self,images,filename_prefix,gallery_key,prompt=None,extra_pnginfo=None):
  if not re.fullmatch(r'[A-Za-z0-9_-]{16,100}',gallery_key or ''):raise ValueError('请从图影工作台的生成图片按钮提交。')
  from nodes import SaveImage
  result=SaveImage().save_images(images,filename_prefix,prompt,extra_pnginfo)
  result.setdefault('ui',{})['vacation_studio_key']=[gallery_key]
  return result
