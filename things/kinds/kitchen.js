// Kitchen: appliances, cupboards, cookware, tools, what a table is laid with.
import { K, family } from './core.js';
family('kit');
const CAB = [0xf1ece0, 0xe4dfd2, 0x9db4ae, 0x6f8c93, 0xb9824e, 0x8a5a34, 0x5d7360, 0x3f5866, 0xd9c49a], ENAMEL = [0xf4f1ea, 0xd8d9d6, 0x2c2e31, 0xb7bcc0], RETRO = [0x8fc4bd, 0xf0d9a0, 0xe0725a, 0xf2efe6], POT = [0xb3352c, 0x2c5a7c, 0xe08a2c, 0x3c6a4c, 0x35383c], CROCK = [0xf4efe4, 0x3f7f9a, 0xd8743c, 0xe8b93c, 0x6d8f5c, 0xb23f3a, 0x2f4660];

// ---------- appliances ----------
K('fridge', 'Refrigerator', [.84, 1.78, .76], 108, 'machine', 1099, 'open', 'kitchen appliance', { in: { l: 590, n: 5, door: 'double', cold: 1 }, pow: 150, plug: 1, tints: ENAMEL });
K('fridge_retro', 'Old round-top refrigerator', [.74, 1.52, .72], 92, 'machine', 380, 'open', 'kitchen appliance old', { in: { l: 300, n: 4, door: 'hinge', cold: 1 }, pow: 210, plug: 1, tints: RETRO });
K('mini_fridge', 'Mini fridge', [.48, .84, .5], 24, 'machine', 189, 'open', 'kitchen appliance office motel', { in: { l: 90, n: 3, door: 'hinge', cold: 1 }, pow: 80, plug: 1, top: 1, tints: ENAMEL });
K('chest_freezer', 'Chest freezer', [1.12, .86, .62], 44, 'machine', 329, 'open', 'garage appliance', { in: { l: 280, n: 1, door: 'lid', cold: 2 }, pow: 120, plug: 1, top: 1 });
K('stove_gas', 'Gas range', [.76, 1.08, .68], 74, 'machine', 749, 'switch open', 'kitchen appliance stove', { gas: 1, fix: 'gas', oven: 1, in: { l: 140, n: 2, door: 'hinge' }, heat: [[-.19, .12], [.19, .12], [-.19, -.14], [.19, -.14]], hob: .915, tints: ENAMEL });
K('stove_electric', 'Electric range', [.76, 1.08, .68], 68, 'machine', 649, 'switch open', 'kitchen appliance stove', { pow: 8000, plug: 2, oven: 1, in: { l: 150, n: 2, door: 'hinge' }, heat: [[-.19, .12], [.19, .12], [-.19, -.14], [.19, -.14]], hob: .905, tints: ENAMEL });
K('range_hood', 'Range hood', [.76, .24, .5], 9, 'steel', 129, 'switch', 'kitchen appliance', { wall: 1.62, fix: 'wall', pow: 90, plug: 1, lamp: [.02, 2.2, 0xffe9c0, .5] });
K('microwave', 'Microwave', [.5, .3, .38], 14, 'electric', 99, 'open switch', 'kitchen appliance counter', { in: { l: 25, n: 1, door: 'hinge' }, pow: 1100, plug: 1, top: 1, heat: [[0, 0]], tints: [0x2c2e31, 0xeceae4, 0xb7bcc0] });
K('dishwasher', 'Dishwasher', [.6, .9, .62], 46, 'machine', 549, 'open switch', 'kitchen appliance', { in: { l: 110, n: 2, door: 'hinge' }, pow: 1300, plug: 1, pipe: 1, fix: 'pipe', top: 1, tints: ENAMEL });
K('kitchen_sink', 'Kitchen sink', [.92, .92, .62], 41, 'wood', 420, 'wash open', 'kitchen fixture', { pipe: 1, fix: 'pipe', tap: [0, 1.16, -.06], in: { l: 90, n: 1, door: 'double' }, top: [[.92, -.46, .16, .46, .31]], tints: CAB });
K('counter', 'Kitchen counter', [.6, .92, .62], 36, 'wood', 260, 'open', 'kitchen storage', { fix: 'wall', in: { l: 150, n: 2, door: 'hinge' }, top: 1, tints: CAB });
K('counter_wide', 'Wide kitchen counter', [.92, .92, .62], 52, 'wood', 360, 'open', 'kitchen storage', { fix: 'wall', in: { l: 230, n: 2, door: 'double' }, top: 1, tints: CAB });
K('counter_drawers', 'Counter with drawers', [.46, .92, .62], 38, 'wood', 310, 'open', 'kitchen storage', { fix: 'wall', in: { l: 100, n: 4, door: 'drawer' }, top: 1, tints: CAB });
K('counter_corner', 'Corner counter', [.92, .92, .92], 60, 'wood', 420, 'open', 'kitchen storage', { fix: 'wall', in: { l: 260, n: 2, door: 'hinge' }, top: 1, tints: CAB });
K('wall_cabinet', 'Wall cabinet', [.6, .74, .34], 17, 'wood', 145, 'open', 'kitchen storage', { wall: 1.42, fix: 'wall', in: { l: 110, n: 3, door: 'hinge' }, tints: CAB });
K('wall_cabinet_wide', 'Wide wall cabinet', [.92, .74, .34], 25, 'wood', 210, 'open', 'kitchen storage', { wall: 1.42, fix: 'wall', in: { l: 170, n: 3, door: 'double' }, tints: CAB });
K('kitchen_island', 'Kitchen island', [1.5, .92, .82], 88, 'wood', 890, 'open', 'kitchen storage', { in: { l: 360, n: 2, door: 'double' }, top: 1, tints: CAB });
K('pantry', 'Pantry cupboard', [.92, 2.06, .5], 62, 'wood', 420, 'open', 'kitchen storage food', { in: { l: 620, n: 6, door: 'double' }, tints: CAB });
K('kitchen_cart', 'Kitchen cart', [.72, .9, .45], 21, 'wood', 129, 'open', 'kitchen storage', { in: { l: 90, n: 2, door: 'open' }, top: 1 });
K('toaster', 'Toaster', [.28, .2, .18], 1.6, 'steel', 32, 'switch', 'kitchen appliance counter', { pow: 850, plug: 1, heat: [[0, 0]], tints: [0xc3c8cc, 0x2c2e31, 0xb3352c, 0x8fc4bd] });
K('toaster_oven', 'Toaster oven', [.46, .27, .34], 6.4, 'steel', 79, 'open switch', 'kitchen appliance counter', { pow: 1500, plug: 1, in: { l: 18, n: 1, door: 'hinge' }, heat: [[0, 0]], oven: 1 });
K('blender', 'Blender', [.18, .4, .2], 3.4, 'electric', 59, 'switch', 'kitchen appliance counter', { pow: 700, plug: 1, liq: 1.6, tints: [0x2c2e31, 0xb3352c, 0xf4f1ea] });
K('stand_mixer', 'Stand mixer', [.25, .36, .37], 11.5, 'steel', 329, 'switch', 'kitchen appliance counter', { pow: 325, plug: 1, liq: 4.5, tints: [0xb3352c, 0x8fc4bd, 0xf4f1ea, 0x35383c, 0x3f5866] });
K('coffee_maker', 'Coffee maker', [.2, .35, .26], 2.3, 'electric', 39, 'switch drink', 'kitchen appliance counter office', { pow: 900, plug: 1, liq: 1.8 });
K('kettle', 'Kettle', [.22, .24, .18], 1.1, 'steel', 28, 'cook pour', 'kitchen cookware', { liq: 1.9, tints: [0xc3c8cc, 0xb3352c, 0x2c5a7c] });
K('rice_cooker', 'Rice cooker', [.28, .26, .28], 3.1, 'electric', 45, 'open switch', 'kitchen appliance counter', { pow: 500, plug: 1, liq: 3, heat: [[0, 0]] });
K('slow_cooker', 'Slow cooker', [.38, .27, .28], 5.2, 'ceramic', 49, 'open switch', 'kitchen appliance counter', { pow: 240, plug: 1, liq: 6, heat: [[0, 0]], tints: [0xc3c8cc, 0xb3352c, 0x2c2e31] });
K('air_fryer', 'Air fryer', [.28, .33, .36], 5, 'electric', 89, 'open switch', 'kitchen appliance counter', { pow: 1500, plug: 1, in: { l: 5, n: 1, door: 'drawer' }, heat: [[0, 0]], oven: 1 });
K('hot_plate', 'Hot plate', [.28, .09, .28], 1.9, 'electric', 27, 'switch', 'kitchen appliance motel', { pow: 1000, plug: 1, heat: [[0, 0]], hob: .09 });
K('water_dispenser', 'Water cooler', [.31, 1, .34], 14, 'electric', 159, 'drink switch', 'kitchen office gym', { pow: 90, plug: 1, liq: 19 });
K('jug5', 'Five-gallon water jug', [.27, .49, .27], 19.6, 'plastic', 9.5, 'drink pour', 'water', { liq: 19, full: 'water', stack: 1 });
K('kitchen_trash', 'Kitchen trash can', [.4, .66, .3], 2.6, 'plastic', 29, 'open', 'kitchen trash', { in: { l: 50, n: 1, door: 'lid' }, tints: [0xb7bcc0, 0x2c2e31, 0xf4f1ea] });
K('recycle_bin', 'Recycling bin', [.42, .42, .34], 1.4, 'plastic', 14, 'open', 'kitchen trash office', { in: { l: 40, n: 1, door: 'open' } });

