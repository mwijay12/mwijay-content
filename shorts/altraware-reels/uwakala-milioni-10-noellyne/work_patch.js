import re,sys
p=r"C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\uwakala-milioni-10-noellyne\web\main.js"
s=open(p,encoding="utf-8").read()
start=s.index("function makeAnimScreen")
end=s.index("const M = {")
seg=s[start:end]
seg2=seg.replace("clamp(","clamp01(").replace("easeOut(","easeOut(")
s=s[:start]+seg2+s[end:]
open(p,"w",encoding="utf-8").write(s)
print("patched",seg.count("clamp("))
