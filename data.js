// Stead: everything you can grow, raise, build, make and say.
// To add something new, add a line here and (if it has a new shape) a model in models.js.

// ---- the map. 70 x 50 tiles in meadows of 10. Meadows 0-24 are the first 5 x 5; 25-29 lie along the river, 30-34 on the far bank.
// Numbers never change once released, so old homesteads always open just as they were left.
export const NX=70, NZ=50, PS=10, HALF=25, COLS=7, ROWS=5;
export const px=p=>p<25?p%5:p<30?5:6, pz=p=>p<25?p/5|0:p<30?p-25:p-30, parcelAt=(c,r)=>c<0||r<0||c>=COLS||r>=ROWS?-1:c<5?r*5+c:c===5?25+r:30+r;
export const parcelOf=(x,z)=>x<0||z<0||x>=NX||z>=NZ?-1:parcelAt(Math.floor(x/PS),Math.floor(z/PS));
export const riverX=z=>30.4+1.5*Math.sin(z*.085)+.7*Math.sin(z*.23), RIVER=1.5, WL=-.42;            // middle of the river, half its width, water level
export const river=(x,z)=>x>=0&&z>=0&&x<NX&&z<NZ&&Math.abs(x-HALF+.5-riverX(z-HALF+.5))<RIVER;     // is this tile water?
export const VERSION=6;                                                                             // raise when a save holds things an older game would not understand

// ---- shown once after an update
export const NEWS = { id:'saving', t:'A home and a family', l:'Your house and your homestead can both fill up now.', t2:'Save things up', l2:'Your helpers now leave alone whatever you ask them to.', go:'Show me around', go2:'Show me how', tour:['house','partner','children','homes','say','helpers','pause'], tour2:['save'], f:[
  ['room:kitchen:2:grass','Go inside your house','Tap your cottage, then Go inside, to add rooms and watch it grow.'],
  ['baby:{"skin":"#eab894","hair":"#6b452b","dress":"#dba53c"}','Start a family','Open Family to find a partner, raise children and build them homes. Your helpers are in there too.'],
  ['icon:heart','Everything waits for you','Nothing big happens without your say, and it all pauses when you close Stead.']], f2:[
  ['item:milk','Save milk, or anything else','Tap it in your basket and choose how many to save. Helpers never use or sell those.'],
  ['icon:folk','What helpers leave alone','In Jobs and helpers, choose what each one does first, and what they leave alone.'],
  ['baby:{"skin":"#eab894","hair":"#6b452b","dress":"#dba53c"}','Longer to enjoy it','Expecting a baby now takes about 14 hours of play, and children grow up more slowly. A baby already on the way keeps their place.']] };

export const PAL = {
  linen:'#efe6d2', white:'#f7f5ee', heather:'#9a78b5', rose:'#d98aa0', clay:'#c4694a', mustard:'#dba53c',
  sage:'#8fa981', moss:'#5f8250', teal:'#4f8f8b', sky:'#8bb4cf', ink:'#4a5560', wood:'#a87c52', bark:'#7a583c',
  poppy:'#d9503f', plum:'#6f4a72', honey:'#e8bd5c', stone:'#a9a89c', turf:'#86a853', thatch:'#cda866', cocoa:'#6b4630', ginger:'#c9793f', black:'#3a3633', cream:'#ead9b8', silver:'#b9b6b1'
};
export const PAL_NAME = { linen:'Linen', white:'White', heather:'Heather', rose:'Wild rose', clay:'Clay', mustard:'Mustard', sage:'Sage', moss:'Moss', teal:'Teal', sky:'Sky', ink:'Slate', wood:'Oak', bark:'Bark', poppy:'Poppy', plum:'Plum', honey:'Honey', stone:'Stone', turf:'Turf', thatch:'Thatch', cocoa:'Cocoa', ginger:'Ginger', black:'Peat', cream:'Cream', silver:'Silver' };

// ---- things that live in the basket. sell = coins each
export const ITEMS = {
  carrot:{n:'Carrots',sell:6}, potato:{n:'Potatoes',sell:9}, lavender:{n:'Lavender',sell:12}, wheat:{n:'Wheat',sell:14},
  strawberry:{n:'Strawberries',sell:18}, chamomile:{n:'Chamomile',sell:20}, sunflower:{n:'Sunflowers',sell:24}, cabbage:{n:'Cabbages',sell:28},
  tomato:{n:'Tomatoes',sell:30}, blueberry:{n:'Blueberries',sell:34}, pumpkin:{n:'Pumpkins',sell:48},
  egg:{n:'Eggs',sell:8}, duckegg:{n:'Duck eggs',sell:12}, wool:{n:'Wool',sell:22}, goatmilk:{n:'Goat milk',sell:16}, milk:{n:'Milk',sell:20},
  fluff:{n:'Rabbit fluff',sell:14}, fleece:{n:'Alpaca fleece',sell:32}, honey:{n:'Honey',sell:20}, apple:{n:'Apples',sell:10},
  wildflower:{n:'Wildflowers',sell:5}, mushroom:{n:'Mushrooms',sell:7}, pebble:{n:'Pretty stones',sell:6},
  bread:{n:'Bread',sell:42}, soup:{n:'Garden soup',sell:46}, applecake:{n:'Apple cake',sell:62}, jam:{n:'Strawberry jam',sell:78}, pie:{n:'Pumpkin pie',sell:100},
  bouquet:{n:'Bouquets',sell:46}, sachet:{n:'Lavender sachets',sell:38}, tea:{n:'Chamomile tea',sell:56}, candle:{n:'Beeswax candles',sell:52}, balm:{n:'Honey balm',sell:60},
  butter:{n:'Butter',sell:56}, cheese:{n:'Goat cheese',sell:50}, icecream:{n:'Blueberry ice cream',sell:96},
  cider:{n:'Apple cider',sell:48}, pot:{n:'Painted pots',sell:44}, quilt:{n:'Quilts',sell:140}, lamp:{n:'Glass lamps',sell:190}, creamtea:{n:'Cream teas',sell:330}, hamper:{n:'Picnic hampers',sell:260},
  // mat = a building material. Helpers never sell these.
  log:{n:'Logs',sell:4,mat:1}, stone:{n:'Stone',sell:4,mat:1}, clay:{n:'Clay',sell:5,mat:1}, sand:{n:'River sand',sell:5,mat:1}, ore:{n:'Iron ore',sell:8,mat:1},
  plank:{n:'Planks',sell:7,mat:1}, brick:{n:'Bricks',sell:10,mat:1}, glass:{n:'Glass',sell:12,mat:1}, iron:{n:'Ironwork',sell:30,mat:1}, cloth:{n:'Cloth',sell:32,mat:1}, gear:{n:'Gears',sell:60,mat:1},
  crown:{n:'Flower crowns',sell:26}, flour:{n:'Flour',sell:36}, paper:{n:'Flower paper',sell:46}, honeycake:{n:'Honey cake',sell:90}, scones:{n:'Blueberry scones',sell:134}, mittens:{n:'Mittens',sell:58}, blanket:{n:'Blankets',sell:84}, shawl:{n:'Shawls',sell:104}
};

// ---- crops. t = seconds to grow without water (watering makes it quicker). Ripe crops wait forever.
export const CROPS = {
  carrot:{lvl:1,t:45,cost:2}, potato:{lvl:1,t:90,cost:3}, lavender:{lvl:1,t:140,cost:4}, wheat:{lvl:2,t:170,cost:5},
  strawberry:{lvl:2,t:240,cost:7}, chamomile:{lvl:3,t:280,cost:8}, sunflower:{lvl:3,t:340,cost:9}, cabbage:{lvl:4,t:420,cost:10},
  tomato:{lvl:5,t:500,cost:12}, blueberry:{lvl:6,t:600,cost:14}, pumpkin:{lvl:7,t:780,cost:18}
};