// ---------- to cook in ----------
const pan = (id, n, s, kg, mat, p, liq, more) => K(id, n, s, kg, mat, p, 'cook swing', 'kitchen cookware', { liq, vessel: 1, ...more });
pan('skillet', 'Cast-iron skillet', [.3, .06, .46], 2.3, 'iron', 24.97, 1.2, { tags: ['kitchen', 'cookware', 'weapon'], hit: { dmg: 32, time: .62, reach: 1.45, type: 'club' } });
pan('pan_nonstick', 'Nonstick pan', [.28, .06, .47], .9, 'steel', 18, 1.4);
pan('saucepan', 'Saucepan', [.2, .13, .4], .95, 'steel', 22, 2.2);
pan('stockpot', 'Stockpot', [.36, .27, .29], 2.6, 'steel', 39, 11);
pan('dutch_oven', 'Dutch oven', [.36, .2, .27], 5.6, 'iron', 59, 5.2, { tints: POT, lid: 1 });
pan('comal', 'Comal', [.29, .025, .41], 1.7, 'iron', 16.5, 0, { flat: 1 });
pan('wok', 'Wok', [.34, .12, .56], 1.5, 'steel', 34, 3.4);
pan('griddle_pan', 'Two-burner griddle', [.27, .03, .5], 3.9, 'iron', 36, 0, { flat: 1 });
pan('roasting_pan', 'Roasting pan', [.44, .1, .31], 1.8, 'steel', 29, 7);
pan('baking_sheet', 'Baking sheet', [.46, .025, .33], .85, 'steel', 14, 0, { flat: 1, stack: 1 });
pan('muffin_tin', 'Muffin tin', [.36, .035, .27], .5, 'steel', 12, 1, { stack: 1 });
pan('loaf_pan', 'Loaf pan', [.14, .07, .26], .4, 'steel', 9, 1.6, { stack: 1 });
pan('cake_pan', 'Cake pan', [.24, .05, .24], .38, 'steel', 9, 2, { stack: 1 });
pan('pie_dish', 'Pie dish', [.25, .045, .25], .9, 'glass', 11, 1.4, { stack: 1 });
pan('casserole', 'Casserole dish', [.38, .06, .24], 1.7, 'ceramic', 21, 2.9, { tints: CROCK, stack: 1 });
pan('mixing_bowl', 'Mixing bowl', [.27, .13, .27], .55, 'steel', 12, 3.8, { stack: 1 });
pan('steamer', 'Tamale steamer', [.38, .36, .32], 3.1, 'tin', 34, 15, { lid: 1 });
K('pot_lid', 'Pot lid', [.26, .07, .26], .5, 'steel', 8, 'swing', 'kitchen cookware', { cover: 1 });

