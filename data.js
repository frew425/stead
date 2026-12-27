// Stead: everything you can grow, raise, build, make and say.
// To add something new, add a line here and (if it has a new shape) a model in models.js.

// ---- the map. 70 x 50 tiles in meadows of 10. Meadows 0-24 are the first 5 x 5; 25-29 lie along the river, 30-34 on the far bank.
// Numbers never change once released, so old homesteads always open just as they were left.
export const NX=70, NZ=50, PS=10, HALF=25, COLS=7, ROWS=5;
export const px=p=>p<25?p%5:p<30?5:6, pz=p=>p<25?p/5|0:p<30?p-25:p-30, parcelAt=(c,r)=>c<0||r<0||c>=COLS||r>=ROWS?-1:c<5?r*5+c:c===5?25+r:30+r;
export const parcelOf=(x,z)=>x<0||z<0||x>=NX||z>=NZ?-1:parcelAt(Math.floor(x/PS),Math.floor(z/PS));
export const riverX=z=>30.4+1.5*Math.sin(z*.085)+.7*Math.sin(z*.23), RIVER=1.5, WL=-.42;            // middle of the river, half its width, water level
export const river=(x,z)=>x>=0&&z>=0&&x<NX&&z<NZ&&Math.abs(x-HALF+.5-riverX(z-HALF+.5))<RIVER;     // is this tile water?
export const VERSION=2;                                                                             // raise when a save holds things an older game would not understand

// ---- shown once after an update
export const NEWS = { id:'river', t:'The river is open', l:'Ten new meadows lie to the east, on both banks. There is plenty to build by the water, and garden beds near it stay watered by themselves.', p:['obj:watermill:turf:linen','obj:footbridge:wood:','obj:rowboat:teal:','obj:lilies:rose:','item:flour','beast:otter:cocoa:'] };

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
  crown:{n:'Flower crowns',sell:26}, flour:{n:'Flour',sell:36}, paper:{n:'Flower paper',sell:46}, honeycake:{n:'Honey cake',sell:90}, scones:{n:'Blueberry scones',sell:134}, mittens:{n:'Mittens',sell:58}, blanket:{n:'Blankets',sell:84}, shawl:{n:'Shawls',sell:104}
};

// ---- crops. t = seconds to grow without water (watering makes it quicker). Ripe crops wait forever.
export const CROPS = {
  carrot:{lvl:1,t:45,cost:2,y:3}, potato:{lvl:1,t:90,cost:3,y:3}, lavender:{lvl:1,t:140,cost:4,y:3}, wheat:{lvl:2,t:170,cost:5,y:3},
  strawberry:{lvl:2,t:240,cost:7,y:3}, chamomile:{lvl:3,t:280,cost:8,y:3}, sunflower:{lvl:3,t:340,cost:9,y:3}, cabbage:{lvl:4,t:420,cost:10,y:3},
  tomato:{lvl:5,t:500,cost:12,y:3}, blueberry:{lvl:6,t:600,cost:14,y:3}, pumpkin:{lvl:7,t:780,cost:18,y:3}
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
  bread:{at:'bakehouse',in:{wheat:2},t:60}, soup:{at:'bakehouse',in:{carrot:2,potato:1,mushroom:1},t:60}, applecake:{at:'bakehouse',in:{apple:2,egg:1,wheat:1},t:110},
  jam:{at:'bakehouse',in:{strawberry:2,honey:1},t:130}, pie:{at:'bakehouse',in:{pumpkin:1,wheat:1,egg:1},t:170},
  honeycake:{at:'bakehouse',in:{flour:1,honey:1,egg:1},t:120}, scones:{at:'bakehouse',in:{flour:1,blueberry:2},t:150},
  flour:{at:'watermill',in:{wheat:2},t:50}, paper:{at:'watermill',in:{wildflower:3,wheat:1},t:80},
  crown:{at:'herbhouse',in:{wildflower:3},t:40}, sachet:{at:'herbhouse',in:{lavender:2},t:60}, bouquet:{at:'herbhouse',in:{wildflower:2,sunflower:1},t:70},
  tea:{at:'herbhouse',in:{chamomile:2},t:90}, candle:{at:'herbhouse',in:{honey:1,lavender:1},t:110}, balm:{at:'herbhouse',in:{honey:1,chamomile:1},t:130},
  cheese:{at:'creamery',in:{goatmilk:2},t:120}, butter:{at:'creamery',in:{milk:2},t:120}, icecream:{at:'creamery',in:{milk:2,blueberry:1},t:170},
  mittens:{at:'loom',in:{wool:1,fluff:1},t:130}, blanket:{at:'loom',in:{wool:2,lavender:1},t:180}, shawl:{at:'loom',in:{fleece:2},t:220}
};

