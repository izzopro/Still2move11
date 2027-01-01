import json
B="https://raw.githubusercontent.com/izzopro/Still2move11/claude/cartoon-lipsync-animation-81uwwm/"
D="DAD is the heavyset bald bearded man with the tiny brown cowboy hat, food-stained black t-shirt and guitar. "
C="CHRISTIAN is his cute cartoon six year old son: blonde hair, blue eyes, tiny brown cowboy hat, red flannel shirt, big tufts of white cotton in his ears. "
L="""
LIP SYNC FIRST: the audio is a real recording. Use the exact voices, words, melody, pitch and timing from it. The speaker's mouth is CLEARLY OPEN AND MOVING, opens exactly when each word is heard, moves with every syllable, shuts on M, B and P, is round on O and W, and is CLOSED in every pause. NEUTRAL mouths, no frozen grins. Whoever speaks faces the camera, head upright, and nothing covers a mouth. ONLY the person named on the line moves their lips; the other one keeps their lips closed. Every line is heard EXACTLY ONCE, never repeated, no added words.
"""
E="\nNatural pale skin tones, faces never red, no straining. Everyone fully dressed, wholesome family sitcom. No background music, no captions, no text.\n"
H="3D animated Pixar-style family comedy, vertical 9:16, dry deadpan acting, simple plank-wall studio. "
CU="front view, face large, head and shoulders"
S={}
S[1]=(19,["day_one_mario_sloppy_medium"],H+"ONE continuous take, no cuts, camera locked, exactly the framing of image 1: DAD ALONE on his stool with his guitar. He is a sloppy slob who is completely sure he is a superstar."+L+"""
LINES (all DAD):
0.8-4.2 spoken, big showman voice: "Alright ladies and gentlemen, here's the next version of Fat and Bloated."
4.3-7.0 spoken: "It's New Year's Eve, and this is my new song"
7.9-9.3 spoken: "for the new twenty twenty-seven."
9.7-12.8 spoken, counting in: "A one, a two, a one, two, three, four."
13.1-17.9 sung, slow, full of soul, last word held very long: "I'm fat and bloooated"
After 18.0 silence, his lips closed.

ACTING: vain and relaxed, he talks to the camera like a TV star at a huge show. He taps the guitar body while counting. He strums and sways while he sings, eyebrows full of emotion, belly gently wobbling on the long note. 18.1 he holds still, very moved by himself.
SOUND: his voice from the audio, finger taps on the guitar while counting, gentle guitar strums only while he sings."""+E)
S[2]=(14,["studio_mario_christian_cotton"],H+D+C+L+"""
LINES:
0.6-2.6 DAD, hopeful: "Son, how'd that one sound?"
3.0-4.2 CHRISTIAN, polite: "Um, not good."
5.2-7.7 DAD: "Son, tell me honestly, how did it sound?"
8.7-10.2 CHRISTIAN, loud: "It sounded horrible."
10.2-10.9 CHRISTIAN, shouting: "HORRIBLE!"
11.2-13.3 DAD, high annoyed voice: "Well, what do you want me to do to make it sound better?"

SHOTS, hard cuts, only between lines:
0.0-2.8 the two-shot exactly as image 1: Christian stands beside his dad with cotton stuffed in his ears. Dad speaks to the camera, then his eyes slide to the cotton.
2.8-4.9 CLOSE-UP of CHRISTIAN alone, """+CU+""", speaking to the camera, a polite little head shake.
4.9-8.2 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, hand on his heart at chest height.
8.2-11.0 CLOSE-UP of CHRISTIAN alone, """+CU+""", speaking to the camera with total honesty; on the shout both cotton tufts pop out of his ears.
11.0-14.0 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, deeply insulted.
SOUND: the voices, two tiny cork pops when the cotton flies out."""+E)
S[3]=(14,["studio_mario_christian_cotton"],H+D+C+L+"""
LINES:
0.5-3.8 CHRISTIAN, thinking, then a great idea: "Um, uh, put Christmas sounds in it?"
4.1-5.0 DAD: "Like a reindeer?"
5.1-6.1 DAD: "Like a jingle bell?"
6.8-8.5 CHRISTIAN, thrilled: "The Red-Nosed Reindeer!"
9.0-11.8 DAD, flat and slow: "You want me to add the Red-Nosed Reindeer to my new New Year's song?"
12.2-12.7 CHRISTIAN, loud and happy: "YES!"
12.8-14.0 silence.

SHOTS, hard cuts, only between lines:
0.0-3.9 CLOSE-UP of CHRISTIAN alone, """+CU+""", speaking to the camera, a finger raised at chest height.
3.9-6.4 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, totally confused, one eyebrow up.
6.4-8.7 CLOSE-UP of CHRISTIAN alone, """+CU+""", speaking to the camera, bouncing with joy.
8.7-12.0 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, his dignity slowly dying.
12.0-14.0 CLOSE-UP of CHRISTIAN alone, """+CU+""", the biggest "YES!", then a proud little nod, lips closed.
SOUND: the voices, little boots bouncing on the crate."""+E)
S[4]=(10,["studio_mario_reindeer"],H+"ONE continuous take, no cuts, camera locked, exactly the framing of image 1: DAD ALONE on his stool with his guitar, now wearing fuzzy toy reindeer antlers, a small round red clown nose and a collar of golden jingle bells. He is dead serious about it. His cartoon face stays exactly the same."+L+"""
LINES (all DAD):
0.7-2.0 spoken: "Okay, let me try it."
2.1-4.4 spoken, counting in: "A one, a two, a one, two, three..."
4.4-7.0 sung, bouncy: "and a one, and a jingle bell, jingle bell, jingle bell."
7.1-8.3 spoken, disappointed: "No, that's not it."
8.3-8.9 spoken, hopeful: "How'd that sound?"
After 9.0 silence, lips closed.

ACTING: no joy at all in his face. While he sings he bounces on the stool, the antlers wobble and the bells on his collar jingle on every "jingle bell". 7.1 he stops, the antlers keep wobbling.
SOUND: his voice from the audio, bright jingle bells shaking on every "jingle bell", guitar strums only while he sings."""+E)
S[5]=(13,["studio_mario_reindeer_christian"],H+D+"In this scene Dad wears fuzzy toy reindeer antlers, a small round red clown nose and a collar of golden jingle bells. "+C+L+"""
LINES:
0.6-1.6 CHRISTIAN, shouting: "HORRIBLE!"
1.8-3.5 DAD, shouting in a high voice: "Stop yelling at me, son!"
4.5-5.8 CHRISTIAN, shouting even louder: "OKAAAY!"
7.4-8.6 CHRISTIAN, one giant scream at the top of his lungs: "AAAAHHH!"
After 8.7 nobody speaks.

SHOTS, hard cuts, only between lines:
0.0-1.7 CLOSE-UP of CHRISTIAN alone, """+CU+""", shouting at the camera.
1.7-4.2 CLOSE-UP of DAD alone, """+CU+""", speaking to the camera, the antlers shaking.
4.2-8.7 CLOSE-UP of CHRISTIAN alone, """+CU+""". He shouts "OKAAAY" with a huge open mouth. Then lips closed, he takes one giant breath, cheeks puffing. 7.4 he screams with his mouth wide open, blonde hair flying back.
8.7-13.0 the two-shot exactly as image 1, but the scream has blown Dad's antlers sideways and his hat is crooked. Dead silence. Both look into the camera, lips closed. 10.2 Dad's red nose slowly falls off, plop, and bounces off his belly. 11.3 Christian calmly blows his little party blower once, it unrolls with a sad toot, then lowers it. Dad stares into the camera. Hold.
SOUND: the voices, a wind gust on the scream, one last tiny jingle bell, a plop when the nose falls, one sad party blower toot."""+E)
for n,(d,im,p) in S.items(): json.dump({"prompt":p,"image_urls":[B+"refs/"+i+".jpg" for i in im],"audio_urls":[B+f"inputs/55/s{n}.mp3"],"resolution":"720p","aspect_ratio":"9:16","duration":d,"generate_audio":True},open(f'sd{n}.json','w'))
