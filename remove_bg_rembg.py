from rembg import remove
from PIL import Image

input_path = 'cake.png'
output_path = 'public/cake_transparent.png'

input_img = Image.open(input_path)
output_img = remove(input_img)
output_img.save(output_path)
print("Background removed perfectly with rembg!")