// ---- animals. No animal in Stead can get sick, go hungry, be sold or die. They only ever come to stay.
export const ANIMALS = {
  hen:{n:'Hen',cost:20,lvl:1,home:'coop',gives:'egg',every:100,coats:['ginger','white','black','cream'],sp:.55,names:['Pip','Marigold','Dottie','Clementine','Biscuit','Hazel','Tansy','Nettle']},
  sheep:{n:'Sheep',cost:70,lvl:2,home:'barn',gives:'wool',every:220,coats:['linen','cream','black','silver'],sp:.45,names:['Bramble','Fern','Wooly','Moss','Clover','Barley']},
  rabbit:{n:'Rabbit',cost:40,lvl:2,home:'hutch',gives:'fluff',every:160,coats:['cream','white','cocoa','silver'],sp:.8,names:['Thistle','Button','Bilberry','Sorrel','Poppy','Acorn']},
  cow:{n:'Highland cow',cost:140,lvl:3,home:'barn',gives:'milk',every:240,coats:['ginger','cream','black','cocoa'],sp:.38,names:['Heather','Hamish','Rowan','Morag','Angus','Bonnie']},
  goat:{n:'Goat',cost:90,lvl:3,home:'barn',gives:'goatmilk',every:200,coats:['white','cocoa','cream','silver'],sp:.6,names:['Juniper','Basil','Nutmeg','Willa','Pepper','Figgy']},
  duck:{n:'Duck',cost:35,lvl:3,home:'pond',gives:'duckegg',every:130,coats:['white','cocoa','cream','silver'],sp:.5,names:['Puddle','Reed','Mallow','Dilly','Wren','Lily']},
  alpaca:{n:'Alpaca',cost:180,lvl:5,home:'barn',gives:'fleece',every:300,coats:['cream','white','cocoa','ginger'],sp:.45,names:['Paloma','Inca','Suri','Maple','Cosmo','Luna']},
  cat:{n:'Cat',cost:40,lvl:2,home:'cottage',coats:['ginger','silver','black','cream'],sp:.7,names:['Sage','Olive','Smudge','Saffron','Juno','Miso']},
  dog:{n:'Dog',cost:50,lvl:2,home:'cottage',coats:['black','cream','cocoa','ginger'],sp:.9,names:['Birch','Finn','Tilly','Bracken','Otis','Skye']}
};

// ---- recipes by workshop
export const RECIPES = {
  plank:{at:'sawmill',in:{log:2},y:2,t:26}, brick:{at:'kiln',in:{clay:2,log:1},w:2,y:2,t:34}, glass:{at:'kiln',in:{sand:2,log:1},y:2,t:44}, pot:{at:'kiln',in:{clay:2,wildflower:1},w:2,t:70},
  iron:{at:'forge',in:{ore:2,log:1},t:55}, gear:{at:'forge',in:{iron:1,plank:1},t:80}, lamp:{at:'forge',in:{glass:2,iron:1,candle:1},t:150},
  bread:{at:'bakehouse',in:{wheat:2},w:2,t:60}, soup:{at:'bakehouse',in:{carrot:2,potato:1,mushroom:1},w:4,t:60}, applecake:{at:'bakehouse',in:{apple:2,egg:1,wheat:1},t:110},
  jam:{at:'bakehouse',in:{strawberry:2,honey:1},w:2,t:130}, pie:{at:'bakehouse',in:{pumpkin:1,wheat:1,egg:1},t:170},
  honeycake:{at:'bakehouse',in:{flour:1,honey:1,egg:1},t:120}, scones:{at:'bakehouse',in:{flour:1,blueberry:2},t:150},
  flour:{at:'watermill',in:{wheat:2},t:50}, paper:{at:'watermill',in:{wildflower:3,wheat:1},t:80},
  cider:{at:'press',in:{apple:3},t:90},
  crown:{at:'herbhouse',in:{wildflower:3},t:40}, sachet:{at:'herbhouse',in:{lavender:2},t:60}, bouquet:{at:'herbhouse',in:{wildflower:2,sunflower:1},t:70},
  tea:{at:'herbhouse',in:{chamomile:2},w:4,t:90}, candle:{at:'herbhouse',in:{honey:1,lavender:1},t:110}, balm:{at:'herbhouse',in:{honey:1,chamomile:1},w:2,t:130},
  cheese:{at:'creamery',in:{goatmilk:2},w:2,t:120}, butter:{at:'creamery',in:{milk:2},w:2,t:120}, icecream:{at:'creamery',in:{milk:2,blueberry:1},w:2,t:170},
  cloth:{at:'loom',in:{wool:3},w:2,y:2,t:80}, mittens:{at:'loom',in:{wool:1,fluff:1},t:130}, blanket:{at:'loom',in:{wool:2,lavender:1},t:180}, shawl:{at:'loom',in:{fleece:2},t:220}, quilt:{at:'loom',in:{cloth:2,fluff:1},t:260},
  hamper:{at:'tearoom',in:{bread:1,cheese:1,jam:1},t:200}, creamtea:{at:'tearoom',in:{scones:1,butter:1,tea:1},w:4,t:240}
};

