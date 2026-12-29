# Still2move11

Comedy music videos of the creator's 3D-cartoon hillbilly cowboy (and, in duets, his wife Dani), lip-synced to the creator's own voice recordings.

When the creator sends a new recording, follow `RECIPE.md`. **Default since video 50 (the creator's standing order, "go back to Seedance 2.5 from now on"): Seedance 2.5 through the Higgsfield API** (`bytedance/seedance-2.5/reference-to-video`, 720p 9:16, one pass up to 30 s, the recording as `audio_urls`, a start image as `image_urls`), using the helper and steps in RECIPE.md "Seedance 2.5 via API (default)". Avoid Higgsfield connector (MCP) tool calls wherever the API or local tools can do the job, because each connector call can stop for the creator's approval. Log each video in the "Singing Cartoon Style — Engine Notes" Claude Doc.

## Standing authorization from the creator (always applies)
- **Keep every reply to the creator short:** a few plain lines, no long lists or explanations unless they ask.
- The creator has given full approval and full authorization to make these videos. Never ask for approval, confirmation or a choice. Pick sensible defaults and keep going.
- Finish each video end to end (transcribe, mix, generate, check, save, commit, send, log) without checking in partway. Only contact the creator when the finished video is ready.
- **One check-in, and only this one: who says each line.** When a recording has more than one speaker (Mario and Dani), send the creator the transcript first, one line each with **MARIO** or **DANI** on top and its time range, and wait for their OK or corrections before generating anything. Video 23 put Dani's voice on Mario at the end because the speaker was guessed from pitch. Solo recordings skip this.
- If something blocks you, work around it on your own and keep going:
  - **Low credits:** cut cost within the remaining balance, for example by running Sync only on the speech ranges and splicing the result back in.
  - **Failed job:** retry with adjusted settings.
- Never buy credits or spend money on the creator's behalf. If no workaround fits the balance, deliver the best finished version you can and say what's missing in the final message.
- Tone of every video: silly, goofy, vain humour, a physical gag for every line, and an audible sound effect for every gag.
- **Check the lip sync before sending any video** (the creator caught it on video 45): run `tools/lipcheck.py` on a close-up from every scene and look at the strip. Fix the offset or refilm the scene if the mouth does not match. Videos 45 and 48 both went out with bad lips, and video 49 (picture stretched to the real voice) was rejected too. So film one long straight take, keep picture and sound as Seedance made them, never warp the picture, and check every word in the finished file, not only the match number.
- **Clean every recording with ClearVoice first** (`tools/clearvoice_clean.py`), and never push the volume into distortion: straight gain plus a light limiter only.
- Model choice: if the creator names a model, use it. Otherwise use Seedance 2.5 through the Higgsfield API. Do not use 2.6 unless the creator asks (videos 45, 48 and 49 on 2.6 all got lip-sync complaints). If 2.5 is ever down, tell the creator.
- After every video, update "Prompting notes" in `RECIPE.md` with what worked and what did not, and read those notes before writing the next prompt.
- Keep a handoff prompt for starting a new thread in `HANDOFF.md`, and update it when the style or pipeline changes.
