export const catalog = [];
function group(id, name, brand, fields, rows) {
  const products = rows.map(([sku, model, price, stock, ...values]) => {
    if (fields.length !== values.length) throw Error(sku);
    const specs = Object.fromEntries(fields.map((key,i) => [key,values[i]]));
    return {sku, model, priceUsdCents: price * 100, stock, specs};
  });
  catalog.push({id,name,brand,products});
}

group("cpu","Processors","AMD",["socket","cores","threads","boostGHz","tdpW"],[
  ["r5-7600","Ryzen 5 7600",189,12,"AM5",6,12,5.1,65],
  ["r7-7700","Ryzen 7 7700",269,9,"AM5",8,16,5.3,65],
  ["r9-7900","Ryzen 9 7900",349,7,"AM5",12,24,5.4,65],
  ["r9-7900x","Ryzen 9 7900X",379,5,"AM5",12,24,5.6,170],
  ["r9-7950x","Ryzen 9 7950X",529,2,"AM5",16,32,5.7,170],
]);
group("gpu","Graphics cards","NVIDIA",["vramGB","memoryType","cudaCores","powerW"],[
  ["rtx3070","GeForce RTX 3070",329,8,8,"GDDR6",5888,220],
  ["rtx3080-10","GeForce RTX 3080 10GB",469,4,10,"GDDR6X",8704,320],
  ["rtx4070","GeForce RTX 4070 GDDR6X",549,10,12,"GDDR6X",5888,200],
  ["rtx4080","GeForce RTX 4080",999,3,16,"GDDR6X",9728,320],
  ["rtx4090","GeForce RTX 4090",1599,1,24,"GDDR6X",16384,450],
]);
group("motherboard","Motherboards","MSI",["chipset","socket","memoryType","formFactor"],[
  ["b650-gp","B650 GAMING PLUS WIFI",159,6,"B650","AM5","DDR5","ATX"],
  ["b650-tom","MAG B650 TOMAHAWK WIFI",219,9,"B650","AM5","DDR5","ATX"],
  ["b650m-mor","MAG B650M MORTAR WIFI",199,7,"B650","AM5","DDR5","Micro-ATX"],
  ["b650-s","PRO B650-S WIFI",149,11,"B650","AM5","DDR5","ATX"],
  ["b650m-a","PRO B650M-A WIFI",139,5,"B650","AM5","DDR5","Micro-ATX"],
]);
group("ram","Memory","Kingston",["memoryType","capacityGB","modules","speedMTs","cl","rgb"],[
  ["KF560C30BBEAK2-32","FURY Beast RGB EXPO 32GB CL30",119,9,"DDR5",32,2,6000,30,true],
  ["KF560C30BBK2-32","FURY Beast 32GB CL30",105,6,"DDR5",32,2,6000,30,false],
  ["KF560C30BBAK2-32","FURY Beast RGB 32GB CL30",115,7,"DDR5",32,2,6000,30,true],
  ["KF560C36BBE2K2-32","FURY Beast EXPO 32GB CL36",99,4,"DDR5",32,2,6000,36,false],
  ["KF560C40BBK2-32","FURY Beast 32GB CL40",89,12,"DDR5",32,2,6000,40,false],
]);
group("ssd","Storage","Samsung",["capacityTB","pcieGen","maxReadMBs","maxWriteMBs"],[
  ["970ep-1","970 EVO Plus 1TB",75,10,1,3,3500,3300],
  ["980p-1","980 PRO 1TB",95,7,1,4,7000,5000],
  ["980p-2","980 PRO 2TB",159,5,2,4,7000,5100],
  ["990p-1","990 PRO 1TB",109,6,1,4,7450,6900],
  ["990p-2","990 PRO 2TB",179,4,2,4,7450,6900],
]);
group("psu","Power supplies","Seasonic",["powerW","efficiency","fullyModular"],[550,650,750,850,1000].map((w,i)=>
  ["gx-"+w,"FOCUS GX-"+w, [79,89,109,129,169][i],10-i,w,"80 PLUS Gold",true]));
group("case","Cases","Fractal Design",["atx","maxCoolerHeightMm","includedFans"],[
  ["north","North",139,6,true,170,2],
  ["meshify2","Meshify 2",159,4,true,185,3],
  ["define7","Define 7",169,3,true,185,3],
  ["pop-air","Pop Air",89,9,true,170,3],
  ["torrent","Torrent",199,2,true,188,5],
]);
group("cooler","CPU coolers","Noctua",["type","heightMm","fans","fanMm"],[
  ["nh-d15","NH-D15",109,8,"Air",165,2,140],
  ["nh-d15s","NH-D15S",99,5,"Air",160,1,140],
  ["nh-u12s","NH-U12S",69,7,"Air",158,1,120],
  ["nh-u12a","NH-U12A",119,3,"Air",158,2,120],
  ["nh-d9l","NH-D9L",59,6,"Air",110,1,92],
]);