// ---- things you can place. w,d = footprint in tiles, h = height for tapping, cols = colour choices
const roofs=['turf','thatch','clay','heather','teal','ink','rose'], cloth=['clay','heather','mustard','teal','rose','sage','linen','plum','poppy','sky'];
const woods=['wood','bark','white','sage','teal','heather'];
export const THINGS = {
  // garden
  bed:{n:'Garden bed',cat:'garden',w:2,d:2,h:.5,cost:12,lvl:1,walk:1,up:'bed',cols:[['Edging',woods]],t:'Tap it to plant. Ripe crops wait for you.'},
  well:{n:'Stone well',cat:'power',w:1,d:1,h:1.6,cost:90,lvl:3,up:'water',flow:[5,9,15,24,36],pw:[0,0,1,2,3],need:{stone:10,plank:4},cols:[['Roof',roofs]],t:'Fills your water store by itself, and waters the beds around it.'},
  hive:{n:'Beehive',cat:'garden',w:1,d:1,h:1,cost:70,lvl:2,gives:'honey',every:200,up:'give',need:{plank:2},cols:[['Hive',['thatch','white','sky','rose','sage']]],t:'Bees make honey from your wildflowers.'},
  apple:{n:'Apple tree',cat:'garden',w:1,d:1,h:2.4,cost:45,lvl:2,gives:'apple',every:180,y:2,cols:[],t:'Apples ripen again and again.'},
  patch:{n:'Wildflower patch',cat:'garden',w:1,d:1,h:.6,cost:25,lvl:1,gives:'wildflower',every:110,cols:[],t:'Wildflowers you can pick again and again.'}, scarecrow:{n:'Friendly scarecrow',cat:'garden',w:1,d:1,h:1.4,cost:25,lvl:1,cols:[['Shirt',cloth]],t:'The crows just come to visit him.'},
  barrow:{n:'Flower barrow',cat:'garden',w:1,d:1,h:.8,cost:22,lvl:2,cols:[['Barrow',cloth]]},
  // homes for animals
  coop:{n:'Hen house',cat:'animals',w:2,d:2,h:1.6,cost:60,lvl:1,homes:[2,3,4,6,8],up:'home',need:{log:4},cols:[['Roof',roofs],['Walls',['linen','wood','rose','sage','sky','mustard']]],t:'A home for hens.'},
  hutch:{n:'Rabbit hutch',cat:'animals',w:2,d:1,h:1.1,cost:60,lvl:2,homes:[2,3,4,6,8],up:'home',need:{log:4},cols:[['Roof',roofs],['Walls',['wood','linen','sage','sky','rose']]],t:'A home for rabbits.'},
  barn:{n:'Barn',cat:'animals',w:3,d:3,h:2.9,cost:160,lvl:2,homes:[2,4,6,8,10],up:'home',need:{plank:10},cols:[['Roof',roofs],['Walls',['clay','wood','linen','sage','teal','plum']]],t:'A home for sheep, goats, cows and alpacas.'},
  pond:{n:'Duck pond',cat:'animals',w:3,d:3,h:.4,cost:80,lvl:3,homes:[2,3,4,6,8],up:'home',need:{stone:8},cols:[],t:'A home for ducks.'},
  trough:{n:'Water trough',cat:'animals',w:1,d:1,h:.5,cost:12,lvl:1,cols:[['Wood',woods]]},
  hay:{n:'Hay bales',cat:'animals',w:1,d:1,h:.9,cost:10,lvl:1,cols:[]},
  // buildings
  cottage:{n:'Cottage',cat:'none',w:3,d:3,h:3.1,cost:0,lvl:99,homes:[2,3,4,5,6],up:'cottage',cols:[['Roof',roofs],['Walls',['linen','white','rose','sky','sage','honey','stone']]]},
  family:{n:'Family house',cat:'none',w:5,d:3,h:3.4,cost:700,lvl:1,up:'fam',max:4,fam:[0,2,4,6],pw:[0,1,1,2],need:{plank:24,stone:16,glass:6},cols:[['Roof',roofs],['Walls',['linen','white','rose','sky','sage','honey','stone']]],t:'A home of their own.'},
  stall:{n:'Market stall',cat:'none',w:2,d:2,h:2,cost:0,lvl:99,up:'market',cols:[['Awning',cloth]]},
  bakehouse:{n:'Bakehouse',cat:'build',w:2,d:2,h:2.2,cost:140,lvl:2,shop:1,up:'shop',need:{plank:6,stone:4},pw:[0,0,1,2,3],cols:[['Roof',roofs]],t:'Bread, soup, cakes, jam and pies.'},
  wagon:{n:'Painted wagon',cat:'build',w:2,d:2,h:2.3,cost:110,lvl:2,beds:1,need:{plank:6},cols:[['Wagon',cloth],['Roof',['linen','sage','mustard','rose','sky']]],t:'A home for 1 helper.'},
  herbhouse:{n:'Herb house',cat:'build',w:2,d:2,h:2.2,cost:150,lvl:3,shop:1,up:'shop',need:{plank:8,stone:4},pw:[0,0,1,2,3],cols:[['Roof',roofs]],t:'Tea, candles, sachets and flower crowns.'},
  creamery:{n:'Creamery',cat:'build',w:2,d:2,h:2.2,cost:220,lvl:5,shop:1,up:'shop',need:{brick:10,plank:6},pw:[0,0,1,2,3],cols:[['Roof',roofs]],t:'Butter, cheese and ice cream.'},
  yurt:{n:'Yurt',cat:'build',w:3,d:3,h:2.2,cost:240,lvl:5,beds:[2,3,4],up:'beds',max:3,need:{plank:8,cloth:4},cols:[['Band',cloth],['Canvas',['linen','white','cream','sage','rose']]],t:'A home for 2 helpers, and more as it grows.'},
  press:{n:'Cider press',cat:'build',w:2,d:2,h:2,cost:160,lvl:5,shop:1,up:'shop',pw:[0,0,1,2,3],need:{plank:10,stone:6},cols:[['Roof',roofs]],t:'Sweet cider from your apples.'},
  tearoom:{n:'Tea room',cat:'build',w:3,d:2,h:2.4,cost:480,lvl:9,shop:1,up:'shop',pw:[0,0,1,2,3],need:{brick:16,glass:10,plank:10},cols:[['Roof',roofs],['Awning',cloth]],t:'Puts your best things together: hampers and cream teas.'},
  lodge:{n:'Brick lodge',cat:'build',w:3,d:3,h:2.8,cost:600,lvl:8,up:'beds',beds:[3,4,5,6,8],need:{brick:24,glass:10,plank:14},cols:[['Roof',roofs]],t:'A warm home for 3 helpers, and more as it grows.'},
  loom:{n:'Weaving tent',cat:'build',w:2,d:2,h:2,cost:180,lvl:4,shop:1,up:'shop',need:{plank:8,stone:4},pw:[0,0,1,2,3],cols:[['Cloth',cloth]],t:'Cloth for building, and blankets, mittens and quilts.'},
  windmill:{n:'Windmill',cat:'power',w:2,d:2,h:4.2,cost:320,lvl:5,up:'power',make:[3,6,10,15,22],need:{plank:14,stone:10,cloth:3},cols:[['Cap',roofs],['Sails',cloth]],t:'Makes power from the wind. Best in a windy meadow.'},
  // materials. in = only in a meadow of that kind
  woodlot:{n:'Woodcutter',cat:'works',w:2,d:2,h:1.6,cost:35,lvl:1,up:'raw',raw:1,gives:'log',every:34,like:'timber',cols:[],t:'Thins the wood and plants two trees for each one. Quicker among tall timber.'},
  sawmill:{n:'Sawmill',cat:'works',w:3,d:2,h:2,cost:60,lvl:1,shop:1,up:'shop',pw:[0,1,2,4,6],need:{log:8},cols:[['Roof',roofs]],t:'Logs become planks.'},
  storehouse:{n:'Storehouse',cat:'works',w:3,d:2,h:2.4,cost:120,lvl:3,up:'store',hold:[25,55,95,150,230],need:{plank:10,stone:6},cols:[['Roof',roofs]],t:'Room for more of everything.'},
  quarry:{n:'Quarry',cat:'works',w:3,d:3,h:1.5,cost:90,lvl:2,up:'raw',raw:1,gives:'stone',every:38,in:'stone',need:{plank:4},cols:[],t:'Stone for walls, wells and kilns.'},
  claypit:{n:'Clay pit',cat:'works',w:2,d:2,h:1,cost:110,lvl:3,up:'raw',raw:1,gives:'clay',every:38,in:'clay',need:{plank:6},cols:[],t:'Soft red clay for bricks and pots.'},
  kiln:{n:'Kiln',cat:'works',w:2,d:2,h:2.3,cost:170,lvl:3,shop:1,up:'shop',pw:[0,0,1,2,3],need:{stone:14,log:8},cols:[],t:'Clay becomes bricks, and sand becomes glass.'},
  sandbar:{n:'Sand bar',cat:'works',w:3,d:2,h:.9,cost:140,lvl:4,on:'bank',wet:1,up:'raw',raw:1,gives:'sand',every:38,need:{plank:8},cols:[],t:'Fine river sand for making glass.'},
  digs:{n:'Iron diggings',cat:'works',w:2,d:2,h:1.6,cost:260,lvl:6,up:'raw',raw:1,gives:'ore',every:48,in:'iron',need:{plank:12,stone:10},cols:[],t:'Red ore from the hillside.'},
  forge:{n:'Forge',cat:'works',w:2,d:2,h:2.2,cost:320,lvl:6,shop:1,up:'shop',pw:[0,1,2,3,5],need:{brick:14,stone:10},cols:[['Roof',roofs]],t:'Ironwork, gears and glass lamps.'},
  // water and power. flow = pails a minute, make and pw = power made and used, tank = extra room for water
  spring:{n:'Spring',cat:'none',w:2,d:2,h:.8,cost:0,lvl:99,gives:'water',every:4,cols:[],t:'Cold and clear. Tap it to carry water home.'},
  barrel:{n:'Rain barrel',cat:'power',w:1,d:1,h:.9,cost:30,lvl:1,flow:[.6],tank:[12],need:{plank:3},cols:[['Wood',woods]],t:'Catches a little water, and a lot when it rains.'},
  tower:{n:'Water tower',cat:'power',w:2,d:2,h:3.6,cost:300,lvl:7,up:'water',tank:[80,160,280,440,700],need:{brick:16,plank:12},cols:[['Roof',roofs]],t:'Keeps plenty of water for a busy day.'},
  pump:{n:'River pump',cat:'power',w:3,d:2,h:1.9,cost:280,lvl:6,on:'bank',wet:1,up:'water',flow:[15,26,42,64,95],pw:[2,3,5,7,10],need:{brick:10,plank:10},cols:[['Roof',roofs]],t:'A steady flow from the river. No more carrying.'},
  wheel:{n:'Water wheel',cat:'power',w:3,d:2,h:2.2,cost:380,lvl:6,on:'bank',wet:1,up:'power',make:[5,9,15,23,34],need:{plank:18,brick:8},cols:[],t:'Makes power from the river, day and night. Best in fast water.'},
  // landmarks: built in stages, one of each. Give what you have, when you have it.
  glasshouse:{n:'Great glasshouse',cat:'marks',w:4,d:3,h:3.2,cost:4000,lvl:9,mark:1,pw:[4],cols:[],t:'Every crop on your land grows half as fast again.',
    stages:[{brick:30,stone:40,plank:30},{iron:24,glass:40},{glass:50,gear:10,sunflower:20}]},
  hall:{n:'Village hall',cat:'marks',w:4,d:3,h:3.6,cost:10000,lvl:12,mark:1,pw:[3],cols:[],t:'Two more neighbors write to you, everything sells for more, and you can hold fairs.',
    stages:[{plank:60,stone:50},{brick:60,glass:24,cloth:16},{lamp:8,quilt:6,hamper:6}]},
  reservoir:{n:'Hill reservoir',cat:'marks',w:4,d:4,h:1.6,cost:22000,lvl:15,mark:1,tank:[600],cols:[],t:'All your water flows half as fast again, and every bed is watered.',
    stages:[{stone:90,brick:50},{brick:70,iron:36},{gear:24,iron:30,glass:20}]},
  observatory:{n:'Star tower',cat:'marks',w:3,d:3,h:4.6,cost:45000,lvl:18,mark:1,pw:[4],cols:[],t:'Every workshop works a third quicker.',
    stages:[{stone:80,brick:80},{iron:50,glass:50},{gear:36,lamp:16,quilt:8}]},
  // nature
  pine:{n:'Pine',cat:'nature',w:1,d:1,h:2.8,cost:8,lvl:1,cols:[]},
  birch:{n:'Birch',cat:'nature',w:1,d:1,h:2.7,cost:8,lvl:1,cols:[]},
  rowan:{n:'Rowan',cat:'nature',w:1,d:1,h:2.3,cost:12,lvl:1,cols:[]},
  blossom:{n:'Blossom tree',cat:'nature',w:1,d:1,h:2.4,cost:18,lvl:2,cols:[['Blossom',['rose','white','heather','honey']]]},
  willow:{n:'Willow',cat:'nature',w:2,d:2,h:3,cost:30,lvl:3,cols:[]},
  daisies:{n:'Daisies',cat:'nature',w:1,d:1,h:.35,cost:3,lvl:1,walk:1,quick:1,cols:[]},
  poppies:{n:'Poppies',cat:'nature',w:1,d:1,h:.45,cost:3,lvl:1,walk:1,quick:1,cols:[]},
  lupines:{n:'Lupines',cat:'nature',w:1,d:1,h:.6,cost:4,lvl:1,walk:1,quick:1,cols:[['Bloom',['heather','rose','sky','white','honey']]]},
  bluebells:{n:'Bluebells',cat:'nature',w:1,d:1,h:.35,cost:4,lvl:2,walk:1,quick:1,cols:[]},
  heather:{n:'Heather',cat:'nature',w:1,d:1,h:.4,cost:4,lvl:1,walk:1,quick:1,cols:[['Bloom',['heather','rose','white','plum']]]},
  fern:{n:'Ferns',cat:'nature',w:1,d:1,h:.4,cost:3,lvl:1,walk:1,quick:1,cols:[]},
  boulder:{n:'Mossy boulder',cat:'nature',w:1,d:1,h:.7,cost:6,lvl:1,cols:[]},
  stones:{n:'Standing stones',cat:'nature',w:3,d:3,h:1.6,cost:60,lvl:4,cols:[]},
  // cozy
  blanketspot:{n:'Picnic blanket',cat:'cozy',w:2,d:2,h:.35,cost:18,lvl:1,walk:1,cols:[['Blanket',cloth]]},
  bench:{n:'Bench',cat:'cozy',w:2,d:1,h:.8,cost:16,lvl:1,cols:[['Wood',woods]]},
  lantern:{n:'Lantern post',cat:'cozy',w:1,d:1,h:1.4,cost:14,lvl:1,cols:[['Post',['bark','ink','white','teal']]],light:1},
  bunting:{n:'Bunting',cat:'cozy',w:3,d:1,h:1.6,cost:16,lvl:1,walk:1,cols:[['Flags',['clay','heather','mustard','teal','rose','linen']]]},
  strings:{n:'String lights',cat:'cozy',w:3,d:1,h:1.7,cost:24,lvl:2,walk:1,cols:[['Posts',woods]],light:1},
  firepit:{n:'Fire circle',cat:'cozy',w:2,d:2,h:.6,cost:30,lvl:2,cols:[['Cushions',cloth]],light:1},
  hammock:{n:'Hammock',cat:'cozy',w:3,d:1,h:1.3,cost:34,lvl:2,cols:[['Weave',cloth]]},
  arch:{n:'Rose arch',cat:'cozy',w:2,d:1,h:1.9,cost:34,lvl:2,walk:1,cols:[['Roses',['rose','white','poppy','honey','heather']]]},
  lounge:{n:'Rugs and cushions',cat:'cozy',w:2,d:2,h:.5,cost:32,lvl:3,cols:[['Rug',cloth]]},
  swing:{n:'Garden swing',cat:'cozy',w:2,d:1,h:1.8,cost:38,lvl:3,cols:[['Seat',cloth]]},
  tent:{n:'Bell tent',cat:'cozy',w:3,d:3,h:2.3,cost:70,lvl:3,cols:[['Trim',cloth]],light:1},
  gazebo:{n:'Glass gazebo',cat:'cozy',w:3,d:3,h:2.7,cost:1500,lvl:14,need:{glass:16,iron:8,plank:12},cols:[['Trim',['white','teal','ink','rose','sage']]],light:1,t:'Somewhere to sit when it rains.'},
  fountain:{n:'Fountain',cat:'cozy',w:3,d:3,h:1.7,cost:3000,lvl:17,need:{stone:40,brick:16,iron:10},cols:[],t:'The birds are very fond of it.'},
  carousel:{n:'Little carousel',cat:'cozy',w:3,d:3,h:3,cost:9000,lvl:21,need:{gear:16,cloth:14,lamp:4,plank:30},cols:[['Canopy',cloth]],light:1,t:'It turns all day, for anyone who wants a go.'},
  balloon:{n:'Hot-air balloon',cat:'cozy',w:3,d:3,h:5.6,cost:20000,lvl:26,need:{cloth:40,gear:10,iron:20,lamp:4},cols:[['Balloon',cloth],['Stripes',['linen','white','honey','rose','sky']]],t:'It drifts up over the hills and always comes home.'},
  tub:{n:'Wood-fired tub',cat:'cozy',w:2,d:2,h:.9,cost:90,lvl:4,cols:[]},
  birdbath:{n:'Bird bath',cat:'cozy',w:1,d:1,h:.8,cost:20,lvl:2,cols:[]},
  // along the river. on: water = every tile in the river, bank = half on land and half over the water (wet = columns over water), across = from bank to bank
  // cross = people and animals can walk on it, deck and arch = how high they stand
  watermill:{n:'Watermill',cat:'river',w:3,d:3,h:2.9,cost:260,lvl:4,on:'bank',wet:1,shop:1,up:'shop',need:{plank:14,stone:12},cols:[['Roof',roofs],['Walls',['linen','white','rose','sky','sage','honey']]],t:'Runs on the river. Flour for cakes and scones, and paper from flowers.'},
  footbridge:{n:'Footbridge',cat:'river',w:5,d:1,h:.9,cost:40,lvl:2,on:'across',walk:1,cross:1,deck:.1,arch:.42,need:{plank:8},cols:[['Wood',woods]],t:'A little way over the water, to the meadows on the far bank.'},
  stonebridge:{n:'Stone bridge',cat:'river',w:6,d:2,h:1.1,cost:120,lvl:4,on:'across',walk:1,cross:1,deck:.12,arch:.55,need:{stone:20},cols:[],t:'Wide enough for the cows.'},
  dock:{n:'Little dock',cat:'river',w:3,d:2,h:.5,cost:50,lvl:2,on:'bank',wet:2,walk:1,cross:1,deck:.12,arch:0,need:{plank:6},cols:[['Cushions',cloth]],t:'For sitting with your feet in the water.'},
  rowboat:{n:'Rowboat',cat:'river',w:1,d:2,h:.6,cost:45,lvl:3,on:'water',cols:[['Paint',cloth]],t:'It rocks a little and goes nowhere at all.'},
  lilies:{n:'Water lilies',cat:'river',w:1,d:1,h:.25,cost:5,lvl:2,on:'water',quick:1,cols:[['Bloom',['rose','white','honey','heather']]]},
  irises:{n:'Irises and reeds',cat:'river',w:1,d:1,h:.8,cost:5,lvl:2,on:'water',quick:1,cols:[['Bloom',['heather','honey','white','sky']]]},
  hopstones:{n:'Hopping stones',cat:'river',w:1,d:1,h:.2,cost:4,lvl:2,on:'water',quick:1,walk:1,cross:1,deck:.12,arch:0,cols:[]},
  floatlight:{n:'Floating lantern',cat:'river',w:1,d:1,h:.45,cost:10,lvl:3,on:'water',quick:1,light:1,cols:[['Paper',['honey','rose','linen','heather','sky']]]},
  cascade:{n:'Little falls',cat:'river',w:3,d:1,h:.6,cost:60,lvl:3,on:'water',cols:[],t:'Soft white water over smooth stones.'},
  // paths and fences
  path:{n:'Stepping stones',cat:'paths',w:1,d:1,h:.06,cost:1,lvl:1,walk:1,quick:1,cols:[]},
  gravel:{n:'Gravel path',cat:'paths',w:1,d:1,h:.05,cost:1,lvl:1,walk:1,quick:1,cols:[['Gravel',['cream','stone','clay','ink']]]},
  boards:{n:'Boardwalk',cat:'paths',w:1,d:1,h:.08,cost:2,lvl:1,walk:1,quick:1,cols:[['Wood',woods]]},
  fence:{n:'Wood fence',cat:'paths',w:1,d:1,h:.7,cost:2,lvl:1,quick:1,fence:1,cols:[['Wood',woods]]},
  wattle:{n:'Woven fence',cat:'paths',w:1,d:1,h:.6,cost:2,lvl:2,quick:1,fence:1,cols:[]},
  drystone:{n:'Dry-stone wall',cat:'paths',w:1,d:1,h:.6,cost:3,lvl:3,quick:1,fence:1,cols:[]},
  gate:{n:'Garden gate',cat:'paths',w:1,d:1,h:.8,cost:6,lvl:1,quick:1,fence:1,gate:1,cols:[['Wood',woods]]}
};
// ---- wild visitors. They come and go as they please, every one of them gentle here. Nobody in Stead ever chases or hurts anybody.
// g: where they live. w: how often they come. when: day, night, or any time. coat: their color
export const WILD={
  squirrel:{n:'Red squirrel',g:'land',w:10,coat:'ginger',t:'Hides acorns, then forgets where. That is how half the oaks got here.'}, hare:{n:'Mountain hare',g:'land',w:10,coat:'#b39a7c',t:'Turns white in winter, and is very proud of it.'}, hedgehog:{n:'Hedgehog',g:'land',w:8,when:'night',coat:'#6b523e',t:'Prickly on top and very soft underneath.'}, deer:{n:'Deer',g:'land',w:4,coat:'#b5804f',t:'Steps so quietly you only notice when she is beside you.'},
  raccoon:{n:'Raccoon',g:'land',w:6,when:'night',coat:'#8d8a86',t:'Washes everything twice, including things that were clean.'}, fox:{n:'Fox',g:'land',w:5,coat:'#d9702f',t:'The hens asked him to tea. He brought his own cup.'}, badger:{n:'Badger',g:'land',w:5,when:'night',coat:'#8a8782',t:'Keeps the tidiest house in the hills.'}, moose:{n:'Moose',g:'land',w:1,coat:'#6e4f3a',t:'Much too big for the gate, and very sorry about it.'},
  lynx:{n:'Lynx',g:'land',w:1.4,when:'night',coat:'#c9a67c',t:'Big fluffy feet, for walking on snow without a sound.'}, cougar:{n:'Mountain lion',g:'land',w:0.7,coat:'#c99a68',t:'Purrs just like a house cat, only the windows rattle.'}, wolf:{n:'Wolf',g:'land',w:0.9,when:'night',coat:'#8f9296',t:'Sings to the moon, and knows all the verses.'}, bear:{n:'Brown bear',g:'land',w:0.7,coat:'#7a5237',t:'Came for the honey. Stayed for the hug.'},
  frog:{n:'Frog',g:'water',w:10,shore:1,coat:'#79b04a',t:'Says the same thing all evening, and means it every time.'}, turtle:{n:'Painted turtle',g:'water',w:8,shore:1,coat:'#6b8a4a',t:'Never late, because he never says when he is coming.'}, trout:{n:'Rainbow trout',g:'water',w:8,coat:'#8fa58c',t:'Tickles are welcome. Hooks are not a thing here.'}, otter:{n:'Otter',g:'water',w:5,coat:'cocoa',t:'Holds hands while napping so nobody drifts away.'}, goose:{n:'Goose',g:'water',w:8,coat:'x',t:'Honks to say hello. Also to say everything else.'},
  beaver:{n:'Beaver',g:'water',w:4,coat:'#7a5238',t:'Would like a word about your bridge. It is a compliment.'}, heron:{n:'Heron',g:'water',w:4,shore:1,coat:'x',t:'Stands on one leg because two seemed showy.'}, swan:{n:'Swan',g:'water',w:3,coat:'x',t:'All calm on top, all paddling underneath.'}, seal:{n:'River seal',g:'water',w:0.9,coat:'#8d98a0',t:'Took a wrong turn at the sea and liked it here better.'}, alligator:{n:'Alligator',g:'water',w:0.4,coat:'#6d8a4e',t:'A very long way from home. That smile is a real one.'},
  robin:{n:'Robin',g:'air',w:10,coat:'x',t:'Thinks every bit of digging is a favor to him.'}, bluebird:{n:'Mountain bluebird',g:'air',w:9,coat:'x',t:'A little piece of sky that fell off and sings.'}, butterfly2:{n:'Butterfly',g:'air',w:9,hover:1,coat:'#e8883c',t:'Weighs about as much as a good idea.'}, hummingbird:{n:'Hummingbird',g:'air',w:6,hover:1,coat:'x',t:'Can fly backward, and does it mostly to show off.'}, woodpecker:{n:'Woodpecker',g:'air',w:5,coat:'x',t:'Always knocks first.'},
  raven:{n:'Raven',g:'air',w:5,coat:'x',t:'Remembers every kind face. He will remember yours.'}, kingfisher:{n:'Kingfisher',g:'air',w:4,coat:'x',t:'One blue flash and he is gone. Unless there are cuddles.'}, bat:{n:'Little brown bat',g:'air',w:6,when:'night',hover:1,coat:'#7a5a48',t:'Hears your smile before she sees it.'}, owl:{n:'Owl',g:'air',w:2.5,when:'night',coat:'#a8835c',t:'Asks who, and really does want to know.'}, eagle:{n:'Eagle',g:'air',w:0.8,coat:'#5e4634',t:'Can see your cottage from the next valley. She checks on it.'}
};
export const WILDG=[['land','Land'],['water','Water'],['air','Air']];
export const CATS = [['garden','Garden'],['animals','Animals'],['works','Materials'],['build','Buildings'],['power','Water and power'],['land','Land'],['marks','Landmarks'],['nature','Nature'],['cozy','Cozy'],['river','River'],['paths','Paths and fences']];

