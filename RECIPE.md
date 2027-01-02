# Singing cowboy video recipe

This is the current default, since video 10 ("Daddy song"). The creator's verdict was "hilarious, lip sync pretty darn good". Follow it for every new cowboy recording unless the creator asks otherwise.

## Standing rules from the creator
- 720p, vertical 9:16.
- Lip sync to the exact words is the top priority.
- Use the creator's real voice. At least 75% must stay original; up to 25% may be invented for a punchline. That share is optional.
- Every video gets sound design: each gag gets an audible sound.
- Silly, goofy, vain humour, with physical gags that act out the words.
- Keep the gags grounded: faces, timing and body language between the two of them, with real props they already have (guitar, hats, stools). Video 17's surreal gags (steam out of her ears, flying hams, a shattering jar) were "a little too weird"; the grounded remake 17b is the target. Use surreal gags only when the creator asks for them.

## Pipeline
1. **Transcribe** the recording with word timestamps (faster-whisper `large-v3` in the Higgsfield sandbox). Note every non-voice sound (thump, cough, inhale) and its time; each one becomes a gag.
2. **Start frame:** use the vertical cowboy-with-guitar frame with the mouth closed.
   - Higgsfield media `26cb4355-f415-4b35-8f9c-12346579c472`.
   - It is the frame at 1.0 s of `videos/08c_again_sfx_punchline_sync_720p.mp4`.
