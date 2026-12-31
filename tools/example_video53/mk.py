import json
B="https://raw.githubusercontent.com/izzopro/Still2move11/claude/cartoon-lipsync-animation-81uwwm/"
H="3D animated Pixar-style comedy, vertical 9:16. ONE continuous take, no cuts, camera locked, exactly the framing of image 1: the cowboy ALONE on his stool with his guitar in front of a plank wall. He is a heavyset sloppy slob with food stains on his shirt, and he is completely sure he is writing the greatest song in history. The whole song has only two words.\n"
L="""
LIP SYNC FIRST: the audio is a real recording of him. Use that exact voice, words, melody and timing. His mouth is CLEARLY OPEN AND MOVING, opens exactly when each word is heard, moves with every syllable, shuts on M, B and P, is round on O and W, and is CLOSED in every pause. NEUTRAL mouth, no frozen grin. He faces the camera the whole time, head upright, and nothing ever covers his mouth. Each word is heard EXACTLY ONCE as in the audio, never repeated, no added words.
"""
E="\nNatural skin tones, face never red, no straining. No other people. No background music, no captions, no text.\n"
S={}
S[1]=(13,["day_one_mario_sloppy_solo"],H+L+"""
LINES (all by the COWBOY):
0.6-1.9 spoken, counting in: "One, two, three, four."
2.7-5.2 sung, long and full of soul: "Every daaaay"
5.3-6.0 silence.
6.1-7.9 spoken, disgusted: "Ooh, that stinks. Oh gosh."
8.4-9.0 a short grunt: "Uhh"
9.7-12.7 sung, long and full of soul: "Eeevery daaaay"

ACTING: he taps his boot four times while he counts, then strums one big soulful chord and sways. 5.3 he stops, lips closed, sniffs the air twice, lifts one arm a little and sniffs toward his own armpit, face still to the camera. 6.1 he says his line to the camera, disgusted. 8.4 he shakes it off with a shrug, very professional. 9.7 he strums and sings again with huge feeling, eyebrows up, belly gently swaying.
SOUND: his voice from the audio, four boot taps, two loud sniffs, gentle guitar strums only while he sings."""+E)
S[2]=(22,["day_one_mario_sloppy_medium"],H+L+"""
LINES (all by the COWBOY):
0.8-3.9 sung, quick and bouncy: "Every day, every day, every day, every day, every day."
3.9-4.3 spoken, amazed: "That's it."
4.3-8.5 sung, faster and faster like a stuck record: "Every day, every day, every, every, every day, every day, every day, every day, day, day, every day, every..."
8.7-10.0 spoken, impressed: "I think that's something."
10.7-11.4 spoken, thinking: "Sounds like..."
11.4-13.6 silence, lips closed, thinking very hard.
13.7-14.9 spoken, very proud: "Sounds a little like Kinny Chezny."
16.4-17.8 sung, loud and fast: "Every day, every day, every day, day, day!"
After 17.9 nobody speaks or sings.

ACTING: he strums faster and faster with the words, his whole body bounces, the tiny hat hops on his head on every "day". 8.6 he stops dead, stunned by his own genius. 11.4 he looks up to one side, thinking, his face still to the camera, and slowly scratches his belly. 13.7 one cocky eyebrow goes up. 16.4 he attacks the guitar like a rock star. 17.9 one guitar string snaps with a huge twang and flicks his tiny hat up in the air. 18.8 the hat lands back on his head sideways. He does not blink. 20.0 he gives the camera one slow, proud nod, lips closed. Hold.
SOUND: his voice from the audio, guitar strums only while he sings, a belly scratch, then one huge cartoon string snap BOING and a soft hat plop, then silence."""+E)
for n,(d,im,p) in S.items(): json.dump({"prompt":p,"image_urls":[B+"refs/"+i+".jpg" for i in im],"audio_urls":[B+f"inputs/54/s{n}.mp3"],"resolution":"720p","aspect_ratio":"9:16","duration":d,"generate_audio":True},open(f'sd{n}.json','w'))