// ---- the land: 5 x 5 meadows, 10 tiles each. You begin in the middle one.
export const LAND = [
  ['Eagle Ledge','Pine Shoulder','Cloud Meadow','Larkspur Bank','High Birches'],
  ['Mossy Dell','Old Orchard','Bluebell Hollow','Bee Bank','Creekside'],
  ['Tarn Edge','Lupine Slope','Home Meadow','Poppy Field','Willow Bend'],
  ['Fern Gully','Clover Green','Daisy Common','Rowan Knoll','Millbrook'],
  ['Quiet Wood','Stone Ring','Heather Moor','Blossom Lane','Foxglove End']
];
export const RIVERLAND = ['Upper Bend','Otter Reach','Riverside','Reed Bank','Low Water', 'Larch Rise','Kingfisher Bank','Far Meadow','Mossy Hollow','Sunset Field'];
// what each meadow is good for. Stone, clay and iron can only be dug where they lie.
export const TRAIT=['windy','timber','windy','flowers','timber', 'iron','orchard','timber','flowers','clay', 'spring','stone','','rich','clay', 'iron','pasture','pasture','stone','rich', 'timber','stone','windy','orchard','rich',
  'quick','rich','quick','clay','quick', 'timber','iron','pasture','iron','windy'];
export const TRAITS={ timber:{n:'Tall timber',t:'Woodcutters work half as fast again.'}, stone:{n:'Good stone',t:'You can open a quarry here.'}, clay:{n:'Red clay',t:'You can dig a clay pit here.'}, iron:{n:'Iron in the hill',t:'You can dig for iron here.'},
  rich:{n:'Rich soil',t:'Crops grow a third quicker.'}, pasture:{n:'Sweet grass',t:'Animals who live here give a quarter more often.'}, windy:{n:'Windy',t:'Windmills make half as much power again.'}, quick:{n:'Fast water',t:'Water wheels and mills run half as fast again.'},
  flowers:{n:'Wildflowers',t:'Bees make honey half as fast again.'}, orchard:{n:'Old orchard',t:'Apple trees fruit half as fast again.'}, spring:{n:'Springs',t:'Wells fill half as fast again.'} };
