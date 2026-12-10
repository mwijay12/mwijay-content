import numpy as np, soundfile as sf
x, sr = sf.read("mix_final.wav")
def rms(a,b):
    seg = x[int(a*sr):int(b*sr)]
    return 20*np.log10(np.sqrt(np.mean(seg**2))+1e-12)
print(f"speech 1.0-7.0s  {rms(1.0,7.0):6.1f} dB")
print(f"gap    7.9-9.7s  {rms(7.9,9.7):6.1f} dB")
print(f"gap   15.4-17.5s {rms(15.4,17.5):6.1f} dB")
print(f"tail  71.6-75.0s {rms(71.6,75.0):6.1f} dB")
