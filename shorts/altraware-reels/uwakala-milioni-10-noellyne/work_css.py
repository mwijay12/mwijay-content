from pathlib import Path
h = Path('web/index.html'); s = h.read_text(encoding='utf-8')
css = '''#panel{position:absolute;left:100px;top:92px;width:880px;box-sizing:border-box;
 padding:26px 32px 28px;border-radius:28px;
 background:linear-gradient(158deg,rgba(13,27,48,.97),rgba(5,12,24,.985));
 border:3px solid #38bdf8;
 box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.10);
 opacity:0;will-change:opacity}
#panel.on{opacity:1}
#cap{position:absolute;left:64px;width:952px;bottom:148px;box-sizing:border-box;
 padding:20px 30px;border-radius:24px;background:rgba(5,12,24,.92);
 border:2px solid rgba(148,163,184,.30);box-shadow:0 20px 55px rgba(0,0,0,.5);
 font:900 40px/1.20 'Arial Black','Segoe UI',sans-serif;color:#f8fafc;text-align:center;
 letter-spacing:.005em;opacity:0;text-wrap:balance}
#cap.on{opacity:1}
#cap b{color:#fbbf24}
'''
import re
m = re.search(r'#panel\{.*?\}\n#panel\.on\{opacity:1\}\n', s, re.S)
s = s[:m.start()] + css + s[m.end():]
b = s.replace('<div id="panel"></div>', '<div id="panel"></div>\n<div id="cap"></div>')
s = b
# typography bump inside panel rules
s = s.replace(".ph .t{font:900 30px", ".ph .t{font:900 34px")
s = s.replace(".big{font:900 66px", ".big{font:900 84px")
s = s.replace(".sub{font:700 20px", ".sub{font:700 23px")
s = s.replace(".foot{margin-top:14px;padding:12px 16px;border-radius:14px;background:rgba(15,41,66,.85);\n font:700 19px", ".foot{margin-top:16px;padding:14px 18px;border-radius:14px;background:rgba(15,41,66,.85);\n font:700 22px")
s = s.replace(".bl{font:700 15px", ".bl{font:700 17px")
s = s.replace(".row .k{width:132px;flex:none;font:900 19px", ".row .k{width:150px;flex:none;font:900 22px")
s = s.replace(".row .v{width:190px;flex:none;text-align:right;font:900 24px", ".row .v{width:200px;flex:none;text-align:right;font:900 28px")
s = s.replace(".col .n{font:900 26px", ".col .n{font:900 30px")
s = s.replace(".col .m{font:700 15px", ".col .m{font:700 17px")
s = s.replace(".chip{flex:1;text-align:center;padding:11px 0;border-radius:12px;font:900 17px", ".chip{flex:1;text-align:center;padding:13px 0;border-radius:12px;font:900 20px")
h.write_text(s, encoding='utf-8')
print('css ok')