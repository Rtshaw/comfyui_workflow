import asyncio
from aiohttp import web
from server import PromptServer
from .image_bridge import use_output_image

@PromptServer.instance.routes.post('/vacation/studio/use_image')
async def select_image(request):
 try:return web.json_response(await asyncio.to_thread(use_output_image,await request.json()))
 except (OSError,ValueError,TypeError) as e:return web.json_response({'ok':False,'error':str(e)},status=400)
