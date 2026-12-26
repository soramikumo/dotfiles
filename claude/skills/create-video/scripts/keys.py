# plan.pyで使う書き方。時刻はどれも、場面が始まってからの秒
IO,OC,LI,IS='inOutCubic','outCubic','linear','inOutSine'
def k(a,b,ease=IO,v0=0,v1=1): return [[a,v0,ease],[b,v1]]          # a秒からb秒で、v0からv1へ
def th(id,label,color='main',**keys): return dict(id=id,label=label,kind='box',at=[960,540,1920,1080],**keys,color=color,depth=0)
