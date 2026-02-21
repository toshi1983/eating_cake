from PIL import Image

img = Image.open('cake.png')
img = img.convert('RGBA')
datas = img.getdata()

new_data = []
for item in datas:
    r, g, b, a = item
    if g > 180 and r < 120 and b < 120:
        new_data.append((r, g, b, 0))
    else:
        new_data.append(item)

img.putdata(new_data)
bbox = img.getbbox()
if bbox:
    img = img.crop(bbox)
img.save('public/cake_transparent.png', 'PNG')
print("Saved!")
