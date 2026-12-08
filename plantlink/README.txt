PlantLink — gateway example
npm i ws modbus-serial
node gateway-example.mjs --map plantlink-map.json --mock --token SECRET   (test without PLC)
In the web app: Connect tab -> LIVE -> ws://<gateway-ip>:8787 + token.
