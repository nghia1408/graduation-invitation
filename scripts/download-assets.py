"""Download the demo photographs; never extracts personal assets from the reference video."""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen, Request
from PIL import Image
from io import BytesIO
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = [(7973123, 'portraits/graduate.webp'), (7972750, 'memories/friends.webp'),
          (7972760, 'gallery/together.webp'), (7973205, 'gallery/celebration.webp')]

def fetch(item):
    number, path = item
    url = f'https://images.pexels.com/photos/{number}/pexels-photo-{number}.jpeg?auto=compress&cs=tinysrgb&w=1200'
    data = urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=45).read()
    image = Image.open(BytesIO(data)).convert('RGB')
    image.thumbnail((1200, 1400))
    destination = ROOT / 'public' / 'images' / path
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, 'WEBP', quality=84)
    return str(destination), image.size

if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        for result in pool.map(fetch, ASSETS):
            print(result)
