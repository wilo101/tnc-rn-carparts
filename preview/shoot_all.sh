#!/bin/bash
# usage: bash preview/shoot_all.sh TOKEN   (API must be running; see preview/seed.sh)
export NODE_PATH=../Langvi/node_modules; TOK=$1
LIST=("splash=r=splash:{\"hold\":1}&guest=1" "onboard=r=onboard&guest=1" "welcome=r=welcome&guest=1" "signin=r=signin:{\"via\":\"phone\"}&guest=1" "server=r=server&guest=1"
 "home=r=home&token=$TOK" "cats=r=cats&token=$TOK" "product=r=product:{\"id\":\"p3\"}&token=$TOK" "cart=r=cart&token=$TOK" "orders=r=orders:{\"fresh\":\"TNC-00001\"}&token=$TOK"
 "profile=r=profile&token=$TOK" "favs=r=favs&token=$TOK" "address=r=address&token=$TOK" "notifs=r=notifs&token=$TOK" "car=r=car&token=$TOK" "quote=r=quote&token=$TOK")
PH=${2:-a}
if [ $PH = a ]; then rm -rf docs/screens; mkdir -p docs/screens/scroll-end; node preview/shoot.js "${LIST[@]}"; fi
if [ $PH = b ] || [ $PH = c ]; then
  [ $PH = b ] && dims="390 844" || dims="360 640"; set -- $dims
  for spec in "${LIST[@]}"; do n=${spec%%=*}; W=$1 H=$2 SCROLL=1 node preview/shoot.js "$spec"; mv docs/screens/$n.png docs/screens/scroll-end/$n-$1x$2.png; done
fi