// ---------- to cook with ----------
const tool = (id, n, s, kg, mat, p, uses, t, more) => K(id, n, s, kg, mat, p, uses, 'kitchen utensil', { tool: t, ...more });
tool('chef_knife', "Chef's knife", [.045, .025, .34], .21, 'steel', 34, 'cut swing', 'knife', { sharp: 3, tags: ['kitchen', 'utensil', 'weapon'], hit: { dmg: 24, time: .38, reach: 1.35, type: 'blade' } });
tool('paring_knife', 'Paring knife', [.025, .018, .2], .07, 'steel', 9, 'cut swing', 'knife', { sharp: 2, hit: { dmg: 14, time: .32, reach: 1.2, type: 'blade' } });
tool('bread_knife', 'Bread knife', [.035, .022, .34], .16, 'steel', 18, 'cut swing', 'knife', { sharp: 2, hit: { dmg: 18, time: .4, reach: 1.35, type: 'blade' } });
tool('cleaver', 'Cleaver', [.09, .03, .31], .55, 'steel', 32, 'cut swing', 'knife', { sharp: 3, hit: { dmg: 38, time: .5, reach: 1.35, type: 'blade' } });
K('knife_block', 'Knife block', [.12, .24, .2], 1.4, 'wood', 49, 'open', 'kitchen counter', { in: { l: 2, n: 1, door: 'open', only: 'knife' } });
tool('cutting_board', 'Cutting board', [.38, .022, .26], 1.2, 'wood', 16, 'cut', 'board', { top: 1, flat: 1 });
tool('spatula', 'Spatula', [.08, .04, .34], .12, 'steel', 7, 'cook', 'flip'); tool('ladle', 'Ladle', [.09, .07, .32], .14, 'steel', 8, 'cook', 'ladle'); tool('wooden_spoon', 'Wooden spoon', [.06, .02, .32], .05, 'wood', 4, 'cook', 'stir', { burn: 1 });
tool('whisk', 'Whisk', [.07, .07, .28], .09, 'steel', 8, 'cook', 'whisk'); tool('tongs', 'Tongs', [.05, .03, .3], .13, 'steel', 9, 'cook', 'grab'); tool('grater', 'Box grater', [.11, .22, .08], .26, 'steel', 11, 'cook', 'grate'); tool('peeler', 'Peeler', [.07, .015, .16], .04, 'steel', 5, 'cook', 'peel');
tool('rolling_pin', 'Rolling pin', [.055, .055, .44], .62, 'wood', 13, 'cook swing', 'roll'); tool('tortilla_press', 'Tortilla press', [.22, .11, .3], 2.9, 'iron', 26, 'cook', 'press'); tool('molcajete', 'Molcajete', [.22, .15, .22], 4.6, 'stone', 38, 'cook swing', 'grind', { liq: .8 });
tool('potato_masher', 'Potato masher', [.09, .05, .26], .17, 'steel', 8, 'cook', 'mash'); tool('garlic_press', 'Garlic press', [.05, .03, .18], .2, 'steel', 9, 'cook', 'press'); tool('can_opener', 'Can opener', [.06, .05, .19], .19, 'steel', 7, 'tool', 'canopener'); tool('bottle_opener', 'Bottle opener', [.04, .012, .13], .05, 'steel', 4, 'tool', 'bottleopener'); tool('corkscrew', 'Corkscrew', [.06, .02, .12], .07, 'steel', 9, 'tool', 'corkscrew');
tool('measuring_cup', 'Measuring cup', [.14, .12, .11], .35, 'glass', 8, 'pour', 'measure', { liq: .5 }); tool('measuring_spoons', 'Measuring spoons', [.05, .02, .14], .05, 'steel', 5, 'cook', 'measure'); tool('kitchen_scale', 'Kitchen scale', [.19, .04, .22], .6, 'electric', 17, 'weigh', 'weigh', { batt: 'aaa' }); tool('kitchen_timer', 'Kitchen timer', [.07, .07, .05], .09, 'plastic', 8, 'switch', 'timer', { tints: [0xb3352c, 0xf4f1ea, 0xe8b93c] });
tool('meat_thermometer', 'Meat thermometer', [.045, .03, .16], .05, 'steel', 14, 'cook', 'thermometer'); tool('strainer', 'Strainer', [.19, .08, .38], .22, 'steel', 9, 'cook', 'strain'); tool('colander', 'Colander', [.3, .13, .26], .5, 'steel', 15, 'cook', 'strain', { stack: 1 }); tool('kitchen_funnel', 'Funnel', [.12, .13, .12], .06, 'plastic', 4, 'pour', 'funnel');
tool('oven_mitt', 'Oven mitt', [.17, .05, .31], .12, 'fabric', 8, 'cook', 'mitt', { tints: [0xb3352c, 0x3f7f9a, 0xe8b93c, 0x5d7360] });
K('spice_rack', 'Spice rack', [.32, .24, .1], 1.1, 'wood', 24, 'open', 'kitchen counter', { in: { l: 4, n: 2, door: 'open', only: 'spice' } });