3. **Split** the audio at natural pauses into pieces of 15 s or less (Wan 2.7's cap).
4. **Wan 2.7** (`wan2_7`), one call per piece:
   - Settings: 720p, `aspect_ratio` 9:16, `start_image` = the start frame, `audio_references` = the piece, `duration` = the piece length rounded up.
   - Wan plays the real audio unchanged and drives the mouth and body from it, so no re-timing is needed.
   - Cost: about 1.5 credits/s.
5. **Join** the pieces at 30 fps and trim to the audio length.
6. **Sound design:**
   - Find effects with `search_sound_effects` and fetch them with `download_sound_effect` at high quality (Higgsfield's Epidemic Sound library).
   - Place each effect whole inside a pause. Short hits such as clicks can land on beats.
   - Mix 4–6 dB under the voice and run a limiter at 0.95.
7. **Sync Lipsync 3** (`sync_so`):
   - Input video: the joined Wan video. Input audio: the final mix.
   - Set `sync_mode` to `cut_off`.
   - Set `segments` to the sung or spoken ranges only (from the transcript, about ±0.1 s), so the effects never move the mouth.
   - Cost: about 3 credits/s.
8. **Check:**
   - Output audio envelope correlation with the original should be 0.98 or higher.
   - Look over a frame strip at the key words and gags.
   - Save as `videos/NN_name_wan_sync_720p.mp4`, commit, and log it in the "Singing Cartoon Style — Engine Notes" doc.

Typical cost is about 70 Higgsfield credits per 15 s. Video 10 is 26 s and cost about 40 for Wan plus about 80–95 for Sync.

## Wan prompt template (one per piece; times relative to the piece)
```
[Framing: nothing for the first wide piece; "Medium close-up." for the next piece so the join reads as a cut]
The chubby 3D cartoon hillbilly cowboy sings and talks to camera EXACTLY to the reference audio,
perfectly lip synced to every word, mouth closed in the pauses. Big silly comedic acting,
3D cartoon style, warm barn.
<start>-<end>s <physical action tied to the words>, "<exact words>".
... one line per phrase ...
<time of a non-voice sound>s <prop or slapstick gag that matches that sound>.
Keep the character exactly as in the start image.
```

### Video 10 example (first piece, 0–12.8 s)
```
The chubby 3D cartoon hillbilly cowboy sings and talks to camera EXACTLY to the reference audio, perfectly lip synced to every word, mouth closed in the pauses. Big silly comedic acting, 3D cartoon style, warm barn.
0.5-4.3s he strums his guitar and sings earnestly, eyes closed, swaying, "Every day, I'm trying to find a way".
5.0-8.5s he suddenly stops strumming, opens his eyes, frowns, waves one hand and shakes his head, embarrassed, talking to the camera: "Wait, that's not it. That's not how I sing the song. Let me try that again." He cracks his knuckles and rolls his shoulders.
8.8-11.6s he counts in, "1, 2, 1, 2, 3, 4", nodding his head and tapping his foot hard on every number.
11.6-12.8s he bursts into a big proud belt, "Give me a break", strumming hard, slow camera push-in.
Keep the character exactly as in the start image.
```

### Rules that made it work
- Give each phrase one physical gag that acts out the words. Examples: waving off a bad take, cracking knuckles, a foot tap on every count, scratching his head under the tiny hat, a sheepish shrug to camera.
- Turn real sounds in the recording into gags. The thump after "Oops" became the guitar slipping off his lap.
- Quote the exact words. Mouth-shape instructions aren't needed with this pipeline.
- Keep prompts short.

## What not to do (learned the hard way)
- **Seedance 2.5 and MAGI-2:** they re-sing the audio in an imitation voice, so the lips don't match the real recording. Use them only for an optional invented punchline of 25% or less.
- **Runway talking video:** it gives a horizontal talking head with small mouth movement and no acting.
- **Intone:** it fails on coughs and other non-voice sounds.
- **Wan 2.7 alone:** the voice is correct but the lips are weak. Always finish with Sync Lipsync 3.

## Environment notes
- This container can download Higgsfield generation outputs (`d8j0ntlcm91z4.cloudfront.net`).
- It cannot download Higgsfield uploads, Runway outputs or Epidemic Sound files. Do mixing in the Higgsfield sandbox; the final file comes back as the Sync Lipsync output.

## Duets: two approved styles (the creator "loves both", video 12 vs 12b)
- **Real voices (default):** Wan 2.7 + sound effects + Sync Lipsync 3, as below. Your real voices; about 120–135 credits for 26 s.
- **Seedance-only (alternative):** one Seedance 2.5 `omni_reference` pass, 720p, with the duet start image + the full recording as the audio reference. Use a lip-sync-first prompt: every line with speaker and timing, "only the person speaking moves their mouth", mouth-shape rules, Dani adoring between her lines, sound effects asked for in the prompt. It re-sings in imitation voices, and the real voice can't be laid over it. About 7 credits/s (189 for 27 s). Offer it as a second version when the creator wants one.

## Solo Seedance-only version (video 14)
- One Seedance 2.5 `omni_reference` pass at 720p 9:16: `image_references` = the solo start frame `26cb4355-…`, `audio_references` = the recording, `duration` = the audio length rounded up. Cost is about 7 credits/s (about 168 for 24 s).
- **Extra gag sounds (a fart, for example):** mix the library effect into the audio reference itself, in a pause. If the pause is too short, open it up with about 1 s of silence first. Then name the sound and its exact time in the prompt. Seedance reproduces it and acts it out. Video 14 did this with "Farts, Designed, Fart, Long 01" at 14.35 s: a red-faced strain on the high note, a fart, the hat popping off, a green gas cloud, a nose pinch.
- Use the same lip-sync-first prompt as the duet version: exact words with timings, mouth-shape rules, one physical gag per line, and a SOUND section that says no music bed and no text.

## Bleeping curses (video 15)
- Find each curse word's exact span. Whisper word times can be off on yelled words, so re-transcribe a short crop around the word and check the loudness and pitch frames. Then replace that span (about ±0.02 s) with a 1 kHz sine tone at about 0.9 × the voice peak, with 6 ms fades.
- Bleep before cutting the Wan pieces, so Wan and Sync both get the bleeped audio. Keep the bleep inside that speaker's Sync segment so the mouth keeps moving under it.
- **Tense or annoyed duets:** when the creator asks for it, this replaces Dani's usual adoring direction for that video. Use petty gags in the pauses: an eye roll, scooting her stool away, yanking his guitar strings, a record scratch after a curse, a smack with the pink hat.

## Low credits: lip-sync only the speech (video 15)
- Sync costs about 3.6 credits per second of input video. If the balance is short, cut the joined Wan video and the mix into clips that hold only the speech. Skip the long pauses and the action-only tail, and cut on 30 fps frame boundaries.
- Run Sync on each clip, with segment times relative to the clip.
- Rebuild the video locally: the Wan parts come from the downloaded Wan outputs (they carry the mixed audio), and the Sync clips use their own audio.
- Check the audio envelope lag of each clip against the Wan audio; it should be 50 ms or less.
- Video 15 cost 69 credits this way instead of 90.

## Join and audio check (video 17)
- Cut the mix into pieces that touch end to end without overlapping (the end of piece A is the start of piece B). Overlapping pieces push every later piece late by the overlap.
- With `segments`, Sync keeps the input video's own audio outside the segments. That audio can be louder (the stereo Wan audio is downmixed) and slightly offset. Always put the exact mix back on the Sync output with `ffmpeg -map 0:v -map 1:a -c:v copy`. Build the mix from the Wan pieces' left channel (`pan=mono|c0=c0`), which matches the mix sample for sample.
- Pick split points on a 30 fps frame boundary (a multiple of 1/30 s, e.g. 12.2333 or 12.2667, not 12.25). Then each Wan piece's video and its own audio join with no shift. Video 18 split at 12.25 and so ran piece B 17 ms late (video and audio together, so the lips stayed in sync).
- Media upload names `.wav` audio as `.mp3`, so send Sync an mp3 and keep the wav for the final remux.

## Duets (video 11)
1. **Starting image:** make it with `gpt_image_2_6` at 9:16. Give it the cowboy start frame plus a photo of the partner as references. Prompt for a matching silly 3D cartoon caricature of the partner, sitting on stools side by side, both front-facing, mouths closed. Video 11 used Higgsfield image job `d6955861-4271-4752-b05d-eff13bb25821`, the cowboy plus his wife Dani with a pink cowboy hat.
2. **Who sings what:** tell the voices apart by pitch. His voice sits around 90–160 Hz, hers around 200–380 Hz.
3. **Wan prompt:** name the singer on every line ("the COWBOY…", "the WIFE…"). Add "Only the person speaking moves their mouth."
4. **Dani's character (the creator's standing direction, always include it):**
   - When she isn't singing, she adores her man like crazy. She's all about him: heart eyes, gazing up at him, resting her chin on her hands, hugging his arm, swooning, mouthing "wow", fanning herself, blowing him kisses, wiping a proud tear, cheering him on.
   - She's as silly as he is: goofy faces, big over-the-top reactions, playful hair flips and diva moves.
   - Give her a reaction gag on every one of his lines, keeping her mouth closed while he sings so the lip sync stays clean.
   - Put this in the Wan prompt for every piece, for example: "Whenever the WIFE is not singing, she gazes at the cowboy with heart eyes, totally adoring him, swooning and goofy, mouth closed."
5. **Sync Lipsync 3 (video 12 update):** start with top-level `active_speaker_detection: {auto_detect: true}` plus plain `segments` (no per-segment face points). On video 12, the per-segment face-point version failed twice with "Something went wrong", while auto-detect worked first time and moved the right mouth on every line. The older approach is below as a fallback.
6. **Fallback:** give one segment per turn, each with `active_speaker_detection: {frame_number: 0, coordinates: [x, y]}` on that singer's face. In the wide two-shot the cowboy's face is at about (200, 320) and the wife's at about (525, 345) in a 720x1280 frame. Check the face positions on a few frames first.

## Dialogue skits with cutscenes (video 20, Benny's café)
For a spoken scene (not a song) with several characters and camera cuts, Kling keeps the faces identical from shot to shot. Kling has no audio input, so the real recording is lip-synced afterwards with Sync.
1. **Transcribe and attribute** every line (pitch + context; a third voice, e.g. the waitress, gets her own label).
2. **Lock the faces with stills:** make one master wide shot with `gpt_image_2_6` (9:16, quality high, the cowboy and Dani start frames as `image_references`), then make every keyframe from the master as a reference: wide two-shot, two-shot with the new character approaching, a close-up of each character. Check them side by side before animating.
3. **Shot list cut by speaker:** one shot per line or exchange, the speaker's close-up while they talk, wide shots for entrances and reactions. Each shot gets a physical gag and the SFX time it lands on.
4. **Kling 4.0 (`kling4_0`), image-to-video**, `start_image` = keyframe, 720p 9:16, duration = shot length rounded up (3–15 s), batched with `generate_video_batch`. The prompt says who talks (mouth moving softly) and who listens (mouth closed). About 25 credits per 10 s.
5. **Join** in the sandbox at 30 fps, 720x1280, trimming every shot to its exact frame count. The audio is the full mix (recording + ambience + SFX) as AAC.
6. **Sync Lipsync 3** on the joined video with `segments` = every spoken range, `sync_mode cut_off` and top-level `active_speaker_detection {auto_detect: true}`, so the right face moves in the two-shots.
7. **Check Sync's timing against the joined video** frame by frame. On video 20, Sync dropped one frame at 33.7 s (end of a segment), so everything after it ran 33 ms early. Its own audio was also shifted 15–50 ms and +2.7 dB on the speech. Fix: repeat the frame before the drop (`trim` + `concat`), then lay the exact mix back on.
8. **Getting the final file here:** this container can't download sandbox uploads. Send the mix through cheap Wan 2.7 clips (13 s chunks with 0.5 s overlaps, 1.5 credits/s), download them, take their left channel, splice them back together at the known offsets, and mux that onto the repaired Sync video locally.

## Model test for dialogue skits (after video 20)
Two Benny's shots (Mario's "You're my princess" close-up, and the two-shot of Dani's "Got it, okay" then Mario's "Here comes the waitress") remade straight from the real voice. Side by side: `videos/tests/20_model_test_kling_sync_vs_minimax_h3.mp4`.
- **Grok Video 1.5 (`grok_video_v15`):** with `audio_references` every job failed with "Something went wrong" (5 tries, different prompts and durations). Without audio it works and keeps the face. Not usable for real-voice lip sync for now.
- **MiniMax H3 (`minimax_h3`):** works. It keeps the real voice (envelope correlation 0.98–0.99 with the recording, 0 ms lag), and in the two-shot only the speaker's mouth moves, then both close in the silence. Faces, set and gags held. 2 credits/s, outputs 1440x2560 at 24 fps (scale down to 720x1280, 30 fps), about 10 minutes per batch, and the clip runs ~0.6 s longer than asked (trim from the end; the voice starts at 0).
- **Neither accepts `start_image` together with audio** ("cannot be mixed with reference media"). Pass the keyframe as `image_references` and describe the framing ("matching the reference image exactly"). The framing came out very close to the keyframe anyway.

