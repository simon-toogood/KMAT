from PIL import Image
import numpy as np
import pandas as pd


template = "sprites/circle.png"
base = np.array(Image.open(template)).astype(float)

data = "planet_data.csv"
df = pd.read_csv(data)

for _,row in df.iterrows():
    r,g,b = tuple(int(row.colour[i+1:i+3], 16)/255 for i in (0, 2, 4))
    print(r,g,b)
    im = base.copy()
    im[:,:,0] *= r
    im[:,:,1] *= g
    im[:,:,2] *= b
    print(row)
    x = Image.fromarray(im.astype(np.uint8))
    x.save(f"sprites/{row['colour'][1:]}.png")