import json
B="https://raw.githubusercontent.com/izzopro/Still2move11/claude/cartoon-lipsync-animation-81uwwm/"
P="""3D animated Pixar-style comedy, vertical 9:16. ONE continuous take, no cuts, camera locked, exactly the framing of image 1: the cowboy ALONE on his stool with his guitar in front of a plank wall. He is a heavyset sloppy slob with food stains on his shirt, and he is completely sure he is a superstar.

LIP SYNC FIRST: the audio is a real recording of him. Use that exact voice, melody and timing. His mouth opens exactly when each word is heard, moves with every syllable, shuts on M, B and P, is round on O and W, and is CLOSED in every pause. NEUTRAL mouth, no frozen grin. He faces the camera the whole time, his head stays upright, and nothing ever covers his mouth while he sings or talks. Each word is sung EXACTLY ONCE, never repeated.

LINES (all by the COWBOY):
0.4-0.8 "A one," 1.2-1.6 "a two,"
2.0-6.7 slow, sung: "I gotta pick my clothes up off the floor"
6.7-9.6 sung, long held and trembling, ending on a loud pop: "agaaaain, GAIN!"
9.6-10.5 sung: "and again," 10.6-12.0 sung, long: "baaaby."
12.1-12.6 spoken: "Okay," 12.8-14.2 spoken: "what do you think about that one?"
14.3-15.2 spoken: "You like that one?"
After 15.3 nobody speaks or sings.

ACTING: silly, vain and relaxed. He strums slowly and sways a little with the beat. During the long trembling note his round belly jiggles and he slowly wiggles his eyebrows, very pleased with himself. On the two questions he raises one cocky eyebrow at the camera. 15.6 he looks down and notices the potato chip stuck to his shirt. 16.3 he peels it off, delighted. 16.9 he pops it in his mouth with one very loud crunch. 17.8 he looks back into the camera, chewing slowly and proudly, and winks.
Natural skin tones, face never red, no straining. No other people.

SOUND: only his voice from the audio, then the loud chip crunch. No music, no other voices, no captions, no text."""
json.dump({"prompt":P,"image_urls":[B+"refs/day_one_mario_sloppy_solo.jpg"],"audio_urls":[B+"inputs/51/clean.mp3"],"resolution":"720p","aspect_ratio":"9:16","duration":19,"generate_audio":True},open('sd.json','w'))
