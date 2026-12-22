"""Kokoro speech from hand-written phonemes. Needs numpy and onnxruntime, and the model folder in KOKORO_DIR."""
import os,numpy as np,onnxruntime as o
MODELS=os.environ.get('KOKORO_DIR','/tmp/voices')
S='$;:,.!?¡¿—…"()“” '
V={c:i for i,c in enumerate(S)}
for i,c in enumerate('abcdefghijklmnopqrstuvwxyz'):V[c]=43+i
for i,c in enumerate("ɑɐɒæɓʙβɔɕçɗɖðʤəɘɚɛɜɝɞɟʄɡɠɢʛɦɧħɥʜɨɪʝɭɬɫɮʟɱɯɰŋɳɲɴøɵɸθœɶʘɹɺɾɻʀʁɽʂʃʈʧʉʊʋⱱʌɣɤʍχʎʏʑʐʒʔʡʕʢǀǁǂǃˈˌːˑʼʴʰʱʲʷˠˤ˞↓↑→↗↘"):V[c]=69+i
V.update({'A':24,'I':25,'O':31,'W':39,'Y':41,'ᵊ':42,'ᵻ':177})
_s=o.InferenceSession(MODELS+'/kokoro.onnx');_v=np.load(MODELS+'/voices.bin')
def say(ph,voice='af_heart',speed=1.0):
    t=[V[c] for c in ph]
    st=voice if isinstance(voice,np.ndarray) else _v[voice]
    n=[i.name for i in _s.get_inputs()]
    a=_s.run(None,{n[0]:np.array([[0,*t,0]],np.int64),n[1]:st[len(t)].astype(np.float32),n[2]:np.array([speed],np.float32)})[0]
    return np.squeeze(a)
def voice(n):return _v[n]