// ---------- to keep things in ----------
K('pitcher', 'Pitcher', [.19, .24, .14], .7, 'glass', 14, 'pour drink', 'kitchen vessel', { liq: 2.2 });
K('thermos', 'Thermos', [.09, .29, .09], .55, 'steel', 27, 'drink pour', 'kitchen vessel', { liq: 1, hot: 1, tints: [0x3c6a4c, 0x2c5a7c, 0xb3352c, 0x35383c] });
K('food_box', 'Food container', [.2, .08, .15], .12, 'plastic', 3.5, 'open', 'kitchen vessel', { in: { l: 1.4, n: 1, door: 'lid', seal: 1 }, stack: 1, tints: [0x3f7f9a, 0xb23f3a, 0x6d8f5c] });
K('cookie_jar', 'Cookie jar', [.19, .25, .19], 1.6, 'ceramic', 22, 'open', 'kitchen vessel counter', { in: { l: 3.5, n: 1, door: 'lid' }, tints: CROCK });
K('sugar_bowl', 'Sugar bowl', [.13, .11, .1], .3, 'ceramic', 9, 'open', 'kitchen vessel counter', { in: { l: .4, n: 1, door: 'lid' }, tints: CROCK });
K('butter_dish', 'Butter dish', [.19, .07, .1], .4, 'ceramic', 12, 'open', 'kitchen vessel counter', { in: { l: .5, n: 1, door: 'lid' } });
K('teapot', 'Teapot', [.25, .15, .15], .75, 'ceramic', 19, 'pour', 'kitchen vessel', { liq: 1.1, tints: CROCK });
K('fruit_bowl', 'Fruit bowl', [.32, .1, .32], 1.1, 'ceramic', 19, 'open', 'kitchen vessel counter', { in: { l: 5, n: 1, door: 'open' }, tints: CROCK });
K('ice_chest', 'Ice chest', [.62, .38, .36], 4.6, 'plastic', 39, 'open', 'kitchen outdoor garage storage', { in: { l: 45, n: 1, door: 'lid', cold: 1, passive: 1 }, top: 1, seat: [[0, .38, 0, 0]], tints: [0xb3352c, 0x2c5a7c, 0x3c6a4c] });
K('lunchbox', 'Lunch box', [.25, .2, .14], .6, 'tin', 18, 'open', 'kitchen school', { in: { l: 5, n: 1, door: 'lid' }, tints: [0xb3352c, 0x2c5a7c, 0xe8b93c, 0x5d7360] });
K('tortilla_warmer', 'Tortilla warmer', [.22, .09, .22], .45, 'clay', 14, 'open', 'kitchen vessel table', { in: { l: 2.4, n: 1, door: 'lid', hot: 1 }, tints: [0xc8704a, 0x3f7f9a, 0xe8b93c] });

