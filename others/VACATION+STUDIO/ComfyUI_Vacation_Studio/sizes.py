"""Exact dimensions supplied by the user; portrait transposes the same grid."""
SIZES = (
    (608,352),(736,416),(864,480),(960,544),(1056,608),(1152,640),
    (1216,672),(1280,736),(1344,768),(1376,768),(1504,832),
    (1664,928),(1824,1024),(1920,1088),
)
PREVIEW_SIZES = ((416,256),(512,288)) + SIZES
ASPECTS = ('16:9','9:16')

def label(size):
    return f'{size[0]}×{size[1]}'

def dimensions(value, aspect, choices=SIZES):
    if aspect not in ASPECTS:
        raise ValueError('请选择16:9横屏或9:16竖屏。')
    valid={label(size):size for size in choices}
    if value not in valid:
        raise ValueError('请选择列表中的分辨率。')
    w,h=valid[value]
    return (h,w) if aspect=='9:16' else (w,h)

def frame_count(seconds):
    n=max(5,round(float(seconds)*24))
    return n+(5-n%17)%17