export const landPrice=n=>Math.round(130*Math.pow(1.27,n-1)/10)*10;                                 // n = how many you have opened already, plus one
export const landNeed=n=>{ const o={}; if(n>1) o.plank=2+n*2; if(n>4) o.stone=n*2; if(n>7) o.brick=n*2-6; if(n>11) o.iron=n-6; if(n>17) o.gear=n-13; return o };

// ---- levels. Every list runs from level 1 to level 5.
export const MAXLV=5;
export const SPEED={ shop:[.8,1.1,1.5,2.1,3], raw:[1,1.4,1.9,2.6,3.6], give:[1,1.4,1.9] }, QUEUE=[2,3,4,6,8], HOLD={ raw:[8,16,28,44,64], give:[3,5,8] };
export const BED=[2,3,4,6];                                                                         // how much one bed gives
export const MARKET={ want:[12,17,24,34,48], more:[1,1.1,1.2,1.35,1.5] };                            // how many of each thing it wants, and how well it pays
export const PANTRY=[40,50,65,85,110];                                                              // what the cottage can hold of each thing
export const UPNAME={ bed:['','Raised bed','Brick bed','Cold frame'] };
export const UPNEED={
  shop:[{plank:5,stone:5},{plank:8,brick:8},{brick:14,glass:6,iron:6},{glass:12,iron:12,gear:8}],
  home:[{plank:6},{plank:10,cloth:3},{plank:16,brick:10,iron:4},{cloth:10,glass:8,gear:6}],
  raw:[{plank:5},{plank:8,stone:10},{brick:12,iron:6},{iron:14,gear:8}],
  store:[{plank:10,stone:8},{plank:16,brick:12},{brick:22,iron:10},{iron:18,gear:10,glass:10}],
  water:[{stone:10,plank:4},{brick:12,plank:8},{brick:18,iron:10},{iron:20,gear:12}],
  power:[{plank:10,stone:8},{plank:16,cloth:5},{iron:14,cloth:8},{iron:22,gear:16}],
  market:[{plank:10,stone:6},{plank:14,brick:10,cloth:5},{brick:20,glass:12,iron:8},{glass:24,cloth:14,lamp:4}],
  cottage:[{plank:14,stone:12},{plank:20,brick:20},{brick:32,glass:18,iron:12},{glass:30,iron:24,gear:14}],
  fam:[{plank:16,brick:10,cloth:8},{plank:20,brick:16,cloth:10},{brick:22,glass:12,iron:8}],
  beds:[{plank:10,cloth:4},{brick:16,cloth:8},{glass:14,iron:14},{iron:18,gear:12,cloth:12}],
  give:[{plank:3},{plank:4,glass:2}], bed:[{plank:2},{brick:3},{glass:3,iron:1}]
};
export const UPCOST={ k:[1.2,4.5,18,70], base:{ bed:22, give:50, cottage:260, market:240, fam:600 }, time:[40,150,420,1080] };
export const FROM={ log:'woodlot', stone:'quarry', clay:'claypit', sand:'sandbar', ore:'digs' };

