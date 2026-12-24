import sys
from PIL import Image
o,h,*ns=sys.argv[1:];h=int(h)
I=[Image.open('/tmp/claude-0/s/492846521924/scratchpad/v2lab/'+n+'.png').convert('RGB') for n in ns];I=[i.resize((int(i.width*h/i.height),h)) for i in I]
s=Image.new('RGB',(sum(i.width+12 for i in I),h),(90,90,90));x=0
for i in I: s.paste(i,(x,0));x+=i.width+12
s.save('/tmp/claude-0/s/492846521924/scratchpad/v2lab/st/_'+o+'.png')
