import json
B="https://raw.githubusercontent.com/izzopro/Still2move11/claude/cartoon-lipsync-animation-81uwwm/"
D="DAD is the heavyset bald bearded man with the tiny brown cowboy hat, food-stained black t-shirt and guitar. "
C="SON is his goofy cartoon eight year old boy: short brown hair, light blue eyes, big ears, gap in his front teeth, tiny brown cowboy hat, bright blue t-shirt, jeans, always carrying a HUGE glass bowl of wobbly bright green Jell-O with a big spoon. "
L="""
LIP SYNC FIRST: the audio is a real recording. Use the exact voices, words, melody, pitch and timing from it. The speaker's mouth is CLEARLY OPEN AND MOVING, opens exactly when each word is heard, moves with every syllable, shuts on M, B and P, is round on O and W, and is CLOSED in every pause. NEUTRAL mouths, no frozen grins. Whoever speaks faces the camera, head upright, and nothing covers a mouth while speaking. ONLY the person named on the line speaks; the boy's only word in the whole video is "Bad!". Every line is heard EXACTLY ONCE, never repeated, no added words.
"""
E="\nNatural pale skin tones, faces never red, no straining. Everyone fully dressed, wholesome silly family sitcom. No background music, no captions, no text.\n"
H="3D animated Pixar-style family comedy, vertical 9:16, dry deadpan acting, simple plank-wall studio. "
CU="front view, face large, head and shoulders"
S={}
S[1]=(11,["day_one_mario_sloppy_medium","studio_mario_older_son_jello"],H+D+C+L+"""
LINES (all DAD):
0.5-1.6 spoken proudly: "Here's my new song."
1.7-2.6 spoken, counting in: "One, two,"
2.9-5.7 sung with huge emotion: "don't wipe your boogies on me."
6.0-9.3 sung, slow and heartbroken: "I'm not a piece of towel or toilet paper."
After 9.4 silence, his lips closed.

SHOTS, one hard cut:
0.0-5.8 exactly the framing of image 1: DAD ALONE, strumming and singing like a superstar, completely serious.
5.8-11.0 the wider framing of image 2. At first DAD is alone beside the empty wooden crate, singing to the camera. At 6.3 the SON casually walks in from the right edge with his huge bowl of green Jell-O, steps up on the crate next to his dad and turns to the camera. He keeps shoveling spoonfuls of Jell-O into his mouth and chews slowly, lips closed, bored. Dad keeps singing to the camera and does not notice him. 9.6 Dad slowly looks at the bowl, then at the camera.
SOUND: dad's voice from the audio, gentle guitar strums while he sings, little boot steps when the boy walks in, soft wobbly Jell-O slurps."""+E)
S[2]=(13,["studio_mario_older_son_jello"],H+D+C+L+"""
LINES:
0.5-1.9 DAD, hopeful: "Son, how did that one come out?"
2.3-3.1 SON, flat and loud: "BAD!"
3.9-5.5 DAD, hurt, high voice: "Son, what do you mean it came out bad?"
5.6-6.9 DAD: "What did you not like about it?"
7.5-8.2 SON, one loud pig SNORT through his nose, lips closed.
8.3-10.7 DAD, shocked: "What did you snort for like a damn pig?"
10.8-11.7 DAD: "What are you doing, son?"
After 11.8 silence.

SHOTS, hard cuts, only between lines:
0.0-2.1 the two-shot exactly as image 1: the boy chews with lips closed, Dad speaks to the camera.
2.1-3.6 CLOSE-UP of the SON alone, """+CU+""", the bowl in the lower frame. He swallows and says "BAD!" with a wide open mouth, then pushes in another giant spoonful.
3.6-7.2 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, deeply wounded artist.
7.2-8.3 CLOSE-UP of the SON alone, """+CU+""": cheeks very full, lips closed, he snorts hard, his nose wrinkles, the Jell-O in the bowl jiggles wildly.
8.3-13.0 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, disgusted and baffled. Then lips closed, he stares.
SOUND: the voices, spoon clinks on glass, slurpy wobbly Jell-O, the snort."""+E)
S[3]=(13,["studio_mario_older_son_jello"],H+D+C+L+"""
LINES:
0.5-1.4 SON, muffled coughs with a full mouth, no words.
1.5-3.4 DAD: "What are you coughing for, son?"
3.5-5.1 DAD: "Stop eating so much Jell-O."
5.2-6.4 silence: the boy tries to answer but not a single sound comes out.
6.5-8.0 DAD, shouting: "Spit out the Jell-O,"
8.0-8.6 DAD: "damn it!"
After 8.7 nobody speaks.

SHOTS, hard cuts, only between lines:
0.0-1.45 CLOSE-UP of the SON alone, """+CU+""": his cheeks are packed hugely round with Jell-O like a hamster, little green bits wobble on his lips, he does small silly muffled coughs.
1.45-5.15 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, a tired father.
5.15-6.45 CLOSE-UP of the SON alone, """+CU+""": cheeks even bigger, a ridiculous balloon face, lips pressed shut. He nods and shrugs as if explaining something very important, in total silence, and still adds one more spoonful.
6.45-8.7 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, arms out of frame.
8.7-13.0 the two-shot exactly as image 1. The boy turns to his dad and PFFFT, he sprays out all the green Jell-O in one giant wobbly blob, SPLAT, right on Dad's face and hat. The boy's cheeks deflate. Dad freezes, lips closed, blinking, green Jell-O slowly sliding down his beard. 11.3 a blob drops from his hat and plops on the guitar strings, TWANG. 11.9 the boy calmly lifts one more spoonful and eats it. Both look into the camera. Hold.
SOUND: the voices, wobbly Jell-O, tiny spoon clink, a huge wet splat, slow drips, one plop with a guitar twang."""+E)
for n,(d,im,p) in S.items(): json.dump({"prompt":p,"image_urls":[B+"refs/"+i+".jpg" for i in im],"audio_urls":[B+f"inputs/56/s{n}.mp3"],"resolution":"720p","aspect_ratio":"9:16","duration":d,"generate_audio":True},open(f'sd{n}.json','w'))