// ---- inside the house. Seen from the front like a dollhouse: three rooms across, three floors up, and a cellar below.
// c = 0 left, 1 middle, 2 right. f = -1 cellar, 0 ground, 1 upstairs, 2 under the roof. lv = the house level that opens the spot.
export const SPOTS=[{c:1,f:-1,lv:1},{c:2,f:0,lv:2},{c:0,f:0,lv:2},{c:2,f:1,lv:3},{c:0,f:1,lv:3},{c:1,f:2,lv:4},{c:2,f:2,lv:5},{c:0,f:2,lv:5}];
export const ROOMS={
  hearth:{n:'Hearth room',w:'The heart of the house, always warm.',base:1,cost:220,need:{plank:12,stone:10}},
  bedroom:{n:'Your bedroom',w:'Yours. The quilt is always turned down.',base:1,cost:240,need:{plank:14,cloth:6}},
  kitchen:{n:'Kitchen',w:'Something is always in the oven.',cost:320,need:{plank:18,brick:14}},
  pantry:{n:'Pantry',w:'Shelves and shelves, cool and dry.',cellar:1,cost:240,need:{stone:20,plank:12}},
  washroom:{n:'Washroom',w:'A deep tub under the window.',cost:300,need:{plank:14,stone:14}},
  sewing:{n:'Sewing room',w:'Baskets of wool and a good lamp.',cost:340,need:{plank:18,cloth:8}},
  study:{n:'Study',w:'Books, maps and pressed flowers.',cost:380,need:{plank:22,glass:6}},
  sunroom:{n:'Sunroom',w:'Glass on every side, and seedlings on every shelf.',cost:400,need:{glass:16,plank:12}},
  nursery:{n:'Nursery',w:'A cradle, a rocking chair and a paper moon.',cost:360,need:{plank:18,cloth:8},soon:'Where a baby will sleep'},
  kids:{n:'Children\'s room',w:'Two beds, and a tent made of quilts.',cost:340,need:{plank:20,cloth:6},many:1,soon:'Beds for 2 children'}
};
export const ROOMLV=['Simple','Cozy','Lovely'];
// what each room gives, by its own level
export const PERK={ pets:[0,2,4], food:[5,10,15], hold:[20,40,70], wash:[10,20,30], cloth:[5,10,15], study:[5,10,15], grow:[5,10,15] };
export const PERKOF={ hearth:'pets', kitchen:'food', pantry:'hold', washroom:'wash', sewing:'cloth', study:'study', sunroom:'grow' };
export const FOODS=['bread','soup','applecake','jam','pie','tea','butter','cheese','icecream','cider','honeycake','scones','creamtea','hamper'], SEWN=['quilt','mittens','blanket','shawl','sachet'];
// colors for a room: wall, wood, cloth, bright
export const STYLES={ grass:['Mountain grass','#eceecb','#b98d55','#7f9f55','#e0a030'], meadow:['Meadow','#e3ecd8','#a87c52','#5f8f5a','#e8c65c'], apricot:['Apricot','#f7e3c8','#b07a4a','#dd8447','#f0c25a'], clay:['Clay','#f1dccb','#9a6a48','#c4694a','#dba53c'], heather:['Heather','#ebe3ee','#a78468','#8d6bab','#e3b65a'], sky:['Sky','#dfeaee','#b89874','#6d9fbd','#efcf74'], rose:['Wild rose','#f6e2e0','#b48764','#cf7f95','#e9bd62'], snow:['Snow','#f5f3ec','#c3a078','#9aa79a','#d9a441'] };

