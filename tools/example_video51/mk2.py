exec(open('mk.py').read().split("S={}")[0])
S={}
T="On every line the speaker's mouth is CLEARLY OPEN AND MOVING, big readable lip shapes, teeth and tongue visible on the open vowels. "
S[7]=(7,["pokemon_open_pack_mario_dani"],H+"Scene: Mario and Dani with a card pack at the kitchen table of image 1. "+M+D+"The raw chicken in the tiny hat NEVER moves its beak."+L+T+"""
LINES:
0.7-2.6 MARIO talks, very excited high voice: "Damn, girl, that's what I'm talking about!"
3.1-4.7 DANI talks, chanting: "God pack! God pack!"
4.7-6.3 MARIO talks, very excited high voice: "Open that up, open it up, open it up!"
6.4-7.0 silence.

SHOTS, hard cuts, only between lines:
0.0-2.9 CLOSE-UP of MARIO alone, front view, head and shoulders, he TALKS straight to the camera, amazed, eyebrows jumping.
2.9-4.7 CLOSE-UP of DANI alone, front view, head and shoulders, she TALKS straight to the camera, chanting proudly, shaking the foil pack low at her chest like a maraca.
4.7-7.0 CLOSE-UP of MARIO alone again, front view, he TALKS straight to the camera, bouncing on his chair like a little kid; golden light starts to glow on his face from below at 6.3.
SOUND: the voices, foil shaking, table rattling, foil ripping at the end."""+E)
S[8]=(8,["pokemon_open_pack_mario_dani","pokemon_trapezoid_card"],H+"Scene: Mario and Dani at the kitchen table of image 1, the pack has just been opened. Image 2 is the winning card. "+M+D+"The raw chicken in the tiny hat NEVER moves its beak."+L+T+"""
LINES (all MARIO; Dani never speaks):
0.4-1.9 "Ohhh, let's goooo!"
2.4-3.0 whispering: "Thank you."
After 3.1 nobody speaks.

SHOTS, hard cuts:
0.0-0.9 image 2, full screen: the glowing card in Mario's greasy hands.
0.9-3.6 CLOSE-UP of MARIO alone, front view, head and shoulders: he yells "let's go" straight to the camera, then raises his eyes to the ceiling with his face still to the camera and whispers "Thank you" with moving lips, overcome with emotion.
3.6-8.0 the two-shot exactly as image 1, both sitting. Mario, lips closed in a smug little smile, slowly slides the card up beside Dani's face and holds it there. Dani slowly turns her eyes from the card to the camera, completely defeated, lips closed, one eye twitches. They hold still.
SOUND: the voices, golden angelic shimmer on the card, then dead silence and one tiny cricket chirp."""+E)
for n,(d,im,p) in S.items(): json.dump({"prompt":p,"image_urls":[B+"refs/"+i+".jpg" for i in im],"audio_urls":[B+f"inputs/52/s{n}.mp3"],"resolution":"720p","aspect_ratio":"9:16","duration":d,"generate_audio":True},open(f'sd{n}.json','w'))
