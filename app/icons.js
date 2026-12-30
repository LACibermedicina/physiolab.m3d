// Alimentos em voxel: o mesmo desenho 8x8 vira ícone SVG na interface e blocos 3D na ilha.
export const PAL={r:'#f0433a',o:'#ff8a3c',y:'#ffd23f',g:'#6cc24a',d:'#2f8f4e',b:'#8a5230',w:'#ffffff',k:'#3a2a3f',n:'#e2ad6b',l:'#8fd8f2',p:'#ff9fb2',c:'#fff1cf',t:'#14b8a6',u:'#2f7fd0',v:'#8a5cc8',s:'#c9d6e2'};
export const ICO={
rice:['..www...','.wwwwww.','wwcwwcww','uuuuuuuu','uluuluuu','.uuuuuu.','.uuuuuu.','..uuuu..'],
egg:['........','..www...','.wwwwww.','wwwyywww','wwyyyyww','.wwyyww.','..wwwww.','....w...'],
apple:['....b.g.','...bgg..','.rrrrrr.','rrwrrrrr','rwrrrrrr','rrrrrrrr','.rrrrrr.','..rr.rr.'],
banana:['......b.','.....yy.','.....yy.','....yyy.','...yyyy.','yyyyyy..','byyyy...','........'],
tomato:['...d....','.d.dd.d.','.rddddr.','rrrddrrr','rwrrrrrr','rrrrrrrr','rrrrrrrr','.rrrrrr.'],
potato:['........','..nnnn..','.nnnnnn.','nnbnnnnn','nnnnnbnn','nnnnnnnn','.nnbnnn.','..nnnn..'],
chicken:['....ooo.','...ooooo','..oonooo','..oooooo','..ooooo.','.wwooo..','www.....','.w......'],
fish:['........','..uuu..u','.uuuuuuu','ukullluu','uuulllu.','.uuuuuuu','..uuu..u','........'],
beans:['........','..bbb...','.bbwbb..','.bbb.bb.','..b.bwbb','.bbbbbb.','.bwbbb..','..bb....'],
oats:['........','.ncncnc.','cnncnncn','oooooooo','oyooooyo','.oooooo.','.oooooo.','..oooo..'],
milk:['...uu...','..wwww..','..wwww..','.wwwwww.','.uuuuuu.','.wwuuww.','.wwwwww.','.wwwwww.'],
bread:['.nnnnnn.','nnnnnnnn','ncccccccn'.slice(0,8),'.cccccn.','.cccccn.','.cccccn.','.cccccn.','.nnnnnn.'],
carrot:['.....g.g','....dgg.','...oodgg','..oooo..','.ooooo..','.oooo...','ooo.....','o.......'],
pear:['....b...','...bg...','...yy...','..gygg..','.gyggg..','.gyggggg'.slice(0,8),'.gggggg.','..gggg..'],
yogurt:['........','ssssssss','.pwwwwp.','.wprpww.','.wrrrww.','.wprpww.','..wwww..','..wwww..'],
cauli:['..www...','.wcwwcw.','wwwcwwww','dwwwwwcd','ddwccwdd','.dddddd.','..gggg..','...gg...'],
oil:['...bb...','...bb...','..dddd..','.dyyyyd.','.dyyyyd.','.dwwwwd.','.dyyyyd.','.dddddd.'],
pasta:['..ycyc..','.yryyry.','ycyrrycy','yyrryycy','wwwwwwww','.wwwwww.','..wwww..','........']
};
export const svg=(id,s=36)=>{const G=ICO[id];let r='';G.forEach((row,y)=>[...row].forEach((c,x)=>{if(PAL[c])r+=`<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${PAL[c]}"/>`;}));return `<svg width="${s}" height="${s}" viewBox="0 0 8 8" aria-hidden="true">${r}</svg>`;};
