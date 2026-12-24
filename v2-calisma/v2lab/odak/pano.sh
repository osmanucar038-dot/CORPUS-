#!/bin/bash
cd "$(dirname "$0")/shots"
montage ipad-x-seans.png ipad-x-seans-koyu.png ipad-fetih.png ipad-x-fetih-yakin.png ipad-defter.png ipad-x-plan.png -tile 3x2 -geometry 620x+8+8 -background '#444' ../m1.png
montage iphone-bugun.png iphone-x-seans.png iphone-x-sonuc.png iphone-deneme.png iphone-fetih.png iphone-ajanda.png iphone-defter.png iphone-x-fetih-yakin.png -tile 4x2 -geometry 390x+8+8 -background '#444' ../m2.png
montage ipadL-bugun.png ipadL-x-seans.png ipadL-deneme.png ipadL-fetih.png ipadL-defter.png ipadL-x-sonuc.png -tile 2x3 -geometry 960x+8+8 -background '#444' ../m3.png
