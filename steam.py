"""uv run --with iapws==1.5.5 steam.py"""
import json
from iapws import IAPWS97
rows=[]
for i in range(201):
    state=IAPWS97(P=.101325+1.16*i/200,x=1)
    rows.append([round(n,5) for n in (state.T-273.15,state.h,IAPWS97(P=state.P,x=0).h,state.v)])
open('steam.json','w').write(json.dumps(rows))