// ---- the guide: one idea to a page. p = picture, go = what the button opens
export const GUIDE={
  house:{p:'room:hearth:3:grass',n:'Your house',t:'Go inside your house',l:'Tap your cottage, then Go inside. Tap a + to add a room, and pick its colors. Each room helps a little, and the house grows outside as well.',go:['Go inside','house']},
  partner:{p:'full:{"skin":"#eab894","hair":"#6b452b","style":"short","dress":"#4f8f8b","hat":"straw","fit":"overalls","chin":"beard"}',n:'Finding a partner',t:'Find a partner',l:'Make your bedroom cozy, then open Family and invite three visitors. Choose one, gather a cake and flowers, and hold a wildflower wedding.',go:['Open Family','family']},
  children:{p:'baby:{"skin":"#eab894","hair":"#6b452b","dress":"#dba53c"}',n:'Children and birthdays',t:'Raise children',l:'A nursery makes room for a baby. Babies become children, then teenagers who help, then grown-ups. Each birthday waits until you are ready to celebrate.',go:['Open Family','family']},
  homes:{p:'obj:family:turf:linen:3',n:'Homes of their own',t:'Homes of their own',l:'When a child is grown, you choose where to build their house. With a home they can marry, and from level 2 there is room for children of their own.',go:['Open Family','family']},
  say:{p:'icon:heart',n:'Your decisions',t:'It is always your say',l:'A red dot on Family means someone has a question. Who to marry, when a baby comes, what work to do: they ask, and you decide. Not yet is always a fine answer.',go:['Open Family','family']},
  save:{p:'item:milk',n:'Saving things up',t:'Save what you need',l:'Open your basket, tap something, and choose how many to save. Helpers leave those alone, and bring in more if you are short. You can still use or sell them yourself.',go:['Open my basket','basket']},
  helpers:{p:'full:{"skin":"#cf9468","hair":"#3b2a22","style":"bun","dress":"#8fa981","hat":"scarf","fit":"gown","chin":"bare"}',n:'Helpers and jobs',t:'Helpers are in charge',l:'Helpers now live under Family, in Jobs and helpers. One person leads each job. You can choose what they do first, and what they leave alone. Your family works alongside them.',go:['See the jobs','helpers']},
  pause:{p:'icon:sit',n:'When you are away',t:'Everything waits for you',l:'When you close Stead, it all pauses. You come back to exactly the moment you left, so there is nothing to miss and nothing to catch up on.'},
  power:{p:'obj:windmill:thatch:clay:1',n:'Power',t:'How power works',l:'Water wheels, windmills and watermills make power. Bigger buildings use it. If you run short, things only slow down, and nothing ever stops. To get more, build or upgrade one of the three.',go:['See what makes power','power']},
  water:{p:'obj:well:clay::1',n:'Water',t:'How water works',l:'At first you carry water from the spring. Rain barrels, wells and river pumps bring it in by themselves. If it runs low, things grow a little slower.',go:['Open water and power','flow']},
  wild:{p:'beast:fox:x:',n:'Wild animals',t:'Wild visitors',l:'Animals wander by now and then, the big ones more rarely. Cuddle one and it joins your field guide, and you can call it back whenever you like.',go:['Open the field guide','wild']}
};

// ---- helpers
export const ROLES = {
  garden:{n:'Gardener',w:'The garden',t:'Picks, replants and waters every bed.'},
  animals:{n:'Animal keeper',w:'Animals, hives and fruit',t:'Gathers eggs, milk, wool, honey and apples, and gives cuddles.'},
  water:{n:'Water carrier',w:'Water from the spring',t:'Carries water home all day, so you do not have to.'},
  crew:{n:'Hauler',w:'Logs, stone and clay',t:'Brings in logs, stone, clay, sand and ore.'},
  maker:{n:'Maker',w:'The workshops',t:'Keeps the workshops busy. Choose what each one makes by tapping the star in it.'},
  market:{n:'Stall keeper',w:'The market',t:'Sells what people want at the full price, and keeps some back.'},
  builder:{n:'Builder',w:'Building work',t:'Upgrades go quicker, and you can have one more on the go.'},
  forage:{n:'Wanderer',w:'Wild finds',t:'Brings home wildflowers, mushrooms, pretty stones and fallen branches.'},
  rest:{n:'Just enjoying the day',t:'Strolls about and sits in the sun.'}
};
export const HELPER_COST = [70,170,340,600,950,1400,2000,2800,3800,5000,6500,8500,11000,14000,18000,23000];
export const HELPER_NAMES = ['Wren','Rowan','Isolde','Bram','Linnea','Tavish','Marlo','Fable','Ansel','Odette','Callum','Sorrel','Ingrid','Jory','Maeve','Soren'];
export const LOOK = {
  skin:['#f6d7bf','#eab894','#cf9468','#a56b43','#7c4a2d','#56321f'],
  hair:['#3b2a22','#6b452b','#a5673a','#d8a453','#ead9b0','#b9b4ac','#b2502f','#7a4f83'],
  style:['long','bun','braid','short','curly'],
  dress:['#c4694a','#9a78b5','#dba53c','#4f8f8b','#d98aa0','#8fa981','#efe6d2','#6f4a72','#5b7ca3'],
  hat:['none','straw','crown','scarf'], fit:['gown','overalls'], chin:['bare','beard']
};
export const LOOK_NAME = { overalls:'Trousers', gown:'Dress', beard:'Beard', bare:'None', long:'Long', bun:'Bun', braid:'Braid', short:'Short', curly:'Curly', none:'None', straw:'Straw hat', crown:'Flower crown', scarf:'Headscarf' };

// ---- family. Partners always come from over the hills, never from the homestead. Only grown-ups marry. Nobody ever dies, leaves or falls out.
export const NAMES={ she:['Ailsa','Bryony','Clover','Della','Effie','Flora','Greta','Hazel','Iris','Juniper','Lark','Mabel','Nell','Opal','Posy','Romy','Saskia','Thea','Willa','Yarrow'], he:['Alder','Beck','Corwin','Dashiell','Emrys','Finlay','Gideon','Hamish','Idris','Jasper','Kit','Lachlan','Magnus','Nico','Oren','Perrin','Quill','Ruadhan','Silas','Tobias'] };
export const GIFTS={ garden:{n:'a green thumb',t:'Talks to seedlings, and they seem to listen.'}, animals:{n:'a way with animals',t:'Has never once been pecked.'}, crew:{n:'strong arms',t:'Carries two logs and whistles.'}, maker:{n:'clever hands',t:'Can mend anything with a bit of string.'}, market:{n:'a friendly word',t:'Knows everyone at the market by name.'}, forage:{n:'sharp eyes',t:'Finds mushrooms where nobody else looks.'} };
export const STAGE={ baby:{n:'Baby',t:4*3600,next:'child'}, child:{n:'Child',t:6*3600,next:'teen'}, teen:{n:'Teenager',t:6*3600,next:'adult'}, adult:{n:'Grown up'} }, EXPECT=14*3600, DINNER=3600; // hours of play, since everything waits while the game is closed
// how big the baby is by now, week by week
export const WEEKS=[[1,'a poppy seed'],[5,'an apple pip'],[7,'a blueberry'],[9,'a cherry'],[11,'a fig'],[13,'a peach'],[16,'an apple'],[19,'a potato'],[22,'an ear of corn'],[25,'a cauliflower'],[28,'a cabbage'],[32,'a winter squash'],[36,'a honeydew melon'],[39,'a small pumpkin']];
// what each birthday is made of, and what a wedding takes. A cake can be any of these.
export const CAKES=['applecake','honeycake','pie'], PARTY={ child:{blanket:1,milk:4}, teen:{mittens:1,bread:3}, adult:{quilt:1,cider:2} }, WEDDING={wildflower:12,bouquet:2,cider:3}, MEALS=['soup','bread','cheese','pie','scones'];
export const MAXKIN=40, HOUSEW={wildflower:8,cider:2};                                               // how many can live here at once, and what a child's wedding takes (and a cake)
export const HEADS=8;                                                                                 // hired helpers: one to lead each job. After that the family grows into the work

