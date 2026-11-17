/** Fictional supporting character: behind the crown portrait, never shared with other bosses. */
export function paintCityAdvisor(ctx:CanvasRenderingContext2D,image:HTMLImageElement):void {
 if(!image.complete||!image.naturalWidth)return;
 ctx.save();ctx.beginPath();ctx.rect(0,104,390,200);ctx.clip();
 const width=166,height=width*image.naturalHeight/image.naturalWidth;
 ctx.globalAlpha=.96;ctx.drawImage(image,239,111,width,height);ctx.restore();
}
export function paintCityAdvisorTag(ctx:CanvasRenderingContext2D,image:HTMLImageElement):void {
 if(!image.complete||!image.naturalWidth)return;
 ctx.save();ctx.translate(333,186);ctx.rotate(-.09);
 ctx.beginPath();ctx.roundRect(-43,-11,86,22,4);ctx.fillStyle='rgba(18,9,38,.94)';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#dfb9ff';ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 12px "Microsoft JhengHei",sans-serif';ctx.fillStyle='#f2dcff';ctx.fillText('神秘幕僚',0,0);ctx.restore();
}