// ---------- to wash up ----------
K('dish_rack', 'Dish rack', [.44, .13, .32], 1.1, 'steel', 19, 'open', 'kitchen counter', { in: { l: 20, n: 1, door: 'open', only: 'tableware' } });
K('dish_soap', 'Dish soap', [.08, .24, .05], .65, 'plastic', 3.6, 'clean', 'kitchen cleaning', { cleans: 'dishes', n: 60, tints: [0x4a9ad8, 0x6fbf5a, 0xf08a3c] });
K('sponge', 'Sponge', [.11, .035, .07], .02, 'foam', 1.2, 'clean', 'kitchen cleaning', { cleans: 'dishes' });
K('dish_towel', 'Dish towel', [.24, .03, .18], .09, 'fabric', 4, 'clean', 'kitchen cleaning', { cleans: 'dry', tints: [0xb23f3a, 0x3f7f9a, 0x6d8f5c, 0xe8b93c] });
K('paper_towels', 'Paper towels', [.14, .28, .14], .32, 'paper', 2.9, 'clean', 'kitchen cleaning', { cleans: 'spill', n: 80, stack: 1 });
K('foil_roll', 'Aluminum foil', [.31, .055, .055], .35, 'card', 4.9, 'cook', 'kitchen dry', { n: 40, stack: 1 }); K('plastic_wrap', 'Plastic wrap', [.31, .055, .055], .3, 'card', 3.8, 'cook', 'kitchen dry', { n: 60, stack: 1 }); K('zip_bags', 'Zip bags', [.19, .09, .11], .22, 'card', 4.2, 'use', 'kitchen dry', { n: 50, stack: 1 });

