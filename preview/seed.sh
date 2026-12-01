#!/bin/bash
# Starts a throwaway API on :8787 and seeds one user. Prints the session token on the last line.
rm -f /tmp/tnc-shot.db*; (cd server && TNC_DB=/tmp/tnc-shot.db setsid node --no-warnings index.js > /tmp/tnc-server.log 2>&1 < /dev/null &) ; sleep 1.5
J='content-type: application/json'; B=http://127.0.0.1:8787
T=$(curl -s -X POST $B/auth/register -H "$J" -d '{"name":"محمد علي","phone":"0501234567","password":"correct-horse"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
A="authorization: Bearer $T"
curl -s -X POST $B/addresses -H "$J" -H "$A" -d '{"label":"البيت","city":"الرياض","line":"حي النرجس شارع 5 مبنى 12","phone":"0555555555"}' >/dev/null
curl -s -X POST $B/addresses -H "$J" -H "$A" -d '{"label":"العمل","city":"جدة","line":"طريق الملك فهد برج 3","phone":"0555555556"}' >/dev/null
curl -s -X PUT $B/favourites/p3 -H "$J" -H "$A" -d '{}' >/dev/null; curl -s -X PUT $B/favourites/p1 -H "$J" -H "$A" -d '{}' >/dev/null
curl -s -X PUT $B/cart -H "$J" -H "$A" -d '{"cart":[{"id":"p4","qty":1}]}' >/dev/null
curl -s -X POST $B/orders -H "$J" -H "$A" -d '{"addressId":1,"method":"cod"}' >/dev/null
curl -s -X PUT $B/cart -H "$J" -H "$A" -d '{"cart":[{"id":"p1","qty":1},{"id":"p3","qty":2}]}' >/dev/null
echo $T
