/* Item list that js/data.js (from the jasonpats entry) expects as FF.ITEMS.
   Only the regression's simulated 12 months use it; the screens use FF.mock.items. */
(function (FF) {
  FF.ITEMS = [
    { id: 'karaage',    name: 'Karaage bento',    ja: '唐揚げ弁当',     price: 398, kg: 0.30, base: 40 },
    { id: 'makunouchi', name: 'Makunouchi bento', ja: '幕の内弁当',     price: 498, kg: 0.40, base: 26 },
    { id: 'sushi',      name: 'Salmon sushi',     ja: 'サーモン寿司',   price: 598, kg: 0.30, base: 18 },
    { id: 'croquette',  name: 'Croquettes (3)',   ja: 'コロッケ3個',    price: 198, kg: 0.25, base: 34 },
    { id: 'potsalad',   name: 'Potato salad',     ja: 'ポテトサラダ',   price: 258, kg: 0.20, base: 22 },
    { id: 'yakisoba',   name: 'Yakisoba',         ja: '焼きそば',       price: 298, kg: 0.35, base: 20 },
    { id: 'onigiri',    name: 'Onigiri set',      ja: 'おにぎりセット', price: 248, kg: 0.25, base: 30 },
    { id: 'gyoza',      name: 'Gyoza (6)',        ja: '餃子6個',        price: 298, kg: 0.20, base: 16 }
  ];
})(window.FF = window.FF || {});
