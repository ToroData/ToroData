"""Regenerates glyphs.json (outlines of the 3D name). Needs fonttools, brotli and the @fontsource/source-serif-4 package."""
import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont('node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-600-normal.woff2')
gs=f.getGlyphSet();cm=f.getBestCmap();x=0;out=[]
for ch in 'RAIGADA':
    n=cm[ord(ch)];p=DecomposingRecordingPen(gs);gs[n].draw(p);c=[]
    for op,a in p.value:
        if op=='moveTo':c.append(['M',*a[0]])
        elif op=='lineTo':c.append(['L',*a[0]])
        elif op=='curveTo':c.append(['C',*[v for q in a for v in q]])
        elif op=='qCurveTo':
            pts=list(a)
            for i in range(len(pts)-1):
                e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                c.append(['Q',*pts[i],*e])
    out.append({'x':x,'c':c});x+=gs[n].width+14
json.dump({'upm':f['head'].unitsPerEm,'width':x,'cap':f['OS/2'].sCapHeight,'g':out},open('glyphs.json','w'));print(x,f['head'].unitsPerEm,f['OS/2'].sCapHeight)
