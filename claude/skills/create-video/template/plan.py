# 場面の計画。動きの時刻は、timing.jsonの「言葉が出る瞬間」に合わせる（場面が始まってからの秒）
from keys import k,th,IO,OC,LI,IS

TITLE='題名'                       # 最後の場面と、ページの見出し
ABOUT='この動画で何がわかるかを1文で'   # 再生ページの検索用の説明
LOOK='Painted tiles under a reading lamp: one short English line on what stays the same and what each chapter wall color means.'
NOTES=[]                           # 再生ページに載せる、測った条件と出典
SOUNDS=[]                          # 効果音。('場面id', 秒, 'ping' か 'thump')。1本に2つまで

CHAPTERS=[('ask','1行ずつ探す')]   # (英小文字のid, 章の名前)。章が変わると音楽の弾き方も変わる

# (場面id, 章のid, 場面の名前, 見えない人にもわかる説明, [動くもの])
SCENES=[
('scan','ask','1行ずつ','板が左から順に照らされる。',[th('tiles','Rows',go=k(.6,3.0,LI))]),
]