// ---- things you can place. w,d = footprint in tiles, h = height for tapping, cols = colour choices
const roofs=['turf','thatch','clay','heather','teal','ink','rose'], cloth=['clay','heather','mustard','teal','rose','sage','linen','plum','poppy','sky'];
const woods=['wood','bark','white','sage','teal','heather'];
export const THINGS = {
  // garden
  bed:{n:'Garden bed',cat:'garden',w:2,d:2,h:.5,cost:12,lvl:1,walk:1,cols:[['Edging',woods]],t:'Tap it to plant. Ripe crops wait for you.'},
  well:{n:'Stone well',cat:'garden',w:1,d:1,h:1.6,cost:80,lvl:3,cols:[['Roof',roofs]],t:'Keeps every bed within a few steps watered.'},
  hive:{n:'Beehive',cat:'garden',w:1,d:1,h:1,cost:70,lvl:2,gives:'honey',every:200,cols:[['Hive',['thatch','white','sky','rose','sage']]],t:'Bees make honey from your wildflowers.'},
  apple:{n:'Apple tree',cat:'garden',w:1,d:1,h:2.4,cost:45,lvl:2,gives:'apple',every:180,y:2,cols:[],t:'Apples ripen again and again.'},
  scarecrow:{n:'Friendly scarecrow',cat:'garden',w:1,d:1,h:1.4,cost:25,lvl:1,cols:[['Shirt',cloth]],t:'The crows just come to visit him.'},
  barrow:{n:'Flower barrow',cat:'garden',w:1,d:1,h:.8,cost:22,lvl:2,cols:[['Barrow',cloth]]},
  // homes for animals
  coop:{n:'Hen house',cat:'animals',w:2,d:2,h:1.6,cost:60,lvl:1,homes:4,cols:[['Roof',roofs],['Walls',['linen','wood','rose','sage','sky','mustard']]],t:'Room for 4 hens.'},
  hutch:{n:'Rabbit hutch',cat:'animals',w:2,d:1,h:1.1,cost:60,lvl:2,homes:4,cols:[['Roof',roofs],['Walls',['wood','linen','sage','sky','rose']]],t:'Room for 4 rabbits.'},
  barn:{n:'Barn',cat:'animals',w:3,d:3,h:2.9,cost:160,lvl:2,homes:4,cols:[['Roof',roofs],['Walls',['clay','wood','linen','sage','teal','plum']]],t:'Room for 4 sheep, goats, cows or alpacas.'},
  pond:{n:'Duck pond',cat:'animals',w:3,d:3,h:.4,cost:80,lvl:3,homes:4,cols:[],t:'Room for 4 ducks.'},
  trough:{n:'Water trough',cat:'animals',w:1,d:1,h:.5,cost:12,lvl:1,cols:[['Wood',woods]]},
  hay:{n:'Hay bales',cat:'animals',w:1,d:1,h:.9,cost:10,lvl:1,cols:[]},
  // buildings
  cottage:{n:'Cottage',cat:'none',w:3,d:3,h:3.1,cost:0,lvl:99,homes:6,cols:[['Roof',roofs],['Walls',['linen','white','rose','sky','sage','honey','stone']]]},
  stall:{n:'Market stall',cat:'none',w:2,d:2,h:2,cost:0,lvl:99,cols:[['Awning',cloth]]},
  bakehouse:{n:'Bakehouse',cat:'build',w:2,d:2,h:2.2,cost:140,lvl:2,shop:1,cols:[['Roof',roofs]],t:'Bread, soup, cakes, jam and pies.'},
  wagon:{n:'Painted wagon',cat:'build',w:2,d:2,h:2.3,cost:110,lvl:2,beds:1,cols:[['Wagon',cloth],['Roof',['linen','sage','mustard','rose','sky']]],t:'A home for 1 helper.'},
  herbhouse:{n:'Herb house',cat:'build',w:2,d:2,h:2.2,cost:150,lvl:3,shop:1,cols:[['Roof',roofs]],t:'Tea, candles, sachets and flower crowns.'},
  creamery:{n:'Creamery',cat:'build',w:2,d:2,h:2.2,cost:220,lvl:4,shop:1,cols:[['Roof',roofs]],t:'Butter, cheese and ice cream.'},
  yurt:{n:'Yurt',cat:'build',w:3,d:3,h:2.2,cost:240,lvl:4,beds:2,cols:[['Band',cloth],['Canvas',['linen','white','cream','sage','rose']]],t:'A home for 2 helpers.'},
  loom:{n:'Weaving tent',cat:'build',w:2,d:2,h:2,cost:260,lvl:5,shop:1,cols:[['Cloth',cloth]],t:'Blankets, mittens and shawls.'},
  windmill:{n:'Windmill',cat:'build',w:2,d:2,h:4.2,cost:320,lvl:6,cols:[['Cap',roofs],['Sails',cloth]],t:'Turns slowly all day. Just for the view.'},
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
  tub:{n:'Wood-fired tub',cat:'cozy',w:2,d:2,h:.9,cost:90,lvl:4,cols:[]},
  birdbath:{n:'Bird bath',cat:'cozy',w:1,d:1,h:.8,cost:20,lvl:2,cols:[]},
  // along the river. on: water = every tile in the river, bank = half on land and half over the water (wet = columns over water), across = from bank to bank
  // cross = people and animals can walk on it, deck and arch = how high they stand
  watermill:{n:'Watermill',cat:'river',w:3,d:3,h:2.9,cost:260,lvl:4,on:'bank',wet:1,shop:1,cols:[['Roof',roofs],['Walls',['linen','white','rose','sky','sage','honey']]],t:'Flour for new cakes and scones, and paper from flowers.'},
  footbridge:{n:'Footbridge',cat:'river',w:5,d:1,h:.9,cost:40,lvl:2,on:'across',walk:1,cross:1,deck:.1,arch:.42,cols:[['Wood',woods]],t:'A little way over the water.'},
  stonebridge:{n:'Stone bridge',cat:'river',w:6,d:2,h:1.1,cost:120,lvl:4,on:'across',walk:1,cross:1,deck:.12,arch:.55,cols:[],t:'Wide enough for the cows.'},
  dock:{n:'Little dock',cat:'river',w:3,d:2,h:.5,cost:50,lvl:2,on:'bank',wet:2,walk:1,cross:1,deck:.12,arch:0,cols:[['Cushions',cloth]],t:'For sitting with your feet in the water.'},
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
export const CATS = [['garden','Garden'],['animals','Animals'],['build','Buildings'], ['land','New land'],['nature','Nature'],['cozy','Cozy'], ['river','River'],['paths','Paths and fences']];

// ---- the land: 5 x 5 meadows, 10 tiles each. You begin in the middle one.
export const LAND = [
  ['Eagle Ledge','Pine Shoulder','Cloud Meadow','Larkspur Bank','High Birches'],
  ['Mossy Dell','Old Orchard','Bluebell Hollow','Bee Bank','Creekside'],
  ['Tarn Edge','Lupine Slope','Home Meadow','Poppy Field','Willow Bend'],
  ['Fern Gully','Clover Green','Daisy Common','Rowan Knoll','Millbrook'],
  ['Quiet Wood','Stone Ring','Heather Moor','Blossom Lane','Foxglove End']
];
export const RIVERLAND = ['Upper Bend','Otter Reach','Riverside','Reed Bank','Low Water', 'Larch Rise','Kingfisher Bank','Far Meadow','Mossy Hollow','Sunset Field'];
export const LAND_COST = [120,180,260,340,440,540,660,780,900,1050,1200,1350,1500,1700,1900,2100,2300,2500,2700,2900,3100,3300,3500,3800];

// ---- helpers
export const ROLES = {
  garden:{n:'Gardener',w:'The garden',t:'Picks, replants and waters every bed.'},
  animals:{n:'Animal keeper',w:'Animals, hives and fruit',t:'Gathers eggs, milk, wool, honey and apples, and gives cuddles.'},
  maker:{n:'Maker',w:'The workshops',t:'Makes things from what you can spare in the basket.'},
  market:{n:'Stall keeper',w:'The market stall',t:'Sells extras and always leaves some in the basket.'},
  forage:{n:'Wanderer',w:'Wild finds',t:'Brings home wildflowers, mushrooms and pretty stones.'},
  rest:{n:'Just enjoying the day',t:'Strolls about and sits in the sun.'}
};
export const HELPER_COST = [70,130,200,280,360,460,560,680,800,950];
export const HELPER_NAMES = ['Wren','Rowan','Isolde','Bram','Linnea','Tavish','Marlo','Fable','Ansel','Odette','Callum','Sorrel','Ingrid','Jory','Maeve','Soren'];
export const LOOK = {
  skin:['#f6d7bf','#eab894','#cf9468','#a56b43','#7c4a2d','#56321f'],
  hair:['#3b2a22','#6b452b','#a5673a','#d8a453','#ead9b0','#b9b4ac','#b2502f','#7a4f83'],
  style:['long','bun','braid','short','curly'],
  dress:['#c4694a','#9a78b5','#dba53c','#4f8f8b','#d98aa0','#8fa981','#efe6d2','#6f4a72','#5b7ca3'],
  hat:['none','straw','crown','scarf']
};
export const LOOK_NAME = { long:'Long', bun:'Bun', braid:'Braid', short:'Short', curly:'Curly', none:'None', straw:'Straw hat', crown:'Flower crown', scarf:'Headscarf' };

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

// ---- first little suggestions, then gentle ones for ever. None of them expire.
export const FIRST = [
  {id:'f1',n:'Pick the ripe carrots',k:'pick',c:1,r:15}, {id:'f2',n:'Plant something in an empty bed',k:'plant',c:1,r:15}, {id:'f3',n:'Say hello to a hen',k:'pet',c:1,r:15},
  {id:'f4',n:'Sell something from your basket',k:'sell',c:1,r:20}, {id:'f5',n:'Place something pretty',k:'place',c:1,r:20}, {id:'f6',n:'Gather 3 eggs',k:'gather',c:3,r:25},
  {id:'f7',n:'Send a neighbour what they asked for',k:'note',c:1,r:40}, {id:'f8',n:'Open a new meadow',k:'land',c:1,r:50}, {id:'f9',n:'Invite a helper',k:'helper',c:1,r:50}, {id:'f10',n:'Make something in a workshop',k:'make',c:1,r:40}
];
export const LATER = [
  {n:'Pick {c} beds of crops',k:'pick',c:[4,8],r:35}, {n:'Cuddle {c} animals',k:'pet',c:[3,6],r:30}, {n:'Water {c} beds',k:'water',c:[3,6],r:25}, {n:'Gather {c} gifts from your animals and trees',k:'gather',c:[5,10],r:35},
  {n:'Make {c} things in the workshops',k:'make',c:[2,4],r:50}, {n:'Place {c} new things',k:'place',c:[3,6],r:30}, {n:'Find {c} treasures in the grass',k:'find',c:[3,5],r:30}, {n:'Send {c} neighbours what they asked for',k:'note',c:[1,3],r:50},
  {n:'Sit a while and watch the hills',k:'sit',c:[1,1],r:25}, {n:'Plant {c} beds',k:'plant',c:[3,6],r:30},
  {n:'Open the next meadow',k:'land',c:[1,1],r:80}, {n:'Welcome a new animal',k:'animal',c:[1,1],r:50}, {n:'Invite another helper',k:'helper',c:[1,1],r:60}, {n:'Give an animal a flower crown',k:'crown',c:[1,1],r:30}, {n:'Sell something at the stall',k:'sell',c:[1,1],r:20}
];
export const levelAt = l => l<=1?0:Math.round(18*(l-1)+9*(l-1)*(l-1)*1.25); // xp needed to reach level l
export const MAX_LVL = 30;
