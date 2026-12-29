import json
B="https://raw.githubusercontent.com/izzopro/Still2move11/claude/cartoon-lipsync-animation-81uwwm/"
M="MARIO is the heavyset bald bearded man in the tiny brown cowboy hat and too-tight stained black t-shirt. "
D="DANI is the mature woman in her late forties with long blonde hair, round black glasses, gray sweatshirt and tiny pink cowboy hat. "
L="""
LIP SYNC FIRST: the audio is a real recording. Use the exact voices, words, pitch and timing from it. The speaker's mouth opens exactly when each word is heard, moves with every syllable, shuts on M, B and P, is round on O and W, and is CLOSED in every pause. NEUTRAL mouths, no frozen grins. Whoever speaks faces the camera, and nothing covers a mouth. ONLY the person named on the line moves their lips; the other one keeps their lips closed. Every line is spoken EXACTLY ONCE, never repeated, no added words.
"""
E="\nNatural pale skin tones, faces never red, no straining. Wholesome family-friendly sitcom comedy. No music, no captions, no text.\n"
H="3D animated Pixar-style comedy, vertical 9:16, dry deadpan sitcom acting. "
S={}
S[1]=(15,["pokemon_dinner_mario_dani"],H+"Scene: the end of dinner at the kitchen table of image 1. "+M+D+"A raw chicken in a tiny cowboy hat sits on a platter at the table like a silent dinner guest and NEVER moves its beak."+L+"""
LINES:
0.5-1.9 DANI: "Uhhh..."
2.2-4.8 DANI: "I'm going to go run to the store and grab some Pokemon packs."
6.5-8.8 MARIO: "Baby, you know I love Pokemon."
9.2-11.9 MARIO: "Are you asking me, or are you telling me?"
12.6-13.9 DANI: "I just told you."
14.0-15.0 silence.

SHOTS, hard cuts, only between lines:
0.0-5.3 the two-shot exactly as image 1. Dani speaks to the camera and pokes her one green pea with a fork; the pea rolls away. Mario happily gnaws... then stops chewing, lips closed, eyes growing wide when he hears "Pokemon".
5.3-12.2 CLOSE-UP of MARIO alone, front view, face large, chest up, his mouth empty. He leans in very seriously, puts one hand on his heart at chest height, and on "telling me" raises one eyebrow.
12.2-15.0 CLOSE-UP of DANI alone, front view, face large. She says the line completely flat, then stares into the camera, no blink.
SOUND: the voices, the fork tapping, the pea rolling, a small chair creak."""+E)
S[2]=(15,["pokemon_dinner_mario_dani"],H+"Scene: the end of dinner at the kitchen table of image 1. "+M+D+"A raw chicken in a tiny cowboy hat sits on a platter at the table like a silent dinner guest and NEVER moves its beak."+L+"""
LINES:
0.6-3.7 MARIO: "Well, I'll give you the permission, because you know I love Pokemon."
3.8-5.0 MARIO: "I love Char-izard."
5.2-6.3 MARIO: "I love TRAP-e-zoid."
6.4-7.5 MARIO: "I love all of them."
9.3-11.5 DANI: "There's no Pokemon named Trapezoid."
12.1-13.6 MARIO: "Okay, honey, get to the store. Bye."

SHOTS, hard cuts, only between lines:
0.0-7.9 CLOSE-UP of MARIO alone, front view, face large, chest up, his mouth empty. He speaks like a generous king; his eyes get dreamy and wet with love on the names; on "Trapezoid" he draws a shape in the air with two fingers low at his chest.
7.9-11.8 CLOSE-UP of DANI alone, front view, face large. One long silent stare at the camera first, lips closed, then she says her line slowly and flat.
11.8-15.0 the two-shot exactly as image 1. Mario talks to the camera with a tiny shooing wave of his hand low over the table. After "Bye" Dani stands up and walks out of the picture on the right; Mario slides her burnt cookie onto his own plate and glances at the chicken.
SOUND: the voices, chair scrape, footsteps, plate scrape."""+E)
S[3]=(9,["pokemon_dani_truck"],H+"Scene: Dani alone drives the rusty blue pickup truck of image 1. "+D+L+"""
LINES (all DANI):
0.0-2.2 silence, only the engine; her lips stay closed.
2.3-6.2 "Oh, I hope I get here and this machine has something open."
6.4-7.7 "Everything's always sold out."
7.8-8.2 "Let's go."

ONE continuous shot, camera on the hood exactly as image 1, face to the camera the whole time. 0.0-2.2 the old truck bounces hard over a pothole with a loud clank, her hat hops, the chicken bobblehead wobbles like crazy. She talks to the camera, leaning over the wheel, intense like a getaway driver. On "Let's go" she stomps the gas, the engine roars and the corn dogs slide across the dashboard. Street lights pass behind.
SOUND: her voice, rattling old engine, pothole clank, engine roar at the end."""+E)
S[4]=(8,["pokemon_dani_machine"],H+"Scene: Dani alone at a card vending machine, seen from inside the machine as in image 1. "+D+L+"""
LINES (all DANI):
0.7-2.6 "I'm going to touch it, touch it, touch it!"
3.1-4.2 "Yes!"
After 4.3 nobody speaks.

ONE continuous shot, camera locked, exactly as image 1, her face to the camera the whole time. She whispers to the machine like a lover, and pokes the glass once with one finger on every "touch it", low in the picture and never in front of her mouth, a bright beep on each poke. 2.7 a cheerful jackpot light flashes over her face. 3.1 "YES!" with huge happy eyes. 4.6 she throws both arms around the machine and hugs it, her cheek squashed flat against the glass, eyes closed in bliss, lips closed.
SOUND: her voice, a beep on every poke, a jackpot chime, a heavy clunk of a box dropping, then a squeaky cheek sliding on glass."""+E)
S[5]=(10,["pokemon_dani_front_door","pokemon_dinner_mario_dani"],H+"Scene: Dani comes home. Image 1 is the front door. Image 2 is the kitchen table where Mario waits; Dani is NOT at the table. "+M+D+L+"""
LINES:
0.0-1.0 silence, the door flies open.
1.1-2.4 DANI, sung out loud and proud: "Honey, I'm home!"
3.4-5.4 MARIO: "Baby, what did you get from that machine?"
5.4-6.1 MARIO: "Show Daddy."
6.8-8.9 DANI: "I got this Prismatic bundle."
9.0-10.0 silence.

SHOTS, hard cuts, only between lines:
0.0-2.9 image 1: the front door bangs open and Dani stands there facing the camera, wind in her hair, face large, holding the card box at chest height.
2.9-6.4 CLOSE-UP of MARIO alone at the kitchen table, front view, face large, chest up, mouth empty, corn dog sticks and the raw chicken in the tiny hat beside him. He has not moved since dinner. He asks slowly and very seriously, then wiggles his eyebrows.
6.4-10.0 image 1 again, CLOSE-UP of DANI at the door, front view, holding the box at chest height, proud like she won a gold medal; the box sparkles.
SOUND: door bang, wind, the voices, a small magic sparkle on the box."""+E)
S[6]=(12,["pokemon_open_pack_mario_dani","pokemon_trapezoid_card"],H+"Scene: Mario and Dani open a card pack at the kitchen table of image 1. Image 2 is the card, seen ONLY in the one card shot and in Mario's hand after it. "+M+D+"The raw chicken in the tiny hat is a silent guest and NEVER moves its beak."+L+"""
LINES:
0.6-2.5 MARIO, very excited high voice: "Damn, girl, that's what I'm talking about!"
2.9-4.6 DANI, chanting: "God pack! God pack!"
4.6-6.2 MARIO, very excited high voice: "Open that up, open it up, open it up!"
6.2-7.8 MARIO: "Ohhh, let's go!"
8.1-8.8 MARIO, whispering: "Thank you."
After 8.9 nobody speaks.

SHOTS, hard cuts:
0.0-2.7 CLOSE-UP of MARIO alone, front view, face large, amazed.
2.7-4.6 CLOSE-UP of DANI alone, front view, face large, shaking the foil pack low at her chest like a maraca.
4.6-6.2 the two-shot exactly as image 1: Mario bounces on his chair, his belly jiggles the table; Dani tears the pack open, lips closed, and golden light shoots out of it.
6.2-7.0 image 2, full screen: the glowing card in Mario's greasy hands.
7.0-12.0 the two-shot exactly as image 1: Mario yells "let's go", then looks up to heaven and whispers "Thank you". 9.2 he slowly turns to Dani with a smug closed-mouth smile and holds the card up next to her face. She slowly looks into the camera, completely defeated, lips closed, one eye twitching. Hold.
SOUND: the voices, foil shaking and ripping, table rattling, a golden angelic shimmer when the pack opens, then total silence at the end."""+E)
for n,(d,im,p) in S.items(): json.dump({"prompt":p,"image_urls":[B+"refs/"+i+".jpg" for i in im],"audio_urls":[B+f"inputs/52/s{n}.mp3"],"resolution":"720p","aspect_ratio":"9:16","duration":d,"generate_audio":True},open(f'sd{n}.json','w'))
