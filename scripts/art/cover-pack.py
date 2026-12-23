# python3 cover-pack.py <PNG 資料夾> <輸出資料夾>：把封面 PNG 轉成 WebP
import sys, glob, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

src, dst = sys.argv[1:3]

def one(f):
    out = os.path.join(dst, os.path.basename(f)[:-4] + '.webp')
    Image.open(f).convert('RGB').save(out, quality=74, method=6)
    return os.path.getsize(out)

if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        sizes = list(ex.map(one, sorted(glob.glob(src + '/*.png'))))
    print(len(sizes), '張', sum(sizes) // 1024, 'KB，最大', max(sizes) // 1024, 'KB')