## Dialogue skits: MiniMax H3 is the default (video 20b)
The creator picked MiniMax H3 over Kling + Sync (one step, real voice, about a third of the price). Video 20b remade Benny's this way for about 150 credits.
1. Same prep as video 20: transcript, master still, keyframes made from it, shot list cut by speaker. **Before generating, send the creator the transcript with MARIO or DANI on top of each line (with time ranges) and wait for their OK.** Pitch alone got the last line of video 23 wrong.
2. **Voice clip per shot:** cut the shot's range from the original recording (voice only, no ambience, so mouths don't babble), fade the last 60 ms, pad with silence to the generation length. The recording is in this container, so cut and PUT the clips from here.
3. **`minimax_h3`**, `aspect_ratio 9:16`, `image_references` = that shot's keyframe (no `start_image`, it can't be mixed with audio), `audio_references` = the clip, `duration` = shot length rounded up, **at least 5 s** (all three 4 s jobs failed with "Something went wrong"; at 5 s they worked). Prompt: "Vertical ... matching the reference image exactly", each line with its time range and speaker, "only the speaker moves their mouth", the gag, "One continuous shot, no cuts, no text, no music." Batch all shots at once; about 10–15 minutes.
4. **Check each shot:** its audio envelope against the recording (expect 0.98+ correlation at 0 ms lag) and a frame strip for faces and gags.
5. **Assemble here:** each shot at 30 fps, 720x1280, trimmed to its frame count from the start (outputs are 24 fps, 1440x2560, and run ~0.2–0.6 s long), concat, then mux the exact mix.
6. **Gag timing:** the model times a silent gag on its own. Check when it actually happens (video 20b: the bubble popped at 6.0 s, after the cut). Speed up the silent stretch a little (up to ~15%) and/or move the SFX to the frame it happens on.

## Continuing a skit (video 21, Benny's scene 2)
- **"30 SECONDS LATER..." card:** a 2 s opener made here with ffmpeg: the master still blurred and darkened, bold white/yellow text with a black outline, a whoosh into the first shot. Everything else shifts 2 s later.
- **Reuse the scene's keyframes** (same master, two-shots, close-ups). Make one new still only for a changed state (here: his face swollen with hives, beer and iced tea on the table) and use it for every shot after the change.
- **Silent gag shot** (the EpiPen jab): MiniMax H3 with no audio reference works. Find when the action really happens in the clip and cut the window around it (here 0.9–3.7 s of a 5 s clip).
- **Cheaper sound carrier:** instead of carrying the whole mix through Wan, build two "sound packs" in the sandbox (every SFX back to back with 0.5 s gaps at known offsets) and one 14 s ambience bed. Three Wan clips (~65 credits) carry them here, then the whole mix (voice + looped ambience + SFX) is built locally, and SFX can be retimed freely after seeing the shots.
- A MiniMax shot's own audio can include added sounds (shot 2 added chest thumps), which lowers its envelope match (0.67) even when the lag is 0. The final mix uses the original recording, so check the lag, not just the correlation.

## Seedance skit in two halves (video 22, county fair)
- The creator asked for Seedance 2.5. The recording was 49 s, so it was cut at a natural pause (23.0 s) into two halves under the ~30 s cap, each one `seedance_2_5` `omni_reference` pass at 720p 9:16 (25 s and 27 s, about 7 credits/s). The second half also got the juggler keyframe as an extra `image_references`.
- Each prompt names shots with time ranges (two-shot, close-up, wide), every line with speaker and exact time, "only the person speaking moves their mouth", one gag per line, and the gag sounds by time in a SOUND section. Seedance made the sounds itself (slap, bonks, pins clattering, cricket, crowd laugh), so no library SFX or Wan carrier were needed. 1.4 s of silence after the first half's last line gave room for the awkward-silence beat.
- Check with a transcript of each output (words came back intact, plus a small ad-lib or two). The two halves were joined here at 30 fps with a 40–60 ms audio fade at the seam. Seedance audio peaked at 1.24, so the joined audio goes through volume 0.8 + a limiter.
- **His body:** he is heavyset and a little sloppy (big round beer belly sticking out under a too-tight, stained black t-shirt that rides up, sagging jeans). The creator stopped a fair still that made him look too fit. Always use the original solo frame `26cb4355-…` as a reference for new locations and describe the belly in the prompt.

## Make-up skit (video 23, MiniMax H3)
- New location from the fair master + original solo frame: one two-shot still on a bench at dusk, then a close-up of each from that still. The belly stays right when the two-shot is the reference.
- **MiniMax can start the voice late.** One 1.5 s line came back with the voice at 2.73 s instead of 0 (correlation 0.02 at 0 ms). Slide the shot's envelope over the reference to find the real start, then trim the shot from there. It matched at 0.97, so no re-render was needed.
- Two shots stretched a line by ~100–250 ms (0.6–0.78 match). Those were re-rendered once with "starts talking immediately" in the prompt.
- **Speaker mix-up:** the last line went to Mario but was Dani's voice. The creator kept the video as is. From now on the labeled transcript is reviewed by the creator before any generation.
- **Sound packs:** a slot can come through silent (the cricket file starts with silence, so its first 4 s carried nothing). Measure every slot's level and onset in the carrier before mixing, and boost quiet ones (the rimshot needed x2.5).

## Home studio skit (video 24, MiniMax H3)
- New location from the original solo frame: a wide, a close-up, a two-shot with Dani in the doorway behind him, and a swollen-face state for after the beer. One more close two-shot (Dani's face large) was made later for her short line.
- **A quiet start throws MiniMax off.** A count-in that began whispered came back with the model inventing its own loud counting (0.2–0.3 match, twice). Fix: give MiniMax a louder, evened-out copy of the clip (ffmpeg `dynaudnorm=f=100:g=9:m=30,volume=3dB,alimiter`). It matched at 0.97 first try. The final mix still uses the original recording.
- **Small speaker in a busy frame:** Dani's 1-second line in the wide two-shot came back almost silent three times (Mario's mug-at-lips pose seems to win). A closer still with her face large (gpt_image from the two-shot) fixed it: 0.99 match on the first try.
- Check sync on a dB (log) envelope too: quiet passages are invisible on a linear one.
- **Sound-effect levels:** measure each effect against the voice at its time after mixing. Cap each effect's peak (0.6) instead of scaling the whole mix down, or a single loud click (string snap) drags the voice down with it.

