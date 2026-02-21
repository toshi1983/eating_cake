from rembg import remove
from PIL import Image
import sys
import os
from pillow_heif import register_heif_opener

register_heif_opener()

input_path = 'winner_original.jpg' 
output_path = 'public/winner_transparent.png'

if not os.path.exists(input_path):
    print(f"Error: {input_path} not found.")
    sys.exit(1)

input_img = Image.open(input_path)

# Resize the image if it is too large
max_size = (800, 800)
input_img.thumbnail(max_size, Image.Resampling.LANCZOS)

output_img = remove(input_img)
output_img.save(output_path, optimize=True)
print("Winner's background removed and resized perfectly!")
