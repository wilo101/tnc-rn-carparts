// Sample catalogue. These are example products, not a real merchant's stock or prices.
module.exports = {
  makes: [['toyota','تويوتا'],['hyundai','هيونداي'],['kia','كيا'],['nissan','نيسان'],['bmw','بي إم دبليو'],['mercedes','مرسيدس'],['skoda','سكودا'],['peugeot','بيجو']],
  cats: [['engine','محركات'],['brakes','فرامل'],['cooling','تبريد'],['tyres','كاوتش'],['filters','فلاتر']],
  products: [
    ['p1','كاوتش مقاس 18','tyre',1875,20,1,12,['toyota','hyundai','kia','bmw','mercedes'],'مقاس 18','tyres'],
    ['p2','كتلة محرك V8','engine',6000,30,1,2,['mercedes','bmw'],'V8','engine'],
    ['p3','ردياتير دورة مياه','radiator',720,30,1,7,['toyota','hyundai','kia','nissan'],'ألومنيوم','cooling'],
    ['p4','قرص فرامل مثقب','disc',900,15,1,9,['bmw','mercedes','skoda'],'أمامي','brakes'],
    ['p5','فلتر هواء','filter',90,0,0,40,['toyota','hyundai','kia','nissan','peugeot'],'عام','filters'],
    ['p6','كاوتش مقاس 17','tyre',1400,10,0,0,['toyota','nissan','kia'],'مقاس 17','tyres'],
  ],
};
