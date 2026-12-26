/* Made by shared/voice-make/make.py (af_heart, speed 0.82): 2 clips in 1 pack, 0.0 MB. Do not edit by hand.
   VOICE_CLIPS: each piece of a line (see shared/voice.js) → its recorded clip. VOICE_PACKS: the files in this folder that
   hold the clips (shared/voice-make/pack.js), each with its clips and their sizes in bytes, in order. */
var VOICE_CLIPS={"hello":"7fc78c8e79.mp3",
"this is how fast i will talk":"30351eef0a.mp3"};
var VOICE_PACKS=[{"f":"pack-b57fd24ed7.mp3","c":[["7fc78c8e79.mp3",5517],
["30351eef0a.mp3",11877]]}];
if(typeof window!=='undefined'&&window.Voice)Voice.add('voice/',VOICE_CLIPS,VOICE_PACKS);
if(typeof module!=='undefined')module.exports=VOICE_CLIPS;
