"use strict";

const Landscape = (() => {
  // Bounds are in world coordinates. Overlaps follow the roads between buildings.
  const tiles = [
    {name:"mlyn", x:0, y:0, w:656, h:296},
    {name:"lecznica", x:590, y:0, w:534, h:296, left:[617,643]},
    {name:"zagroda", x:1044, y:0, w:628, h:296, left:[1070,1098]},
    {name:"targ", x:0, y:260, w:890, h:332, top:[274,296]},
    {name:"kuznia", x:766, y:260, w:906, h:332, top:[274,296], left:[805,851]},
    {name:"gospoda", x:0, y:556, w:870, h:385, top:[566,589]},
    {name:"stajnia", x:792, y:556, w:880, h:385, top:[566,589], left:[816,850]},
  ];
  const scale = 2;

  function fade(c,gradient,tile) {
    gradient.addColorStop(0,"#0000");
    gradient.addColorStop(1,"#000");
    c.globalCompositeOperation="destination-in";
    c.fillStyle=gradient;
    c.fillRect(tile.x,tile.y,tile.w,tile.h);
  }

  // Blend the overlapping margins once, before the camera starts scrolling.
  function paint(map,images) {
    const layer=document.createElement("canvas");
    const c=layer.getContext("2d");
    const terrain=map.getContext("2d");
    tiles.forEach((tile,i)=>{
      const {x,y,w,h,left,top}=tile;
      layer.width=w*scale;
      layer.height=h*scale;
      c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
      c.drawImage(images[i],x,y,w,h);
      if (left) fade(c,c.createLinearGradient(left[0],0,left[1],0),tile);
      if (top) fade(c,c.createLinearGradient(0,top[0],0,top[1]),tile);
      terrain.drawImage(layer,x*scale,y*scale);
    });
  }

  async function load(map) {
    map.width=Village.width*scale;
    map.height=Village.height*scale;
    const images=tiles.map(tile=>{
      const image=new Image();
      image.src="assets/wioska/"+tile.name+".png";
      return image;
    });
    try {
      await Promise.all(images.map(image=>image.decode()));
      paint(map,images);
    } catch (error) {
      console.warn("Nie udało się wczytać szczegółowej mapy.",error);
      const fallback=new Image();
      fallback.src="assets/wioska.png";
      await fallback.decode();
      map.getContext("2d").drawImage(fallback,0,0,map.width,map.height);
    }
  }

  return {load};
})();
