export const getFruitImage = (fruitName: string): string => {
  const name = fruitName.toLowerCase().trim();
  console.log('Fruit name received:', fruitName, 'processed:', name);
  
  const fruitImageMap: { [key: string]: string } = {
    'apple': 'https://5.imimg.com/data5/AK/RA/MY-68428614/apple.jpg',
    'banana': 'https://images.apollo247.in/pd-cms/cms/2025-05/AdobeStock_299290543.webp?tr=q-80,f-webp,w-400,dpr-2.5,c-at_max%201000w',
    'orange': 'https://cdn.pixabay.com/photo/2017/01/20/15/06/orange-1995056_960_720.jpg',
    'mango': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCcqHhjcrdFPZuZiCBCg4K4aMc98gKE_OD4Q&s',
    'grapes': 'https://www.foodrepublic.com/img/gallery/15-types-of-grapes-to-know-eat-and-drink/intro-1743188162.jpg',
    'strawberry': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWKap0RFJ20ekFo94JLLvlY8v3wdROwSkvVA&s',
    'pineapple': 'https://5aday.co.nz/assets/site/fruit-and-vegetables/_articleHero/Pineapple.jpg',
    'watermelon': 'https://blog-images-1.pharmeasy.in/blog/production/wp-content/uploads/2022/02/31053756/watermelon-seeds-benefits.webp',
    'kiwi': 'https://cdn.britannica.com/45/126445-050-4C0FA9F6/Kiwi-fruit.jpg',
    'pomegranate': 'https://dosedaily.co/cdn/shop/articles/Pomegranate_1400x.webp?v=1743100809',
    'cherry': 'https://media.istockphoto.com/id/506627545/photo/cherry-isolated-on-white-background.jpg?s=612x612&w=0&k=20&c=xa-4D_CcLiARKWnDKU-blrB0NWHQKpklO7fLswGmbEs=',
    'peech': 'https://img.freepik.com/free-psd/realistic-fresh-peach-background_23-2150319828.jpg?semt=ais_hybrid&w=740&q=80',
  };

  if (fruitImageMap[name]) {
    console.log('Found exact match:', fruitImageMap[name]);
    return fruitImageMap[name];
  }

  for (const fruit in fruitImageMap) {
    if (name.includes(fruit) || fruit.includes(name)) {
      console.log('Found partial match:', fruitImageMap[fruit]);
      return fruitImageMap[fruit];
    }
  }

  console.log('No match found, using placeholder');
  return `https://via.placeholder.com/200x200/FF6B6B/FFFFFF?text=${encodeURIComponent(name)}`;
};