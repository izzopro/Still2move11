# Handoff prompt for a new thread

**Keep replies to me short: a few plain lines.**

**Default from video 44b on: make every video with Seedance 2.6 through my Higgsfield API (key saved on the cloud environment), with no approvals. See RECIPE.md "Seedance 2.6 via API (default)".**

Copy everything inside the fence below into the first message of a new thread on the same repository (izzopro/Still2move11, branch `claude/cartoon-lipsync-animation-81uwwm`).

```
You're continuing my comedy music-video series in the repo izzopro/Still2move11 (branch claude/cartoon-lipsync-animation-81uwwm). Read CLAUDE.md, RECIPE.md and HANDOFF.md first and follow them exactly. Here is the full context.

WHO / WHAT
- I'm the creator. I make silly comedy music videos of my 3D-cartoon self: a chubby, bald, bearded hillbilly cowboy with a tiny brown cowboy hat, black tee, jeans, boots and a sunburst acoustic guitar. He sits on a stool in a warm wooden barn with ropes and horseshoes on the wall.
- In duets, my wife Dani joins me: blonde, big round black glasses, gray sweatshirt, tiny pink cowboy hat, on her own stool to my right.
- I send voice memos (.m4a). Every recording becomes one vertical video.

STANDING RULES (always)
- 720p, vertical 9:16.
- Lip sync to the exact words is the top priority.
- Use my real voice. At least 75% must stay original audio; up to 25% may be invented for a punchline (optional).
- Sound design on every video: every gag gets an audible sound effect (Higgsfield's Epidemic Sound library), placed in the pauses.
- Humour: silly, goofy, vain, over-the-top. One physical gag that acts out every line, and real sounds in the recording become gags.
- Never turn Mario's face red or show him straining, even when he's mad; write "normal skin tone in every shot" in every prompt.
- Mario's default attitude (from 26b): a silly hillbilly who keeps hitting on his wife, grounded and seated, small gags like a squeaky fart; no red-faced straining or over-the-top stunts.
- Dani's default character: when she isn't singing she adores me like crazy (heart eyes, swooning, hugging my arm, blowing kisses) and is just as silly as me. Her mouth stays closed while I sing.
- If I ask for a "tense" or annoyed version, we're mad at each other instead: eye rolls, scooting stools apart, yanking strings, hat smacks, and curse words get a 1 kHz bleep.

FULL AUTHORIZATION
- I've given you full approval and full authorization. Never ask me to approve, confirm or choose anything. Make the call yourself and finish the whole video end to end.
- Only contact me when the finished video is ready.
- If credits run low, work within the balance: for example, run Sync only on the speech ranges and splice the result back in. Never buy credits.

DEFAULT PIPELINE (RECIPE.md has the details)
1. Transcribe with faster-whisper large-v3 in the Higgsfield sandbox, using word timestamps plus a pitch check. My voice sits around 90–160 Hz, Dani's around 200–380 Hz. If Dani is in it, send me the transcript first, each line with MARIO or DANI on top and its time range, and wait for my OK before generating anything (video 23 gave Dani's last line to Mario).
2. Mix sound effects (and bleeps) into the pauses in the sandbox with numpy, then run a 0.95 limiter.
3. Wan 2.7 (wan2_7) at 720p 9:16, in pieces of 15 s or less, driven by the mixed audio. Start images:
   - solo: 26cb4355-f415-4b35-8f9c-12346579c472
   - duet barn: image job d6955861-4271-4752-b05d-eff13bb25821
   Prompt every line with its timing, who's speaking, and the gag.
4. Join the pieces at 30 fps, 720x1280.
5. Sync Lipsync 3 (sync_so):
   - sync_mode cut_off
   - segments = speech ranges only
   - for duets, top-level active_speaker_detection {auto_detect: true}
6. Check a frame sheet and the audio.
7. Save to videos/NN_name_..._720p.mp4 then commit and push.
8. Send me the file.
9. Log a row in the "Singing Cartoon Style — Engine Notes" Claude Doc (doc 2fe57727-4340-46da-a2bf-021f9bc0a322; insert rows after block mx74z4rnf3t.9603).

HIS LOOK: heavyset and a little sloppy, big round beer belly sticking out under a too-tight stained black t-shirt, sagging jeans. Never make him look fit; use the original solo frame as a reference for new locations.

DIALOGUE SKITS (scenes, not songs, e.g. video 20/20b at Benny's café)
- Default is MiniMax H3 (my pick): lock the faces with gpt_image_2_6 keyframes (master wide shot, then each close-up made from it), cut a shot list by speaker, then make every shot with minimax_h3 from that shot's keyframe (image_references) plus my real voice clip (audio_references), 5 s minimum per shot. It keeps my real voice and moves only the speaker's mouth, at about 2 credits/s. Join at 30 fps with the full mix and SFX. RECIPE.md has the steps.
- Fallback for a shot MiniMax fumbles: Kling 4.0 image-to-video + Sync Lipsync 3 (video 20's method).
- Grok Video 1.5's audio input failed every time (Dec 2026); don't use it for lip sync.

ALTERNATIVE STYLE
- If I say "Seedance version", do one Seedance 2.6 pass through the API at 720p 9:16 with the start image and the mixed audio as references. Write a lip-sync-first prompt with exact words and timings, mouth-shape rules, the gags, and a SOUND section that says no music and no text.
- Seedance re-sings in an imitation voice, and I like that style too.
- Mix any gag sound (a fart, a crash, a horn) into the audio reference itself and name it with its time in the prompt.
- Seedance caps at about 30 s. For a longer recording, remove silences in the mix to fit, or split it into two shots.
- For a new location, make a new start image with gpt_image_2_6 at 9:16, using the cowboy start frame as the reference.

ENVIRONMENT QUIRKS
- This container can download Higgsfield generation outputs (d8j0ntlcm91z4.cloudfront.net) and upload to upload.higgsfield.ai.
- It cannot download Higgsfield uploads (d2ol7oe51mr4n9.cloudfront.net), Epidemic Sound files or Runway outputs. Do all mixing in the Higgsfield sandbox, and pull final files from generation outputs, or rebuild locally from Wan outputs, which carry the mixed audio.
- Long sandbox jobs (whisper) must run with background:true.
- Upload flow: media_upload, then curl PUT, then media_confirm.

The last finished videos are 14 (solo fart gag, Seedance), 14b (curbside car-crash ending, Seedance), 15 (tense duet with bleeps, Wan + Sync) 16 (playpen skit with sick Dani and the babies, Seedance; recording trimmed to Seedance's 30 s cap by cutting silences) 17 ("put some meat behind it" duet in the original barn, Wan + Sync), 17b (grounded Seedance remake of 17) 18 (solo hungover "Everyday" take: keys jingle, hiccup, whiskey bottle, slump onto the guitar; Wan + Sync), 18b (Seedance version of 18) and 19 ("Everyday" take 2, Seedance: opens with him straining out a tight fart, made by adding 1.5 s of silence before the recording for the strain and a library fart; ends with him clapping for himself) and 20 (dialogue skit at Benny's café in Louisiana with Dani and the obnoxious waitress Barbie; Kling 4.0 cutscenes + Sync) and 20b (the same skit remade with MiniMax H3 straight from my voice; the new skit default) and 21 (Benny's scene 2, MiniMax H3: opens on a "30 SECONDS LATER..." card; Barbie brings him a beer, he's allergic, his face swells up, Dani stabs him with an EpiPen, his hat pops off) and 22 (county fair midway, Seedance 2.5 in two halves: bickering about circus vs county fair, "tomato, tomata", the crowd stops and stares, cotton candy, a juggler bonks him, Dani threatens him with the pin and bonks him at the end) and 23 ("your mom": the make-up talk on a bench outside the fair at dusk, MiniMax H3: puppy-dog eyes, "makeup time" eyebrow wiggle and belly pat, a crushing bear hug that squashes her cotton candy, she shoves him off, "And so is your mom" rimshot, he hikes up his jeans and storms off) and 24 (home studio, MiniMax H3: he records "Get Downtown Faster on a Bike" on a 4-track in a tiny closet studio, loses count, a string snaps, Dani teases from the door, he whines for tea, she brings "tea" that's really beer, his face swells up and she laughs) and 25 (solo bar gig, MiniMax H3: smoking a cigarette on a dive-bar stage, keeps restarting his song, a scrawny "#1 FAN" superfan rushes the stage to kiss him, he palms the fan's face away and tells him to get in line for an autograph; a silent tail shot after the recording ends lands the smooch on his cheek) and 25b (Seedance 2.5 remake of 25 with a new ending: the fan steals his guitar in a tug-of-war, the strap snaps, he lands flat on his back, legs in the air; 25c is the Seedance kiss-ending version) and 26 (first video through my Higgsfield API, Seedance 2.5, barn serenade: he scoots his stool over with a screech, belly roll, drops to one knee with cracking knees, Dani's glasses fog up, his face goes beet red on the high note, he can't get up so she hauls him up by the shirt, burp then she kisses him anyway) and 26b (my preferred direction: same song, calmer: he stays on his stool, no red face or crazy stunts, just a silly hillbilly flirting nonstop with winks and eyebrow wiggles, two little squeaky farts, Dani gloating over him and kissing his cheek) and 27 (solo safari TV commercial, Seedance 2.5 via API in two parts: nervous squeaky farts, the lion creeps up while he sings, the calm guide says he won't attack, the lion pounces, big fart on the fall, "He bit me!", the lion sits on his belly batting his face like a kitten; Seedance's ad-libbed curse bleeped) and 28 ("Momma money" duet, Seedance 2.5 via API in two parts: Dani grills me on the toilet about a wad of cash, nervous squeaky fart in the bowl, $100 bills in my boots and under my hat, she calls Mama on speaker, Mama says "I didn't lend you shit", I hide under my hat while Dani takes the cash) and 28b (same audio in my rusty pickup, me driving and Dani riding shotgun: cash rains from the sun visor, dodging a chicken, a cow moo makes me swerve, brake-slam skid on Mama's line, Dani throws the cash out the window) and 29 (bedtime gas duet, Seedance 2.5 via API with hard-cut cutscenes: the quilt balloons from a fart, the deer head squints, chili bowl, Dani's glasses fog green, the bed rattles, the cat flees, her hair blown wild, pillow bonk; my real curse words spliced back in) and 30 (home studio take 90, Seedance 2.5 with cutscenes: Dani sneezes into her chips, crunches and crinkles while I whine like a big baby, then my long fart pins the 4-track needles, her glasses fog and she slams the door) and 31 (Channel 33 Action News Alabama at 6 a.m., Seedance 2.5 via API in two parts with cutscenes: a red-blazer anchor interviews a giddy me, Dani cheers at home watching on the old TV, a loud fart mid-question, the anchor clips a clothespin on her nose and her big hair wilts, cayenne pepper tea from a steaming thermos; I called it absolutely hilarious) and 32 (its sequel, my performance: the anchor with flat hair and a clothespin sprays air freshener, I correct her "grand new song", Dani raises her mug at home, I count to eight with boot stomps, forget the song, a string snaps, I call for the commercial, one giant fart knocks the station off the air and Dani's TV says PLEASE STAND BY) and 33 (third part, that night in bed: newspaper headline LOCAL MAN STINKS UP CHANNEL 33, I hide behind the paper, blame the cayenne tea, a GHOST PEPPER TEA tin on Dani's nightstand that she sneaks away, I cry about my bowels, my recorded fart knocks the wedding photo off the wall and Dani clips on the clothespin; 31-33 are also joined as channel33_full_trilogy_31-33_720p.mp4) and 34 (pulled over: I sing in my truck, Deputy Darla, a big sloppy red-haired lady cop with a mustard bottle in her holster, farts, burps and spits while grilling me, PLATE IS IN THE MAIL cardboard, cocktail umbrella, pull my finger, Channel 33 flashback, she hauls me off in the back of her car; every curse bleeped, because I asked for it), 36 (supermarket showdown: Gary, a fat dorky security guard with a sticker badge, thinks my belly is a stolen ham; I have the receipt, say Boo, he falls in the toilet paper and the ham rolls out of his own shirt) and 37 (gym: I film my fitness journey with a corn dog, Chad the orange gym owner wants a towel on the bench, I tell my followers he wants my stinky butt towel, towel fight, Deputy Darla). 36 and 37 use new lines in my cloned voice (tools/clone_say.py). There is no 35: I did not like the outer space idea. 38 is Shut your mouth: after the Channel 33 shame I drop the cowboy look in a black and white montage, become a punk rock star with a pink mohawk, scream Shut your mouth on stage, then it cuts to me alone in the garage at 1 a.m. with a feather duster on my head and gnomes for a crowd, and Dani shakes her head but stands beside me (stills in refs/). 39 is part 2, Every Day: I write my hit song in the garage on a pizza box, picture it on stage with a gnome band, a raccoon pulls my pajamas, and Dani joins as backup with one CLANG on a pot lid. 40 is Band promo: I hand out pizza box business cards in front of a grocery store and keep calling Roz, a tough woman, "sir" until she swings and I land in the shopping carts. 41 is Burnt Christmas cookies: I burn the cookies, fart through my excuses, Dani says "Sure" to fun time, the whole house bounces from outside, and by candlelight she says "We need to get your colon checked." 42 uses the same recording for a new story, Took Too Many: I'm in the ER after taking the whole bottle, Dani is madly in love and proud, she races my bed into a closet, and an old couple outside finds the last tablet. 43 is Thanks Baby: I can't finish a song in my filthy studio, drag the studio down the hall on my headphone cable, pet a raw chicken while asking Dani about it, and she lies that it sounds good. I want the comedy edgy, hard and deadpan, never corny, and when I give you a setup, stick to it. 44 is You're Out: Dani and I on the original stools (videos/11_duet_start_image.png) arguing over the barbecue song until I push her stool out of the picture and she slides back in from the other side. Wait for my next recording.
```