// ---- neighbours who send notes. {i} becomes the things they are hoping for.
export const FOLK = [
  {n:'Maren, the miller',l:['The mill is quiet today and I keep thinking about {i}.','If you have {i} to spare, I will bring the good flour sacks back.']},
  {n:'Old Tam',l:['My knees say rain. A little parcel with {i} would cheer me up.','I walked past your gate and could not stop thinking about {i}.']},
  {n:'Isla, from the school',l:['The children are drawing the farm this week. Could we borrow {i}?','We are having a picnic lesson. {i} would make their day.']},
  {n:'Fenwick, the postman',l:['It is a long road up the hill. I would happily carry {i} back down.','No letters today, only a wish for {i}.']},
  {n:'Odile, who paints',l:['I would love to paint {i} before the light goes.','My table looks bare. {i} would be just the thing.']},
  {n:'The twins at Tarn End',l:['We made a wish at the standing stones. It was for {i}.','Our gran says you have the best {i} in the hills.']},
  {n:'Hester, at the inn',l:['Guests keep asking about your {i}. Could you send some up?','I am setting the long table tonight and need {i}.']},
  {n:'Juniper, the fiddler',l:['I will trade you a song and some coins for {i}.','Playing at the village green tomorrow. {i} would keep me going.']}
];

// ---- the story of the homestead. Each chapter is a few goals, in any order, with no clock on them.
// h: things built, l: a building at a level, m: things made or gathered, s: things done, n: how many of something you have
export const CHAPTERS=[
  {n:'A patch of your own',g:[{t:'Pick a bed of crops',s:'pick',c:2},{t:'Gather eggs',s:'gather',c:3},{t:'Sell something at the stall',s:'sell',c:1},{t:'Carry water from the spring',s:'carry',c:1}],r:60,i:{log:8}},
  {n:'Axe and saw',g:[{t:'Build a woodcutter',h:'woodlot',c:1},{t:'Build a sawmill',h:'sawmill',c:1},{t:'Saw planks',m:'plank',c:4},{t:'Send a neighbor what they asked for',s:'note',c:1}],r:90,i:{plank:6,stone:4}},
  {n:'Room to grow',g:[{t:'Open a new meadow',n:'land',c:2},{t:'Build a rain barrel',h:'barrel',c:1},{t:'Have 4 animals',n:'an',c:4},{t:'Have 4 garden beds',h:'bed',c:4}],r:110,i:{stone:10}},
  {n:'Stone and smoke',g:[{t:'Open a quarry',h:'quarry',c:1},{t:'Build a bakehouse',h:'bakehouse',c:1},{t:'Bake something',s:'bake',c:2},{t:'Upgrade your cottage to level 2',l:'cottage',c:2}],r:160,i:{plank:10}},
  {n:'Many hands',g:[{t:'Build a home for a helper',n:'beds',c:1},{t:'Invite a helper',n:'he',c:1},{t:'Dig a well',h:'well',c:1},{t:'Upgrade the market to level 2',l:'stall',c:2}],r:220,i:{stone:16,plank:8}},
  {n:'Red clay',g:[{t:'Dig a clay pit',h:'claypit',c:1},{t:'Build a kiln',h:'kiln',c:1},{t:'Fire bricks',m:'brick',c:12},{t:'Build a storehouse',h:'storehouse',c:1}],r:300,i:{brick:10}},
  {n:'Down to the river',g:[{t:'Open a meadow by the river',n:'river',c:1},{t:'Build a sand bar',h:'sandbar',c:1},{t:'Make glass',m:'glass',c:6},{t:'Weave cloth',m:'cloth',c:4}],r:400,i:{cloth:4,brick:8}},
  {n:'Turning wheels',g:[{t:'Make 5 power from wind or water',n:'power',c:5},{t:'Build a river pump',h:'pump',c:1},{t:'Upgrade your cottage to level 3',l:'cottage',c:3},{t:'Upgrade a workshop to level 3',n:'shop3',c:1}],r:600,i:{glass:10}},
  {n:'Fire and iron',g:[{t:'Dig for iron',h:'digs',c:1},{t:'Build a forge',h:'forge',c:1},{t:'Forge ironwork',m:'iron',c:10},{t:'Build a bridge to the far bank',n:'bridge',c:1}],r:900,i:{iron:10}},
  {n:'The road to market',g:[{t:'Upgrade the market to level 3',l:'stall',c:3},{t:'Fill 3 merchant orders',s:'order',c:3},{t:'Open a tea room',h:'tearoom',c:1},{t:'Pack picnic hampers',m:'hamper',c:3}],r:1400,i:{gear:8}},
  {n:'Something grand',g:[{t:'Finish a landmark',n:'marks',c:1},{t:'Upgrade your cottage to level 4',l:'cottage',c:4},{t:'Have 25 animals',n:'an',c:25},{t:'Open 15 meadows',n:'land',c:15}],r:3000,i:{gear:12,lamp:4}},
  {n:'The whole valley',g:[{t:'Finish all 4 landmarks',n:'marks',c:4},{t:'Upgrade your cottage to level 5',l:'cottage',c:5},{t:'Hold a fair',s:'fair',c:1},{t:'Open 25 meadows',n:'land',c:25}],r:10000,i:{lamp:10}},
  {n:'A bigger home',g:[{t:'Add 3 rooms to your house',n:'rooms',c:3},{t:'Make your bedroom a room for two',n:'two',c:1},{t:'Make any room lovely',n:'lovely',c:1}],r:2500,i:{cloth:12,glass:12}},
  {n:'A family of your own',g:[{t:'Find a partner',n:'wed',c:1},{t:'Welcome a baby',n:'kids',c:1},{t:'Celebrate a birthday',s:'birthday',c:1},{t:'Raise a teenager',n:'grown',c:1}],r:4000,i:{cloth:20,glass:12}},
  {n:'A valley full of family',g:[{t:'Build a home for a grown child',n:'homes',c:1},{t:'Hold a child\'s wedding',n:'couples',c:1},{t:'Welcome a grandchild',n:'grand',c:1},{t:'Have 15 in the family',n:'kin',c:15}],r:9000,i:{lamp:4,gear:10}}
];
// small extra ideas, for ever
export const LATER = [
  {n:'Pick {c} beds of crops',k:'pick',c:[4,8],r:35}, {n:'Cuddle {c} animals',k:'pet',c:[3,6],r:30}, {n:'Water {c} beds',k:'water',c:[3,6],r:25}, {n:'Gather {c} gifts from your animals and trees',k:'gather',c:[5,10],r:35},
  {n:'Make {c} things in the workshops',k:'make',c:[2,4],r:50}, {n:'Place {c} new things',k:'place',c:[3,6],r:30}, {n:'Find {c} treasures in the grass',k:'find',c:[3,5],r:30}, {n:'Send {c} neighbors what they asked for',k:'note',c:[1,3],r:50},
  {n:'Sit a while and watch the hills',k:'sit',c:[1,1],r:25}, {n:'Welcome a new animal',k:'animal',c:[1,1],r:50}, {n:'Give an animal a flower crown',k:'crown',c:[1,1],r:30}, {n:'Upgrade a building',k:'upgrade',c:[1,1],r:80}, {n:'Cuddle a wild visitor',k:'wild',c:[1,1],r:60}
];
export const levelAt = l => l<=1?0:Math.round(30*(l-1)+20*(l-1)*(l-1)+2.2*Math.pow(l-1,3)); // xp needed to reach level l
export const MAX_LVL = 40;
