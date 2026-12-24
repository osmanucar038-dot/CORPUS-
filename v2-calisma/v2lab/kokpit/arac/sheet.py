import sys
from PIL import Image
d,o=sys.argv[1],sys.argv[2];v=sys.argv[3].split(",")
I=[Image.open(f"shots/{d}-{x}.png") for x in v]
if d=="iphone":I=[i.resize((i.width*7//10,i.height*7//10)) for i in I]
W=sum(i.width+20 for i in I);im=Image.new("RGB",(W,max(i.height for i in I)),(70,70,70));x=0
for i in I:im.paste(i,(x,0));x+=i.width+20
im.save(o)
