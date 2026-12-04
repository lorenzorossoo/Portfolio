// Web Bluetooth: servizio standard Heart Rate (0x180D), caratteristica 0x2A37. Richiede HTTPS e Chrome/Edge (iPhone: Bluefy).
const HR={dev:null,supported:()=>!!navigator.bluetooth,
 parse(dv){const f=dv.getUint8(0);return f&1?dv.getUint16(1,true):dv.getUint8(1)},
 async connect(onHR,onState){const dev=await navigator.bluetooth.requestDevice({filters:[{services:["heart_rate"]}]});HR.dev=dev;
  dev.addEventListener("gattserverdisconnected",()=>onState("off",dev.name));
  const srv=await dev.gatt.connect(),svc=await srv.getPrimaryService("heart_rate"),ch=await svc.getCharacteristic("heart_rate_measurement");
  await ch.startNotifications();ch.addEventListener("characteristicvaluechanged",e=>{const b=HR.parse(e.target.value);if(b>20&&b<250)onHR(b)});onState("on",dev.name)}};