## Bar gig skit (video 25, MiniMax H3)
- **Payoff after the last line:** the recording ended before the kiss, so a silent MiniMax shot (no audio reference) of the kiss was added as a 2.4 s tail; the mix just runs on with ambience + kiss, crowd "ooooh" and laugh. assemble.py handles a tail with no voice as-is.
- **"Out of credits" with credits left:** a batch of 10 jobs had 5 refused as out of credits while the balance was ~1,600. Resubmitting the refused ones in groups of 1-2 worked. It looks like a cap on jobs running at once; submit about 5 at a time.
- A face-palm two-shot (his face large, the fan's face squished by his hand) kept his lip sync at 0.99 while a second character is in frame.

## Seedance remake of a MiniMax skit (video 25b)
- One `seedance_2_5` `omni_reference` pass, 720p 9:16, 25 s = 175 credits. The recording was padded with silence to 25 s so the silent ending gag has room; the prompt says "no words" for that last stretch.
- References: the wide stage still + the two-shot with the second character. The prompt lists each shot with time ranges and each line with its exact time, says "the fan NEVER speaks", and puts the gag sounds in a SOUND section. Seedance made the bar sounds itself (feedback, footsteps, thud, twangs, laughter).
- Seedance re-voices the recording: words came back intact but drift up to ~0.3 s per line (envelope match 0.5–0.9 per line, not 0.95+ like MiniMax). Check with a transcript, not just the envelope.
- Output is 24 fps with audio peaking at 1.3: convert to 30 fps and run the audio through volume 0.8 + a limiter.
- A request that changes the plan right after a submit can't stop the first job; both are charged. Wait a moment before submitting when the creator is still typing.

## Higgsfield API (key saved on the cloud environment, Dec 2026)
- The creator's Higgsfield API key is saved as a network secret for `platform.higgsfield.ai` (header `Authorization: Key ...`). The proxy adds it, so send `Authorization: Key proxy-injected` and never put the real key in code or files. `GET /models` lists what the API offers.
- The API has Seedance 2.5 (`bytedance/seedance-2.5/reference-to-video`), Wan 2.7, Kling 4.x, and MiniMax H3 only in the **Lite / Highspeed** versions (480P/768P, 4–15 s). It does **not** have full MiniMax H3 (1440p) or GPT Image 2.6.
- So the default skit pipeline (MiniMax H3 + GPT Image 2.6 stills) stays on the Higgsfield connector, which is already allowed without prompts in `.claude/settings.json`. Use the API only where it has the same model.

## Seedance 2.5 via API (default; videos 26 to 44 and again from video 50. Videos 44b to 49 used 2.6)
The creator's order: every video goes through the Higgsfield API with Seedance 2.5 (4 to 30 s, `resolution` 720p, 1080p or 4k). Stay at 720p unless the creator asks for more, so it runs without approval pop-ups.
1. Convert the recording to mp3. Check for Dani with a local pitch track (`pip install praat-parselmouth`; Mario ~80–165 Hz, Dani ~200–380 Hz). Solo: go straight on. Duet: send the MARIO/DANI transcript first, as always.
2. The API only takes public https links for inputs. The repo is public, so commit audio to `inputs/<video>/` and push; use `https://raw.githubusercontent.com/izzopro/Still2move11/claude/cartoon-lipsync-animation-81uwwm/inputs/...`. No connector upload needed. Image results from the API (d3u0tzju9qaucj.cloudfront.net) work as inputs too.
   - Transcript: local faster-whisper large-v3 (`pip install faster-whisper praat-parselmouth`, run with `HF_HUB_DISABLE_XET=1`, pass a decoded numpy array from a 16 kHz wav because the bundled `av` rejects file paths).
   - New-location stills: `bytedance/seedream/v5.0/pro/edit` with `{prompt, image_urls:[barn image], aspect_ratio:"9:16"}` (the duet barn image is at d8j0ntlcm91z4.cloudfront.net/.../hf_20261127_061217_d6955861-...png; say "use ONLY the man on the left").
   - Over 30 s: split at a natural pause into two Seedance parts, each with its own still.
3. Submit with `tools/hfapi.py` (`python3 tools/hfapi.py submit SLUG body.json`, then `python3 tools/hfapi.py wait ID --out DIR`): `POST https://platform.higgsfield.ai/bytedance/seedance-2.5/reference-to-video` with header `Authorization: Key proxy-injected` (the proxy swaps in the real key) and body `{prompt, image_urls:[start image], audio_urls:[recording], resolution:"720p", aspect_ratio:"9:16", duration:<=30, generate_audio:true}`. Poll `GET /requests/<id>/status` until `completed`, then download the result link.
4. Never send test bodies with fake links to see which fields exist: unknown fields are ignored and the job gets queued (it then fails on the fake link). Known fields: prompt, image_urls, video_urls, audio_urls, resolution (480p/720p/1080p/4k), aspect_ratio, duration (max 30), generate_audio, draft.
5. Same prompt style as before: lip-sync rules with the exact silent gaps, "Dani never sings", one gag per phrase with times, SOUND section with the gag effects and no music or text. Then 30 fps, volume 0.8 + limiter, commit, send, log.

## Safety filter and off-screen voices (video 28)
- Seedance flagged a part as nsfw (toilet scene, jeans around the boots, a curse in the line). The retry passed after saying "fully clothed", dropping the flush, and writing the curse as a clean word in the prompt.
- A voice nobody on screen lip-syncs (a phone voice, a narrator) can be swapped back to the creator's real recording afterwards: mute Seedance's version there and lay the original in, phone-EQ'd (highpass 350, lowpass 3400).

## Cutscenes and curses (video 29)
- "Use cutscenes" = write EDITING: hard cuts with a camera angle per time range (wide from the foot of the bed, close-ups on the speaker). Seedance follows it well in one pass, and close-ups help lip sync.
- Curses written in the prompt (even masked, f***/b***h) got the job flagged nsfw. Write clean stand-ins ("freaking", "son of a gun"), then splice the creator's real words back over Seedance's stand-ins (loudness-matched, 10 ms fades). Find both word times with whisper word timestamps.

## No red face; API out of credits (video 30)
- Seedance turned his face red for a whole angry rant even with "natural skin color". What worked: "his face keeps its normal natural skin tone in EVERY shot: he never turns red, pink or flushed, never strains or puffs his cheeks" and making him whiny/pouty instead of angry.
- The API has its own prepaid dollar balance, separate from the higgsfield.ai plan credits, managed under Billing at console.higgsfield.ai. The website's "Credits auto-refill" most likely does not cover it. When it runs low, videos fail with "Your credit balance is too low" even though a cheap Seedream picture may still go through, so a picture is NOT proof that the balance reloaded (video 30 got this wrong). Tell the creator, and ask before using plan credits through the connector.

### Repeated lines and top-up delay (video 31)
- Seedance may say a line twice when a cutaway lands on it. Compare the output transcript with the recording, and cut the repeat where one end falls on a camera cut so the jump is invisible.
- After the creator tops up, the API balance can take a few minutes to register. Retry every 2 minutes, only on the "balance is too low" error, and run only one retry loop at a time so nothing is paid for twice.

## Prompting notes (update after every video)
The creator called video 31 "absolutely hilarious". Use its prompt as the template. What it did:
- **Two stills, two locations:** one image of the main set and one of the cutaway (Dani at home), both passed in `image_urls`, and the prompt says which is which.
- **Fixed order:** characters, editing style, lip-sync rule, timed LINES (who says what, in seconds), timed SHOTS AND GAGS, then SOUND.
- **A straight man:** the anchor stays professional while things get worse. Her reactions carry the joke more than the fart does.
- **One gag that escalates:** fart, frozen smile, fanning with notecards, clothespin, hair going flat. Better than unrelated gags.
- **A silent cutaway character:** Dani only reacts and the prompt says she NEVER speaks, so she can't steal a line.
- **Props that tell a joke in the still:** the "MY HUSBAND IS FAMOUS" mug, the 6:00 clocks. Put readable text in the still, not in the video prompt.
- **Say what must not happen, in every shot:** no red face, no straining, no music, no captions.

Still to improve:
- Cutaways over a spoken line can make Seedance repeat it (video 31, twice). Try placing cutaways in pauses, or say "each line is spoken exactly once".
- Props can show up early (the clothespin appeared about 20 s before its cue). Try saying when a prop is first seen.
- Names can come out wrong ("Izzo" was heard as "Islow"). Try spelling it by sound in the prompt: "IZ-oh".

Learned on video 32 (sequel to 31):
- "Each line is spoken EXACTLY ONCE, never repeated" plus cutaways only between lines worked: no repeated lines.
- For a sequel, edit the old stills to carry the damage forward (flat hair, clothespin, later clock). A third still for the ending only (PLEASE STAND BY) also worked, when the prompt says "at the END ONLY".
- Set up and pay off: Mario describes the mug, then a hard cut to Dani holding it.
- Seedance played the finale fart as a power-down clunk because lights, papers and the fart shared one moment. Give the big sound its own moment, and check it on a spectrogram. `sfx/big_fart_2s.mp3` is a clean one to lay in.
- Say "holding his guitar" in EVERY Mario shot: it vanished in two shots.
- Seedance opened with 4 s before the first word. Say when the first word starts, and trim the dead air.

Learned on video 33 (bed scene, third part):
- The first pass of both halves was blocked as nsfw. What passed: his belly fully covered by the shirt in the still, "fully dressed under the quilt, wholesome family-friendly sitcom", both ages stated as grown adults (Dani's close-ups look young), no flirting in bed, no hitting, no "gasses" headline.
- Tiny one-word lines between pauses ("Are you...", "What?") can get dropped. Check for them and lay the creator's own audio in on a wide shot.
- Callbacks land the ending: the anchor's clothespin, the newspaper headline, the tea. Plant the prop in the still and let the matching line pay it off.
- If the recording ends with its own fart, tell Seedance which seconds are the fart and that nobody's mouth moves. It kept it in place.

Learned on video 34 (pulled over, three parts, lots of cutaways):
- Creative cuts that worked: rear-view mirror close-up, boots walking up, view from inside the cab, a prop shot (cardboard plate), a flashback using an old still, an END ONLY still. Give each part its own 2-3 stills.
- Deputy Darla's stills are saved in `refs/`. Reuse her look: wild red hair, crooked hat, aviators, powdered sugar, mustard stains, mustard bottle in the belt holster.
- Many short shots make Seedance drop or mumble lines. Three were missing here. Fix without paying again: lay the creator's own line over a shot where the speaker is off screen or far away, and cut out mumbling.
- Bleeps: write clean stand-ins in the prompt, then replace each one with a 1 kHz tone in the edit, muted underneath, about 50 ms wider than the word. Transcribe again to check nothing leaks.
- Check cups and wrappers for real brand logos and blur them.

**Videos 36 and 37 (supermarket showdown, gym butt towel; new scripts in the creator's cloned voice):**
- The creator rejected the outer space idea ("I don't like that"). For a brand new idea, pitch two or three short ones and let them pick before generating anything; a job cannot be cancelled once it is in progress.
- New lines: `tools/clone_say.py` clones the creator's voice locally for free. Check every line with whisper; reword a line that slurs ("That ain't a ham" became "that is not a ham"). A one-word shout is weak alone: say "And then I said, boo!" and cut the last word.
- Raw curses in the uploaded audio seem to trip the safety filter: the "hot dog looking" line was blocked three times, then passed with the curses silenced in the audio, a tame stand-in in the prompt, and the scene split in two. Bleep afterwards.
- Lifting, straining or "out of breath" turns Mario's face red even when the prompt says never red. Ask for "relaxed, smug smile" and "sleepy" instead, and "same pale natural skin tone as in the reference image".
- Say who wears a prop and who does not ("the star badge is ONLY on Gary's shirt; Mario's shirt has NO badge"), or it jumps to the wrong person.
- Eight lines in 30 s drops the last one. Four lines in 18 s was perfect.
- Small lettering comes out wrong (HAM became MAM). In a still shot, cover it with a small overlay picture.
- Best gags: a long silent stare before "Boo!", the toilet paper avalanche, the granny lifting the barbell behind him, the phone camera view.

**Video 38 (Shut your mouth: punk rock makeover, dream concert, garage at 1 a.m.):**
- Dream versus reality works best when every dream prop has a sad twin in the garage still: mohawk = feather duster, vest = trash bag, microphone = plunger on a rake, crowd = garden gnomes. Loud music in the dream, total silence in the garage.
- Black and white works when the stills themselves are black and white and the prompt says which shot gets color first (only the mohawk).
- A pretend guitar turns into a real one unless the still shows the exact object being strummed. A push broom held like a guitar, plus "there is NO real guitar", fixed it.
- Mouth noises (dun dun dun) get smoothed out by Seedance. Lay the creator's own recording back over that shot.
- Fades to black can leave over a second of nothing: trim it. Invented lettering on clothes comes out misspelled: ask for a plain back, or blur it.
- Dani can be the heart of the video without a word: slow head shake, sigh, then she stands beside him. The creator asked for this.

**Video 39 (Every Day, part 2 of the punk rock dream):**
- Give every line of the daydream a reality twin after the cut: stage sweat = leaking pipe, fans wanting a piece of him = raccoon pulling his pajamas, Dani on tambourine = Dani with a pot lid.
- Seedance blocked Dani's ending twice as nsfw because the cartoon Dani looked too young. A new still with "mature woman in her late forties, smile lines, adult height" passed at once. Use `refs/garage_dani_pot_lid.jpg` for her from now on.
- Sung lines over loud music get re-sung by Seedance (longer, in tune). That suits a dream shot. For the exact recording, lay it over a garage shot.
- If someone enters, say from which side and "her face toward the camera", or she walks in backwards.
- Concert shots come out quieter than quiet scenes: raise them about 1.7 times in the edit so the cut back to silence hits.

**Video 40 (Band promo at the grocery store):**
- When the joke is Mario getting someone wrong, make the truth obvious to the viewer. Roz's first still looked like a man, so it was redone with a rounder woman's face, lashes and big hoop earrings. The joke then lands on Mario, not on her. Reuse `refs/grocery_mario_roz.jpg`.
- A punch passes the filter as a point of view shot: fist fills the picture, white comic flash, "no contact is shown", then he flies into something soft and silly and is "unhurt".
- All four scenes passed on the first try with one still for the start of the scene and one for its last shot.
- Seedance dropped the "Ohhh" after the punch. Lay the original groan over the flying shot.
- Blurry signs in the background of close-ups come out misspelled. Blur them more in the edit, or ask for no sign in that still.
- For a curse, silence it in the uploaded audio, write "freaking" in the prompt so the mouth moves, then put the bleep over it.

**Video 41 (Burnt Christmas cookies):**
- For a "they're having fun" ending, stay outside: the house bounces, lights flash, plastic Santa covers his eyes, everything blows at once. It passed the filter and is funnier than showing anything. Give that shot no audio reference and say "no voices".
- Farts mixed into the uploaded audio in the pauses, with their times in the prompt, came through for five of six gags. Short ones on stair steps came out quiet, so lay them over again in the edit.
- "Flour cloud, filmed from behind, face completely white" was blocked as nsfw. "A bag of flour tips over onto her hat and glasses", filmed wide, passed.
- Seedance dropped a one-word line ("Sure.") that came just before a gag, and re-sang shouted lines ("Let's go!"). Lay the originals back in.
- Mario plus Dani in their hats: `refs/mario_hat.jpg` and `refs/dani_minivan.jpg` together make a good two-shot.
- New lines for Dani: the stock voice in `tools/clone_say.py` is a man. Use Kokoro (`pip install kokoro-onnx`, voice `af_aoede`, speed 0.88), which is close to her pitch.

**Video 42 (Took Too Many, hospital; same recording as video 41, new story):**
- The creator likes reusing one recording for a whole new story. Go line by line and find a second meaning for each one ("put them down", "too hard", "says 400"). Pitch three, let them pick, and don't add new lines.
- Adult jokes pass the filter when objects tell them: a bed that rises by itself, a hat that springs up, a monitor that blows up, a "TAKE ONE" label.
- Blocked: "Dani pulls Mario inside the closet, both fully dressed" plus an arm at the door. Passed: the bed rolls through the door and the door slams by itself.
- End on bystanders. An old couple listening outside the door with one last tablet is a stronger ending than showing Mario and Dani.
- Dani in love: "heart eyes, dreamy smile, so proud of him" in the character line gave it in every shot.
- Seedance re-sings shouted lines in a chase every time ("Let's go!"). Plan to lay the original over that shot.
- An "empty" bottle in close-up still had tablets in it. Zoom in on the label in the edit.

**Video 43 (Thanks Baby, studio to kitchen):**
- **The creator's tone note:** "way more edgier, way more hard comedy, don't be corny." They turned down new setups with extra plots and said "keep it at the original idea I gave you." When they give a setup, film that setup and put the comedy in the acting.
- Deadpan recipe: "shot like a serious drama, nobody mugs, nobody knows they are funny, long uncomfortable stares", dim real lighting, a grimy room, one gross physical detail per line (guitar pick from the belly button, petting the raw chicken).
- Seedance can grow a "wet kiss print" into a lump. Make a still with a "flat, thin, see-through smear, nothing sticking out" and film that shot by itself.
- His sung first line came back higher than the recording. Lay the original over it, matched to the loudest syllable. His close-up song in the kitchen kept his real pitch.
- A quick "Hey, hold on" between two gags was dropped. Give each short line its own shot.
- End on a silent stare into the camera, one blink, then one loud sound.

**Video 44 (You're Out, the barbecue song on the original stools):**
- The creator's "original photo" of both of them is `videos/11_duet_start_image.png` (two wooden stools, rope, horseshoe). Used alone as the only reference it kept both faces and clothes right in all four scenes, and all passed the first time.
- Running gags beat single gags: Dani takes a breath to sing, he keeps stopping the song, her cheeks grow until she lets it out.
- Locked wide shot plus slow movement works very well: he pushes her stool out on the right, she slides back in from the left. Say "camera locked" and name the edge of the picture.
- Seedance re-sang both of Dani's sung lines higher and shorter. When a sung line is at the start of a scene, lay the original over it; keep her mouth partly hidden (beside his ear) so the timing is forgiving.
- It can also double a word ("break, break"). Compare the transcript with the recording word by word.

**Video 44b (You're Out again, first video on Seedance 2.6):**
- Same prompts, picture and audio as 44, all four scenes passed the first time. 2.6 keeps the real voice and singing pitch much better than 2.5: Dani's two sung lines and the high pleading lines needed no replacing.
- It still doubles small words ("two, two", "ain't ain't") and bent one sung word ("funny" came out "phony"). Compare word by word and lay the original over only those words.
- It can start late (1.3 s of silence before the first word): trim it.
- 2.6 kept the guitar in his hands and used calmer acting: the belly wiggle and the armpit sniff came out small. Describe a physical gag more strongly if it matters.
- On a contact sheet, a sliver at the edge of a tile can belong to the neighboring tile. Look at the single frame before calling it a glitch.

**Video 45 (Magic Mario, first magic gig at a high school, Seedance 2.6):**
- Two stills carried the whole video, stage and audience, and all four scenes passed the first time. Reuse `refs/magic_mario_stage.jpg` (longer depressed beard, red satin cape, table with sign) and `refs/school_teen_principal.jpg` for a part 2.
- The creator pointed at a pause in the recording and asked for a gag there. Adding 4 s of silence to the uploaded audio gave the trip, the bend and the fart room, and his real "Okay" became the punchline.
- Fart recipe: put the fart in the uploaded audio, have the cape fly straight out, freeze, then cut to the front row with blown-back hair and the principal raising his clipboard. Lay the clean fart over it again in the edit.
- A silent straight man (the principal) gets a laugh in every audience shot. Plant his fire extinguisher early and pay it off at the end.
- For the teen nobody can place, the joke is on Mario's "Young man" and the principal's shrug, never on the teen.
- Cutaway sheet tip: a 24 s scene needs more than 20 tiles, or the ending is missing from the check.

**Video 45b (Magic Mario, lip sync fixed). The creator said of 45: "that was really funny, but his lip sync was way off."**
- What went wrong: the mustache hung over the lips, "nervous smile" gave a frozen grin, gags and wide shots ran over the lines, and nobody had measured the mouth.
- **Bearded or masked character:** make a close-up still with a short mustache and both lips clearly visible (`refs/magic_mario_closeup.jpg`), pass it as image 1, and write "NEUTRAL mouth, no frozen grin".
- **Put lip sync first in the prompt**, before the style: mouth opens exactly with each word, lips shut on M, B, P, round on O, W, closed in every pause, front view whenever someone speaks, never covered by a hand or prop.
- Gags go in the pauses or down at the hands. Never eat, turn away or cover the face during a line.
- **Seedance moves the mouth 1 to 3 frames before the voice** (both 2.5 and 2.6). In the edit, start each scene's audio 0.02 to 0.05 s earlier, measured per scene.
- Same prompt on both models: 2.6 matched better. 2.5 held an open grin before he spoke.
- **New required step:** run `tools/lipcheck.py` on at least one close-up per scene, look at the strip, and only then send.
- 2.6 still changes the pacing of lines and dropped a "Hold on". Lay it back in while cards cover his face.

**Video 46 (After the magic show: Mario and Dani on the couch, sequel to 45). 53 s.**
- Setup: still covered in foam from the gig, sad cape, smoking beard tip; Dani deadpan with popcorn. Gags: his sigh puffs foam into her popcorn, a muscle-hero daydream while he lies about the heckler, Dani pinches out his smoking beard, a silent cut to the REAL foam ending of 45 right after "they loved it!", she throws the popcorn and runs, foam bursts out from under the bedroom door.
- **Blocked twice (nsfw): the "kick your little..." line.** It failed even with a milder prompt that left the word out, so the recording itself may be part of it. What worked: film the threat as a silent hero montage with image-to-video (no audio; boot stomp, eyes, pointing finger, mouth closed) and lay the original voice on top as narration. No lips to match either.
- **Skipped line:** 2.6 dropped "I didn't say any of that. You're right." from a 10 s scene. Refilmed those sentences alone as a 4 s clip and cut it in.
- Lip offsets differ per clip, even in one video: 0 ms for the first couch scene, 65 ms for the refilmed ones. Measure each clip, then check again in the finished file; one blanket shift made the first scene late.
- Bleeps: look at the sound level after the bleep. The end of the word (a hissing "s") leaked for 0.2 s although the word was covered. Run the bleep to the start of the next word.
- Image-to-video clips can come back 720x1276. Put scale=720:1280,setsar=1 on every clip before joining.
- Never pipe the build script into head: it stops the build and leaves the old file in place. Delete final.mp4 before each build.

**Video 47 (Good Singing: solo, home studio, horse at the window). 1:01.**
- The recording had no setup, only failed takes, cough syrup and then good singing. The story came from the sounds in it: cracks, a squeak and real gulps.
- Silent straight man again: a bored horse at the window that never makes a sound reacts to every take. The syrup bottle has a horse on the label, so the last note comes out as a whinny and the horse shuts the window on him.
- Stills: `refs/studio_horse_window.jpg` (wide, main image), `refs/studio_horse_closeup.jpg` (face and lips only, it came out in daylight, so the prompt says "It is NIGHT"), `refs/golden_concert_mario.jpg` (daydream). All six scenes passed the first time.
- Prompt lines that kept the bad singing bad: "do not re-sing it, do not improve it, every voice crack". Pitch matched the recording in all four scenes.
- Lip offsets again differed per scene: 45, 35, 0 and 35 ms earlier.
- Fireworks and crowd covered the big high note. Laying the original note on top while the mouth is wide open fixed it.
- Silent gag scenes from image-to-video come back quiet. Boost them (gulps, whinny) before mixing.
- Big mustache: `lipcheck.py` now takes two extra numbers, X,Y,W,H,DY,MH, to look lower than the nose box. Without them the strip only showed mustache.
- When the last gag happens on the last frame, hold that frame for one second.

**Video 48 (Clothes on the Floor Again: he serenades Dani on the day-one set). 0:27.**
- "His original studio from day one" = the plank wall with rope and horseshoe, two stools: `videos/11_duet_start_image.png`. New stills from it: `refs/day_one_laundry_mario_dani.jpg`, `day_one_mario_closeup.jpg`, `day_one_dani_smitten.jpg`, `day_one_dani_hugs_boxers.jpg`.
- Dani as a shy superfan who never speaks: she catches his polka-dot boxers like a concert towel, her glasses fog up, she hides behind her hair, nods too fast and faints into the laundry with her boots in the air. Each gag got its own time slot and all of them worked.
- **A 13 s song scene got re-sung** (long low "again" came out as one high note, wrong pacing). The same song in pieces of 4 to 7 s kept his melody. Keep singing scenes at 7 s or less.
- **Check the lips against the ORIGINAL recording too, not only the generated voice.** Twice the mouth followed the real recording better than Seedance's own voice (long note +0.26 s, "You like that one?" at 0 s). Then lay the real voice over the shot and mute the generated one completely, or it echoes.
- It stuttered "what do you, what do you think". A 4 s refilm of that one line with "ONCE only, no stutter" fixed it.
- "LOW natural man's voice, exactly the pitch of the audio, NOT high" stopped it from jumping an octave.
- A prop that is picked up can also stay on the floor. With a still camera, lay a clean patch of floor from another take over it with a soft edge.

**Video 49 (Clothes on the Floor Again, simple version). 0:18.**
- The creator said video 48 "did a lot of extra stuff" and its lips were "way off sync". **Keep it simple: few props.** Small silly acting only (shoulder dance, finger guns, a kiss).
- **REJECTED by the creator ("lip sync was off again, in multiple different clips"). Do not use this method again. What was tried (`tools/realvoice_lipsync/`):** Seedance never keeps the exact timing of the recording, so do not lay the voice on top and hope:
  1. Film pieces of 3 to 7 s from the same front-view still (`refs/day_one_couple_front.jpg`), locked camera, whole mouth visible.
  2. `align.py TAKE SECONDS` matches the take's own voice to the real recording and draws both, with lines between them. Correct wrong matches by hand from the picture.
  3. `build_video49.py` shifts and stretches the PICTURE so each word lands on the real voice. The sound is one uncut piece of the recording.
  4. `lipstrip.py` on the FINISHED file: look at every word. Round on O and W, shut on M, B, P, shut in pauses, open when the voice starts.
- **The match number alone is not proof** (it is low on a round O and high on a wrong shape). Video 48 was passed on numbers of about 0.4. Judge the strip word by word.
- Look at a spectrogram before cutting the recording into pieces. The "-by" of "baby" ran 0.2 s into the next piece and shifted "Okay".
- A long note in a piece with several words was sung wrong again; alone in a 4 s piece it was usable.
- Cuts between takes from the same still: change the crop (full, close, medium) so the jump looks like a camera cut.

**Video 50 (Clothes on the Floor Again, sloppy solo, back on Seedance 2.5). 0:19.**
- The creator: "go back to Seedance 2.5 from now on." Every video they praised (31 "absolutely hilarious", 34 "that's great") was 2.5 in long straight takes; every lip-sync complaint (45, 48, 49) was 2.6.
- The creator said of this one: "That's better." Use this method for the next videos.
- **What worked:** ONE straight 19 s take with the whole recording, three takes of the same prompt (`tools/example_prompt_video50.py`), keep the best one whole. Picture and sound stay together as Seedance made them; only 0.04 s of sound shift. No cutting, no stretching, no laying the old voice over it.
- Picking the take: right words in order, pitch closest to the recording (take B was within a few Hz almost everywhere, take A sang high), then the lip strip word by word.
- **ClearVoice** (`tools/clearvoice_clean.py`) on the recording before filming, and again on the take's voice up to the last word. After that use the untreated sound, because ClearVoice deletes effects such as the chip crunch.
- **Distortion in 49 was our own loudness step** (tanh drive), not the recording. Use a 2:1 compressor, plain gain and a light limiter. About -17 dB mean is loud enough for a solo voice.
- Framing for lips: solo, front view, knees up, face large, short mustache (`refs/day_one_mario_sloppy_solo.jpg`). The bare belly passed the filter.
- One gag, after the last word: he eats the chip stuck to his shirt and winks.

- **Video 51 (card packs skit, Seedance 2.5 API, 8 short passes, 1:09):** one pass per scene, each 7 to 15 s with at most 6 lines, big front-view close-ups, hard cuts only between lines, 2 takes each. Every scene kept its own native picture and sound. Voices came back at almost the same pitch as the recording.
  - Say the mouth must be CLEARLY OPEN AND MOVING on shouted lines. Without it Mario and Dani "talked" with closed lips in the first pack-opening take. A pass with many fast lines plus gags also got one nsfw refusal; splitting it into two short passes fixed both.
  - Shouts and one-word lines can come back doubled or missing ("Yes!" twice, "Oh, let's go" as one long "Ohhh"). Always read the transcript of the finished file. A doubled word can be cut out where the face looks the same before and after (a smile, a light flash).
  - "Whispers" in the action text beats the audio: do not write it unless the recording is whispered.
  - Shots can be mixed between takes of the same scene at the hard cuts (Dani from take B, Mario from take A).
  - `tools/mouth_frames.py OUT.png CLIP start:end:x,y,w,h` draws every mouth frame over the voice level. Check P, B and M (lips shut) and wide vowels. Run it on short clips, because a full 70 s video runs out of memory.
  - A card or sign with one short word ("TRAPEZOID") comes out clean from Seedream when it is spelled out as the only text. Callback props on the table (raw chicken dinner guest, burnt star cookie, corn dog sticks, horse medicine) held through every shot.

- **Video 52 (Daddy and Christian, Seedance 2.5 API, 3 passes, 0:42):** first video with Christian, the creator's six year old son: cute cartoon boy, messy blonde hair, big blue eyes, gap in the front teeth, tiny brown cowboy hat, red flannel shirt, jeans, little boots. Reference: `refs/christmas_studio_mario_christian.jpg`. Always fully dressed, wholesome family comedy.
  - Three takes per scene in parallel, all nine usable. One straight take for the song, then close-ups with hard cuts. The boy's voice came back as a child's voice at close to the right pitch.
  - Entrance works in the lead silence: give the audio 1.8 s of quiet and let him walk in, then cut to his close-up for the first line.
  - A long shouted note needs its own close-up. "Hair blown back by his own voice" and "Dad's hat knocked crooked" both landed.
  - Clothes can change shade between passes (black shirt turned navy). Pick by lips, then fix the color on the dark cloth only (`tools/example_video52/build.py`).
  - Gag sounds from Seedance are quiet next to the voices: raise footsteps, belly drum and cookie crunch 6 to 8 dB.

- **Video 53 (Every Day, solo in the original studio, Seedance 2.5 API, 2 passes, 0:34):** "original setting" means the plank wall studio with the rope and horseshoe (`refs/day_one_mario_sloppy_solo.jpg`). Second half filmed from a tighter crop of the same picture (`refs/day_one_mario_sloppy_medium.jpg`), so the mouth is bigger for the fast words.
  - Very fast repeated words work when the prompt lists them with a time range. The lips kept up, but the exact number of repeats can differ by one or two from the recording.
  - Jokes that act out the line work best: he sniffs his own armpit on "Ooh, that stinks", thinks hard and scratches his belly in the long pause.
  - The model's string snap was too quiet, so a BOING and a hat plop were made in code (`tools/example_video53/build.py`).
  - Spell a real singer's name by sound in the prompt and never show the person.
  - Run the word check alone, one or two clips at a time. Next to other jobs it runs out of time.

- **Video 54 (Fat and Bloated 2, Dad and Christian, New Year's, Seedance 2.5 API, 5 passes, 1:07):** original plank wall studio. New stills: `refs/studio_mario_christian_cotton.jpg`, `refs/studio_mario_reindeer.jpg`, `refs/studio_mario_reindeer_christian.jpg`.
  - One pass per beat, hard cuts only between lines, one face per close-up. The right person moved their lips on every line.
  - A costume change between scenes (Dad comes back as a reindeer) is a cheap, strong gag: edit the still first, then film.
  - Screams work: "one giant breath, cheeks puffing", then mouth wide open and hair flying back. Keep the red clown nose small and off the mustache so the lips show.
  - Count sung repeats. Take 4c added an extra "bell"; take 4a was right. Compare the sung line with the recording, not only with the script.
  - Reject takes where "dignity dying" or anger turns Dad's face red (3c did).
  - Small sounds (cork pop, nose plop, party toot) came out too quiet, so they were made in code (`tools/example_video54/build.py`).
  - Three takes of five scenes used up the API balance (two spare takes failed). Shoot two takes first when the balance is unknown.

- **Video 55 (Boogies and Jell-O, Dad and the older son, Seedance 2.5 API, 3 passes, 0:35):** original plank wall studio. The older son is an original cartoon kid in `refs/studio_mario_older_son_jello.jpg` (short brown hair, blue eyes, big ears, gap teeth, small brown hat, blue t-shirt, jeans). Made from a written description only. Never upload or commit family photos: this repo is public.
  - Walk-ins work: start the wide shot with the crate empty, then give the second he enters. Dad kept singing in sync.
  - A running prop (the bowl) that grows into the last gag is stronger than separate gags: walk in eating, full mouth, balloon cheeks, silent answer, spit.
  - "PFFFT, one giant wobbly blob, SPLAT, on Dad's face and hat" came out great in both takes.
  - Two takes per scene were enough. Scenes can switch takes at a hard cut (3b up to the cut, then 3a).
  - A grunt right before a word can swallow its first letter ("uh, Spit" became "pit"). Fixed with an S from the same take (`ess` in `tools/example_video55/build.py`). Next time cut the grunt out of the audio first.
  - The word checker invents a "Thank you" in silence at the end of recordings. Check the loudness before listing it as a line.

After each video, add what the creator liked or disliked, in their words, and what in the prompt caused it.
