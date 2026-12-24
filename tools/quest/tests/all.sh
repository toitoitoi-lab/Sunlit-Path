#!/bin/bash
# Sunlit Quest の試験を全部動かす。walk.js・world.js は「歩いて進む」、ほかは「場面を順に見る」で試す
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g); R=$(cd ../../..; pwd); T=$(mktemp -d)
sed 's/lv:"a1",walk:true}/lv:"a1",walk:false}/' $R/quest.html > $T/quest.html
for f in *.js; do case $f in norv.js) continue;; rv.js|rv_kana.js) node $f;; walk.js|world.js|adv.js|stick.js|listen.js|listen_en.js) node -r ./norv.js $f;; *) sed "s#$R/quest.html#$T/quest.html#g" $f > $T/$f; (cp norv.js $T; cd $T && node -r ./norv.js $f);; esac 2>&1 | tail -4 | cut -c1-700 | sed "s/^/[$f] /"; done