// ---------- on the table ----------
const dish = (id, n, s, kg, mat, p, uses, more) => K(id, n, s, kg, mat, p, uses, 'kitchen tableware', { stack: 1, ...more });
dish('plate', 'Plate', [.27, .025, .27], .55, 'ceramic', 6, 'eat swing', { plate: 1, tints: CROCK }); dish('plate_small', 'Small plate', [.19, .02, .19], .3, 'ceramic', 4, 'eat', { plate: 1, tints: CROCK }); dish('bowl', 'Bowl', [.16, .07, .16], .38, 'ceramic', 5, 'eat', { liq: .6, plate: 1, tints: CROCK });
dish('mug', 'Mug', [.12, .095, .085], .34, 'ceramic', 6, 'drink', { liq: .33, cup: 1, stack: 0, tints: CROCK }); dish('glass', 'Glass', [.075, .14, .075], .28, 'glass', 3, 'drink', { liq: .4, cup: 1, stack: 0 }); dish('wine_glass', 'Wine glass', [.085, .21, .085], .17, 'glass', 7, 'drink', { liq: .3, cup: 1, stack: 0 }); dish('shot_glass', 'Shot glass', [.048, .06, .048], .09, 'glass', 2, 'drink', { liq: .05, cup: 1 });
dish('paper_plate', 'Paper plate', [.23, .015, .23], .012, 'paper', .08, 'eat', { plate: 1 }); dish('plastic_cup', 'Red plastic cup', [.095, .12, .095], .012, 'plastic', .1, 'drink', { liq: .45, cup: 1 });
dish('fork', 'Fork', [.026, .015, .19], .05, 'steel', 1.5, 'eat', { cutlery: 1 }); dish('table_knife', 'Table knife', [.022, .012, .21], .07, 'steel', 1.5, 'eat cut', { cutlery: 1 }); dish('spoon', 'Spoon', [.036, .018, .18], .05, 'steel', 1.5, 'eat', { cutlery: 1 }); dish('chopsticks', 'Chopsticks', [.02, .01, .23], .02, 'wood', 1, 'eat', { cutlery: 1 });
K('serving_tray', 'Serving tray', [.44, .04, .31], .8, 'wood', 16, 'open', 'kitchen tableware', { top: 1, carry: 1, tints: [0x9a6238, 0x2c2e31, 0xb23f3a] });
K('salt_shaker', 'Salt shaker', [.04, .085, .04], .09, 'glass', 3, 'season', 'kitchen table seasoning', { season: 'salt', n: 90 }); K('pepper_mill', 'Pepper mill', [.055, .19, .055], .28, 'wood', 14, 'season', 'kitchen table seasoning', { season: 'pepper', n: 120 });
K('napkins', 'Napkins', [.17, .09, .17], .18, 'paper', 3, 'clean', 'kitchen table', { cleans: 'face', n: 100, stack: 1 }); K('ice_tray', 'Ice tray', [.11, .04, .27], .1, 'plastic', 3, 'use', 'kitchen', { liq: .4, stack: 1 }); K('place_mat', 'Place mat', [.44, .006, .31], .08, 'fabric', 4, 'use', 'kitchen table', { flat: 1, stack: 1, tints: [0xb23f3a, 0x3f7f9a, 0x6d8f5c, 0xe8b93c] });
