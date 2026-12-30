import json
B="https://raw.githubusercontent.com/izzopro/Still2move11/claude/cartoon-lipsync-animation-81uwwm/"
D="DAD is the heavyset bald bearded man with the tiny brown cowboy hat, food-stained black t-shirt and guitar. "
C="CHRISTIAN is his cute cartoon six year old son: blonde hair, blue eyes, tiny brown cowboy hat, red flannel shirt, gingerbread man cookie. "
L="""
LIP SYNC FIRST: the audio is a real recording. Use the exact voices, words, melody, pitch and timing from it. The speaker's mouth is CLEARLY OPEN AND MOVING, opens exactly when each word is heard, moves with every syllable, shuts on M, B and P, is round on O and W, and is CLOSED in every pause. NEUTRAL mouths, no frozen grins. Whoever speaks faces the camera, head upright, and nothing covers a mouth. ONLY the person named on the line moves their lips; the other one keeps their lips closed. Every line is heard EXACTLY ONCE, never repeated, no added words.
"""
E="\nNatural pale skin tones, faces never red, no straining. Everyone fully dressed, wholesome family sitcom. The raw chicken in the Santa hat on the shelf never moves. No background music, no captions, no text.\n"
H="3D animated Pixar-style family comedy, vertical 9:16, dry deadpan acting. "
S={}
S[1]=(17,["christmas_studio_mario"],H+"ONE continuous take, no cuts, camera locked, exactly the framing of image 1: DAD ALONE on his stool with his guitar in his homemade Christmas studio. He is a sloppy slob who is completely sure he is a superstar."+L+"""
LINES (all DAD):
0.8-3.9 spoken, big showman voice: "Alright everybody, check out my new hit song here"
3.9-5.9 spoken: "for Christmas twenty twenty-six,"
6.0-7.9 spoken, very proud: "called Fat 'n' Bloated."
8.0-8.7 spoken: "Here it is."
8.8-10.1 spoken, counting in: "A one, two, three..."
10.6-13.1 sung, slow and full of soul: "I'm fat and bloated,"
13.2-16.1 sung, long held: "baaaby."
After 16.1 silence, his lips closed.

ACTING: vain and relaxed. He talks to the camera like a TV star. On "Fat 'n' Bloated" he gives his round belly one proud pat and it wobbles. He strums slowly while he sings and sways a little, eyebrows full of emotion. 16.2 he holds his last chord, very moved by himself.
SOUND: his voice from the audio, one soft belly pat, gentle guitar strums only while he sings."""+E)
S[2]=(12,["christmas_studio_mario_christian"],H+"Scene: DAD's homemade Christmas studio of image 1. "+D+C+L+"""
LINES:
0.0-1.8 silence.
1.9-3.0 CHRISTIAN, matter of fact: "No, that's not it."
3.7-5.8 CHRISTIAN, sweet and sing-song: "Maybe it's gingerbread."
6.4-8.3 DAD, tired: "Son, Daddy's trying to play the guitar."
8.3-9.4 DAD: "Sit down and relax."
10.4-11.0 CHRISTIAN, loud: "NO!"
11.1-12.0 silence.

SHOTS, hard cuts, only between lines:
0.0-1.8 the framing of image 1, but at first DAD is alone, lips closed, holding his guitar. CHRISTIAN strolls in from the right like he owns the place, little boots clomping, and hops up on the crate beside his dad. Dad slowly turns his eyes to him.
1.8-6.1 CLOSE-UP of CHRISTIAN alone, front view, face large, head and shoulders, standing on the crate. He talks straight to the camera like a tiny music producer, and on "gingerbread" he holds up his cookie at chest height.
6.1-9.9 CLOSE-UP of DAD alone, front view, face large, head and shoulders. He talks to the camera with great patience, eyes half closed.
9.9-12.0 CLOSE-UP of CHRISTIAN alone again, front view, face large. A calm stare, then one big "NO!", then a calm little shrug, lips closed.
SOUND: little boots clomping, a wooden crate creak, the voices."""+E)
S[3]=(14,["christmas_studio_mario_christian"],H+"Scene: DAD's homemade Christmas studio of image 1. "+D+C+L+"""
LINES:
0.5-1.2 DAD, suddenly high voice: "You know what?"
1.2-2.0 DAD: "I'll sing you a song then."
2.3-3.2 DAD, counting in: "A one, a two..."
3.2-6.8 DAD, sung slow with soul: "Every day is a good daaaay"
7.4-8.5 CHRISTIAN, SINGS one single very loud long high note with his whole heart: "Ohhhh!"
8.8-9.4 DAD, spoken: "Now you know it, kid."
9.4-9.8 DAD, spoken flat: "Whatever."
After 9.9 nobody speaks.

SHOTS, hard cuts, only between lines:
0.0-7.1 CLOSE-UP of DAD alone, front view, face large, head and shoulders, guitar neck low in the picture. He gives up, talks to the camera, then sings with his whole soul, strumming.
7.1-8.6 CLOSE-UP of CHRISTIAN alone, front view, face large: his mouth opens huge and round and he sings the long note like an opera star, arms thrown wide at chest height, blonde hair blown back by his own voice.
8.6-14.0 the two-shot exactly as image 1. Dad's tiny hat has been knocked crooked by the note. He says his line to the camera, totally defeated. 10.2 CHRISTIAN reaches over and pats his dad's big round belly, over the shirt, like a drum, three times: boing, boing, boing. The belly wobbles. 11.8 Christian bites the head off his gingerbread man with one loud crunch and nods at the camera, lips closed. Dad stares into the camera. Hold.
SOUND: the voices, guitar strums only while Dad sings, a light bulb rattle on the loud note, three rubbery belly drum hits, one loud cookie crunch."""+E)
for n,(d,im,p) in S.items(): json.dump({"prompt":p,"image_urls":[B+"refs/"+i+".jpg" for i in im],"audio_urls":[B+f"inputs/53/s{n}.mp3"],"resolution":"720p","aspect_ratio":"9:16","duration":d,"generate_audio":True},open(f'sd{n}.json','w'))
