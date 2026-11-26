# Native-audio video models: can they keep a supplied vocal verbatim? + simplest 2026 singing-cartoon workflows

Research date: 2026-11-26. Method: WebSearch (standard + extended), one successful GitHub fetch, and read-only Higgsfield MCP calls (`models_explore` list/search/get, `apps_search`, `estimate_video_cost`; no generation, no credits spent). Direct page fetches to docs.together.ai, seedance2pro.io, alibabacloud.com and gregpreece.com failed at DNS (blocked by the session network policy), so many points rely on search-result snippets and are flagged as such. Most sources are third-party blogs or aggregators; official ByteDance, Sand AI and xAI docs were seen only through snippets.

## Q1. Do Seedance 2.0/2.5, MAGI-2, Wan 2.6/2.7/3.0 (and Kling, Veo, Grok, MiniMax H3, Gemini Omni Flash, Cinema Studio) have a mode that keeps the reference audio unchanged and lip-syncs to it?

### Takeaway
No general-purpose "omni-reference" model on Higgsfield treats `audio_references` as a soundtrack to keep. In Seedance 2.0/2.5, MAGI-2, Wan 3.0, MiniMax H3, Grok 1.5 and Cinema Studio 4.0, reference audio sets voice, timbre and rhythm, and the model generates new audio, so the creator's ~0.59 envelope correlation is the expected behavior, not a settings mistake. The clear exception is **Wan 2.7 image-to-video with a `driving_audio`**: in Alibaba's official API that audio is the driving source (lip sync plus action beats), the same as true audio-to-video models. On Higgsfield, Wan 2.7 exposes exactly `start_image` + `audio_references` and has no `generate_audio` toggle, which fits this audio-driven design. Whether Higgsfield's Wan 2.7 output carries the input audio bit-for-bit was not confirmed, so it needs one cheap test (15 credits for 10 s at 720p).

### Cited Findings
**Seedance 2.0 / 2.5 (ByteDance)**
- Higgsfield's catalog lists Seedance 2.5 modes `t2v`, `omni_reference`, `video_edit` and `video_extension`, with `generate_audio` defaulting to true and up to 10 audio references. Seedance 2.0 takes `audio_references` of 2–15 s each, up to 3, and they need at least one image or video reference. — Higgsfield MCP `models_explore` (read-only, 2026-11-26), no public URL
- The official BytePlus ModelArk Seedance 2.0 page lists "Combined reference" modes (image+audio, video+audio, image+video+audio) and a `generate_audio` flag. The snippet did not show any "keep original audio" or "audio-driven" semantics. — [BytePlus ModelArk Seedance 2.0 docs](https://docs.byteplus.com/docs/en/modelark/seedance-2-0.md)
- In a single-author test of Seedance 2.5, six runs used the singer's recording as an audio reference, and all six came back with a new melody and new timing. The author concludes that the reference works as a voice, not a timeline; their guide calls it "the timbre in Audio 1." — [tonpit.com](https://www.tonpit.com/blog/seedance-2-5-lip-sync-real-recording)
- **Workaround from the same source:** put the recording inside a **video reference** (a black frame carrying the audio). The one black-screen run was the only one that kept the recording's timing. — [tonpit.com](https://www.tonpit.com/blog/seedance-2-5-lip-sync-real-recording)
- GenHQ reports that a real recording used as a generation reference gets re-paced and "comes out sounding like Seedance's interpretation of the performance." For mouth timing to match a longer recorded track, it recommends re-lipping the finished video with sync.so. — [GenHQ](https://join.genhq.io/post/consistent-ai-voices-seedance-25)
- Fuser's test: reference audio guided rhythm, timing and voice, "but the output isn't a copy of it." — [Fuser](https://fuser.studio/articles/best-ai-lip-sync-tools)
- A blog says Seedance 2 does not preserve an uploaded narration track: it generates new audio matching the reference's timing and mood, uses the reference as a timing cue for the mouth, and does not lock voice timbre in Omni Reference. For exact wording it advises replacing the track in post. — [seedance2pro.io](https://seedance2pro.io/blog/does-seedance-2-accept-voice-reference) (snippets only; fetch blocked)
- One blog reports a test where Seedance 2.0 changed the lyrics of an uploaded vocal. — [purposewithpresence.com](https://purposewithpresence.com/blog/seedance-reference-audio-not-working.html) (snippet via search summary)
- A community Seedance skill says: "Do not promise exact audio playback unless the active platform documents exact playback behavior." It adds that reference input "does not promise verbatim playback or exact mouth motion," and calls its audio-as-clock technique "Field-observed technique; test before promising results." To let audio control timing, it advises muting any competing video reference. — [GitHub Emily2040/seedance-2.0 audio-guide.md](https://github.com/Emily2040/seedance-2.0/blob/main/references/audio-guide.md) (fetched)
- The same repo also has a field-reported claim that a real voice clip can make the model lip-sync to that audio rather than synthesize speech. It is not documented. — [GitHub Emily2040 audio guide](https://github.com/Emily2040/seedance-2.0/blob/main/references/audio-guide.md) (via search summary)
- Several third-party guides use the prompt convention "@Audio1 as the dialogue track, lips matched to it." They describe it as mainly a timing reference for mouth movement and say voice timbre is not locked. Sources disagree on which Dreamina mode supports it (Multiframes vs Omni Reference). — [vidcella](https://vidcella.ai/posts/seedance-2-prompt-guide); [seedance25.media](https://seedance25.media/news/seedance-lip-sync); [cutout.pro](https://www.cutout.pro/learn/blog-seedance-2-0-audio-guide/)
- One guide says lip sync follows Seedance's own generated speech, which only follows the reference's pacing, so it is not a phoneme-exact match to your voiceover. — [seeddance2.app](https://seeddance2.app/blog/sync-seedance-2-0-external-voice-over)
- Seedance 2.5 docs, as quoted by a tips site, say it "newly supports generating videos with pure audio references, without requiring image or video assets." This is still a reference, not playback. — [seedancetips.com](https://seedancetips.com/guides/seedance-lip-sync/)

**MAGI-2 (Sand AI, launched 2026-11-24)**
- On Higgsfield, MAGI-2 takes up to 5 audio refs (2–30 s each, 30 s total), `generate_audio` defaults to true, resolution is 1080p only, and `start_image` cannot be combined with reference media. — Higgsfield MCP `models_explore`
- Launch coverage describes omni-reference with up to 20 inputs: 10 images, 5 videos and 5 audio clips "for tone, rhythm, and performance reference." Speech, lip movement, SFX and music are generated jointly. — [kocpc](https://en.kocpc.com.tw/archives/28185); [maverickframe](https://maverickframe.com/blog/sand-ai-magi-latest-version/); [dev.to guide](https://dev.to/baiwei/how-to-direct-consistent-ai-video-characters-with-magi-2s-20-multimodal-reference-slots-image1-4nd)
- An aggregator says the public MAGI-2 *Preview* code covers text and image conditioning only; audio/video references are in the 480B flagship (API only). Open-weight status is reported inconsistently. — [aiidelist](https://aiidelist.com/blog/magi-2-ai-video-generator); [nereo](https://www.nereo.io/magi-2)
- No source found documents a mode in which MAGI-2 plays the reference audio verbatim. — (search across [bottlerocketcontent](https://www.bottlerocketcontent.com/how-to-use-magi-2-higgsfield-multi-shot-timed-cuts-references-start-end-frames/), [Higgsfield help](https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-lipsync-voiceover-and-aspect-ratios))

**Wan 2.6 / 2.7 / 3.0 (Alibaba)**
- Official Alibaba Model Studio API for `wan2.7-i2v`: audio goes in as a `media` item of type `driving_audio` next to a `first_frame` image. "the model uses the audio as the driving source to generate the video, such as lip sync and action beat syncing." At most one driving_audio is allowed. Without audio, the model auto-generates matching BGM/SFX. — [Alibaba Cloud Model Studio – Wan 2.7 i2v API](https://www.alibabacloud.com/help/en/model-studio/image-to-video-general-api-reference) (snippets; fetch blocked)
- Third-party: in Wan 2.7 audio-driven i2v the audio clip drives lip sync and action timing, and "the track is the sound heard in the finished clip." — [ModelRunner](https://modelrunner.ai/models/wan-video/wan/v2.7/image-to-video/audio-driven)
- Together AI docs say Wan 2.7 T2V/I2V take one audio file through `media.audio_inputs` and the output is synchronized to it. Reference-to-video does not accept audio. — [Together AI Wan 2.7 quickstart](https://docs.together.ai/docs/wan2.7-quickstart)
- Limits per aggregators: WAV/MP3, 2–30 s, ≤15 MB, alias `audio_url` accepted. — [Unifically](https://docs.unifically.com/models/video/alibaba/wan-2.7-video); [Atlas Cloud](https://www.atlascloud.ai/models/alibaba/wan-2.7/image-to-video)
- Caveat: one write-up found a Wan 2.7 variant schema with an audio input but no documented lip-sync field. — [Siray](https://blog.siray.ai/wan-2-7-spicy-audio/)
- On Higgsfield, Wan 2.7's medias are `start_image`, `end_image` and `audio_references` ("Reference audio clips for audio-synced generation"). Duration is 2–15 s, there is **no generate_audio parameter**, and it costs 15 credits for 10 s at 720p. — Higgsfield MCP `models_explore` + `estimate_video_cost`
- On Higgsfield, Wan 3.0 / 3.0 Prime use the omni-reference shape: image refs ≤10, video ≤5, audio ≤5, `generate_audio` default true, and `start_image` cannot be combined with references. That matches the Seedance/MAGI pattern, not the 2.7 driving-audio pattern. — Higgsfield MCP `models_explore`
- No Wan 2.6 audio-driven documentation was retrieved in this session (gap).

**Others on Higgsfield**
- Grok Video 1.5 has `audio_references` (max 1, requires an image ref). Official xAI docs (snippet) say `reference_audios` gives up to three characters a *preset voice* with lip-synced speech, and that dialogue is written as prompt text. That is voice cloning, not playback. — [xAI Grok video docs](https://docs.x.ai/developers/model-capabilities/video/overview); Higgsfield MCP
- MiniMax H3 / H3 Max take `audio_references` (max 3 / 12) that "require an image or video reference," the omni-reference pattern. No source found on preservation. — Higgsfield MCP
- Cinema Studio 4.0 has the same mode set and medias as Seedance 2.5 (t2v/omni_reference/video_edit/video_extension, `generate_audio`), and Ad Multiplier is "powered by Seedance 2.5." This suggests Cinema Studio is Seedance 2.5 with directing controls, an inference from identical schemas. — Higgsfield MCP
- Kling 3.0 and Kling 3.0 Omni (Higgsfield) have no audio input at all, only a `sound` on/off toggle; "off" gives silent video and lower credits. Veo 3.1 on Higgsfield has no audio input. Gemini Omni Flash 1.1/1.2 have no audio role (image/video refs + edit/extend). — Higgsfield MCP

### Inferences
- Two architectures exist. (a) **Audio-driven i2v / avatar models** (Wan 2.7 i2v `driving_audio`, Intone, InfiniteTalk, OmniHuman, Kling Avatar, Sync/Kling lipsync): the supplied audio is the clock, and the output length equals the audio. (b) **Omni-reference joint audio-video generators** (Seedance 2.x, MAGI-2, Wan 3.0, MiniMax H3, Grok 1.5, Cinema Studio): audio is a style/voice/rhythm prompt and the soundtrack is re-synthesized. No prompt wording found turns (b) into (a).
- The tonpit "black video reference" trick is the only reported way to make Seedance 2.5 follow a recording's timing. It suggests video references carry timeline information that audio references don't. This is a single-source result.
- Higgsfield's Wan 2.7 matches the official audio-driven API shape. If it works for a cartoon start frame, it could replace "omni-ref generation → DTW retime → Sync Lipsync 3" with one 15-credit call per 10 s, and only a remux of the original audio would be needed.

### Gaps
- No official ByteDance/Volcengine/Dreamina text was retrieved that defines "@Audio1 as dialogue" or any "keep original audio" option. All Seedance preservation claims are third-party.
- Not confirmed whether Higgsfield's Wan 2.7 output audio is the uploaded file unchanged, or how it handles singing (Alibaba describes speech and beat sync). Wan 2.6 audio-driven docs were not retrieved.
- No Sand AI primary docs or GitHub README text on MAGI-2 audio semantics was retrieved.
- No source covers MiniMax H3 or Gemini Omni Flash audio handling.

## Q2. If generate_audio is off but an audio reference is passed, does the model still lip-sync to the reference so the original audio can be muxed back on?

### Takeaway
No source shows this working in any omni-reference model. Seedance 2.x costs the same either way on Higgsfield (70 credits for 10 s at 720p with or without audio), so there is no saving. The one documented audio-preserving switch is **Seedance 2.5 `video_edit` with `generate_audio=false`**: WaveSpeed's docs say the input video's audio track is carried over to the output. That matches the creator's observation that video_edit kept timing.

### Cited Findings
- WaveSpeed's Seedance 2.5 video-edit docs: `generate_audio` = whether to generate native audio for the edited output; when false, "the input's audio track is carried over to the output." Sources disagree on the default (WaveSpeed true, Muapi false). — [WaveSpeed Seedance 2.5 video-edit docs](https://wavespeed.ai/docs/docs-api/bytedance/bytedance-seedance-2.5-video-edit); [Muapi playground](https://muapi.ai/playground/seedance-2.5-video-edit)
- A WaveSpeed Seedance 2.0 guide says the Edit route preserves the input audio track when generate_audio=false. — [WaveSpeed Seedance 2.0 guide](https://wavespeed.ai/blog/posts/seedance-2-0-complete-guide-multimodal-video-creation/)
- Replicate's Seedance 2.5 listing says generate_audio=false gives silent video (general, not edit-specific). — [Replicate](https://replicate.com/bytedance/seedance-2.5)
- One guide advises using the original recording as an audio reference and then laying the original under the picture. Its own conclusion is that this "fixes the mouth and the timing, not the mix." The output is still generated audio. — [tonpit/wavespeed via search summary](https://wavespeed.ai/blog/ai-guides/ai-lip-sync-dialogue-scenes-with-seedance-2-5/)
- On Seedance 2.x, the generate_audio flag does not change the credit estimate. On Seedance 1.5 Pro, audio doubles the rate. — [ugccopilot](https://ugccopilot.ai/blog/seedance-2-native-audio-generation-guide/)
- Higgsfield quotes: Seedance 2.5 omni_reference, 10 s, 720p costs 70 credits with generate_audio true and 70 with false. Seedance 2.5 video_edit, 10 s, 720p, generate_audio=false costs 75 credits. — Higgsfield MCP `estimate_video_cost` (2026-11-26)

### Inferences
- With generate_audio off, the model has no audio stream to align lips against, so lips would at best follow the reference's rough rhythm. Muxing the real vocal on would still need re-timing plus re-lipping. This is unverified by any source.
- `video_edit` + `generate_audio=false` on an input video that already has the real vocal muxed in is the closest thing to "keep my audio" inside Seedance. Partial mouth redraw is plausible because the model edits visuals conditioned on the existing audio track. At 75 credits per 10 s it costs more than Sync Lipsync 3 (36 credits per 10 s).

### Gaps
- No direct report found of anyone testing "audio_ref + generate_audio=false → mux original" on Seedance, MAGI-2 or Wan 3.0.
- Not confirmed that Higgsfield's Seedance 2.5 `video_edit` with generate_audio=false passes audio through untouched; the creator's own test (true or default?) should be checked.

## Q3. Higgsfield-specific tools for this (Lipsync Studio, Speak, Talking Avatar, Intone, Kling Avatar, Recast, apps): what each does, whether it keeps audio, price

### Takeaway
Higgsfield's audio-preserving path is its **lip-sync / audio-driven family**, not its generators. **Sync Lipsync 3** (video + audio → re-lipped video) quotes at 3.6 credits/s. **Higgsfield Intone** (new 2026-10-30) is an image + voice-recordings → talking-head model whose description says it "runs the voices," 4–30 s, and could do the whole cartoon shot in one pass if it accepts singing and non-human faces. **Wan 2.7** (start_image + audio) costs 1.5 credits/s. Lipsync Studio bundles Speak 2.0, InfiniteTalk, Kling Lipsync, Kling Avatar 2.0 (up to ~5 min), Sync Lipsync 3 and Veo 3. The marketplace apps search returned nothing for "lip" or "music."

### Cited Findings
- **Sync Lipsync 3 (`sync_so`)**: inputs `input_video` + `input_audio`. `sync_mode` options are bounce/loop/cut_off/silence/remap, where "remap" retimes the video to the audio's duration; it also has `segments` (time ranges with audio slices) and active-speaker detection. Quotes: 36 credits for 10 s and 108 credits for 30 s, i.e. 3.6 credits/s. — Higgsfield MCP `models_explore` + `estimate_video_cost`
- Note: `sync_mode: "remap"` retimes the video to the audio's length. It is a global duration retime, not DTW alignment. — Higgsfield MCP parameter description
- Third-party price for Sync Lipsync 3 in Lipsync Studio: ~18 credits per 2 s at 4K/30 fps, which is higher than the API quote, possibly because of resolution. Kling Lipsync is ~2 credits per 5 s at 720p, InfiniteTalk ~12 credits per 2 s, and Speak 2.0 ~14 credits per 5 s at 720p. All approximate. — [adtestbench](https://adtestbench.com/guides/higgsfield-lipsync/); [voyager](https://voyager.so/blog/higgsfield-pricing)
- **Higgsfield Intone**: talking-head, 1–2 `character_images` (each "one person with a readable front face"), optional `location_image`, and 1–6 `audio_references` totalling 2–30 s. "It runs the voices … and 2.5 s more, 4 to 30 seconds." Up to 5 shots if the prompt asks for action or camera work. 480p/720p/1080p; tags include "lip-sync" and "audio-reference." The cost estimate requires audio refs, so it was not quoted. — Higgsfield MCP `models_explore get intone`
- Intone launched 2026-10-30 per the changelog; it supports an uploaded recording or generated speech, and its pitch is voice continuity across scenes. No independent test of lip-sync quality was found, and no source says it is built for singing or passes the recording through unchanged. — [crossroadmedia](https://crossroadmedia.ca/intone/); [tryclout](https://www.tryclout.ai/blog/higgsfield-lip-sync-guide); [Higgsfield changelog](https://www.higgsfield.company/creator-hub/changelog)
- **Lipsync Studio** launch lineup: Speak 2.0, InfiniteTalk (offered as "Unlimited"), Sync.so, Kling Lipsync, Kling AI Avatar and Veo 3, plus a free-trial bundle per model. — [Higgsfield Threads post](https://www.threads.com/@higgsfield.ai/post/DOwoCwrguOz/video-introducing-lipsync-studio-in-higgsfieldpowered-by-speak-20-unlimited-infiniteta)
- A later Higgsfield page lists eight lip-sync models, including Sync Lipsync 3 and Kling Avatars 2.0 (up to 5 min); the other models allow 10 or 15 s. Image models animate a still, and video models re-sync existing footage. Speak 2.0, InfiniteTalk, Kling Lipsync and Sync Lipsync 3 start on Plus; Starter has Wan 2.5 Speak / Speak Fast. — [Higgsfield blog: 10 best AI lip sync tools](https://higgsfield.ai/blog/10-best-ai-lip-sync-tools-for-any-language-2026); [adtestbench](https://adtestbench.com/guides/higgsfield-lipsync/)
- Approximate cost per minute: Speak 2.0 at 720p ~$8.26/min on Plus, Kling Speak ~$2.95/min. — [aliteq talking avatar](https://aliteq.com/ai-talking-avatar-with-higgsfield) (via search summary)
- Higgsfield's own music-video guide: start from the finished track, use Soul ID for identity, Cinema Studio for shots, and Lipsync Studio to match mouth movement "to the exact vocal track." Mute clip audio and use the original track as the soundtrack. — [Higgsfield blog: AI music video for a real artist](https://higgsfield.ai/blog/ai-music-video-real-artist-2026)
- Higgsfield **MV Director** app: upload a track plus 1–4 photos, and it plans the shots and does the lip-sync automatically. — [mv-director.higgsfield.app](https://mv-director.higgsfield.app/) (snippet)
- The Greg Preece recap describes the Speak-based singing flow: create a character, upload the MP3, pick a motion preset. It advises "high" not "medium" quality for singing. — [recapio digest](https://recapio.com/digest/the-higgsfield-ai-music-video-generator-is-mind-blowing-by-greg-preece)
- Higgsfield MCP `apps_search` for "lip" and "music" returned no marketplace apps. No info was found on "Recast" in relation to lip sync. — Higgsfield MCP

### Inferences
- For a cartoon character singing its own vocal on Higgsfield, the fewest-step candidates are:
  1. **Wan 2.7** (start frame + vocal ≤15 s): 1 call, ~1.5 cr/s.
  2. **Intone** (character image + vocal ≤30 s): 1 call, cost unknown.
  3. **Kling 3.0 with sound off** (5–15 s silent performance, 1.25 cr/s), then **Sync Lipsync 3** (3.6 cr/s): 2 calls, no DTW needed if the silent clip is generated at the vocal's length.
  4. Lipsync Studio's Kling Avatar 2.0 for long verses (up to ~5 min).
  All of these lip-sync to the supplied audio rather than re-synthesizing it.
- Intone's "one person with a readable front face" requirement may be a risk for stylized cartoons; it needs a test.

### Gaps
- Intone price, cartoon/singing support, and whether its output audio is byte-identical were not verifiable.
- No Higgsfield-specific Kling Avatar 2.0 or OmniHuman credit rate was found. "Recast" and "Talking Avatar" page details were not retrieved; the Talking Avatar landing page is [higgsfield.ai/ai-talking-avatar](https://higgsfield.ai/ai-talking-avatar) and was not fetched.

## Q4. What do experienced creators recommend in 2026 as the simplest workflow for a cartoon character singing the creator's own vocal, with time and cost?

### Takeaway
Creators converge on one rule: **the original vocal is the master clock, and pictures are lip-synced to it, never regenerated.** There are two common patterns. (1) One pass with an audio-driven avatar or singing model (OmniHuman 1.5/2.0, Kling Avatar 2.0, InfiniteTalk, Freebeat, Higgsfield Speak/MV Director) for performance shots. (2) Silent B-roll from a general generator (e.g. Kling 3.0 with sound off) cut to the track, with a lip-sync model (Sync Lipsync 3) used only on the few shots where the mouth must match. No primary-quality time-per-clip data was found.

### Cited Findings
- An independent reviewer recommends Kling 3.0 with sound off for visuals cut to your own track, and Higgsfield Sync Lipsync 3 for the few shots where the singer's mouth must match the vocal. A 3-minute song needs ~36 five-second clips. — [aliteq best AI music video generator](https://aliteq.com/best-ai-music-video-generator) (snippet via search summary)
- Higgsfield's official guide: finished track first, Soul ID, Cinema Studio for shots, Lipsync Studio for performance shots, original track as the soundtrack. — [Higgsfield blog](https://higgsfield.ai/blog/ai-music-video-real-artist-2026)
- GenHQ: for a real voice that must match a longer recording, re-lip finished footage with sync.so rather than relying on Seedance's audio reference. — [GenHQ](https://join.genhq.io/post/consistent-ai-voices-seedance-25)
- OmniHuman is rated "Excellent" for singing/music-sync naturalness vs "Good" for Kling Avatar, and is called stronger for singing and stylized/cartoon animation. Both are documented for illustrated characters. OmniHuman 2.0 accepts 4–300 s audio (≤15 MB). OmniHuman 1.5 is ~30 s, and Kling Avatar 2.0 claims up to 5 min (one source says 60 s for Standard). None of these sources confirms the output audio is byte-identical, but the video runs as long as the audio. — [hyperdream](https://www.hyperdream.co/blog/ai-talking-head-models); [cliprise OmniHuman guide](https://www.cliprise.app/learn/guides/model-guides/bytedance-omni-human-complete-guide); [poyo OmniHuman 2.0](https://poyo.ai/models/omnihuman-2-0); [cliprise Kling Avatar guide](https://www.cliprise.app/learn/guides/model-guides/kling-ai-avatar-api-complete-guide)
- Kling's lip-sync adds an uploaded singing or voiceover track to a character video made in Kling, priced by clip length. Freebeat is ranked first for whole-song singing from one image plus one track, with solo/duet modes, and lip-syncs 2D cartoons, 3D models and avatars (vendor-adjacent sources). — [ohsem/marketersmedia 5-tool comparison](https://news.marketersmedia.com/what-ai-can-make-a-character-sing-with-lip-sync-5-tools-compared-for-2026/89210133); [freebeat](https://freebeat.ai/articles/best-ai-tools-to-make-a-character-sing-in-2026-cartoon-anime-and-3d)
- Freebeat's own photo-to-song benchmark scores HeyGen 21/30, Hedra 19/30 and Kling Lip Sync 16/30 (vendor test). — [freebeat benchmark](https://freebeat.ai/articles/2026-lip-sync-photo-to-song-benchmark-4-ai-tools-compared-from-a-still-photo-to-a-singing-video)
- Cartoon-specific tools: Atlabs "Performance mode" (upload the finished song → singing video) and TalkPix (lip-syncs a real song). — [atlabs](https://www.atlabs.ai/music/singing-character-video); [talkpix](https://www.talkpix.ai/singing-cartoon)
- An open-source local option, "Lip Service," is a Higgsfield-Lipsync-Studio-like tool "built for singers" that uses InfiniteTalk on Wan 2.1. It needs no credits. — [GitHub A-Nobody4980/lip-service](https://github.com/A-Nobody4980/lip-service)
- Quality tip: for singing videos use "high," not "medium" (Greg Preece). — [recapio](https://recapio.com/digest/the-higgsfield-ai-music-video-generator-is-mind-blowing-by-greg-preece)
- Practical input tips repeated across guides: clear front-facing face with the mouth visible, a dry vocal stem without music beds or reverb, and short clips. — [ModelRunner](https://modelrunner.ai/models/wan-video/wan/v2.7/image-to-video/audio-driven); [molyin Wan 2.7 guide](https://molyin.com/guide/wan-2.7); [dev.to MAGI-2](https://dev.to/baiwei/how-to-direct-consistent-ai-video-characters-with-magi-2s-20-multimodal-reference-slots-image1-4nd)

Higgsfield credit quotes gathered for comparison (read-only `estimate_video_cost`, 2026-11-26; the media-less quotes assume the model's default handling):

| Model / mode | Request | Credits | ≈ credits/s |
|---|---|---|---|
| Seedance 2.5 omni_reference 720p (audio on or off) | 10 s | 70 | 7.0 |
| Seedance 2.5 video_edit 720p, generate_audio=false | 10 s | 75 | 7.5 |
| MAGI-2 1080p | 10 s | 25 | 2.5 |
| Wan 2.7 720p (start_image + audio) | 10 s | 15 | 1.5 |
| Kling 3.0 std, sound off | 10 s | 12.5 | 1.25 |
| Sync Lipsync 3 | 10 s / 30 s | 36 / 108 | 3.6 |
| Intone | — | quote needs audio refs | unknown |

### Inferences
- Current pipeline: MAGI-2 or Seedance (25–70 cr/10 s), then DTW, then Sync Lipsync 3 (36 cr/10 s), which comes to ~61–106 cr per 10 s plus local DTW work. Two cheaper candidates:
  - **Wan 2.7 one-pass**: ~15 cr/10 s if audio-driven works for a singing cartoon; only a remux of the original vocal is needed afterwards.
  - **Kling 3.0 silent + Sync Lipsync 3 with sync_mode=remap or cut_off**: ~49 cr/10 s, generated at the vocal's length, no DTW.
  - Intone is worth one test for ≤30 s segments.
- For exact sync to the untouched recording, the safest finish is always to take the final video stream and mux in the original WAV, whichever model is used. The audio-driven models are lip-synced to that audio, so drift should be minimal; omni-reference models are not.

### Gaps
- No reliable per-clip time (minutes) or full-song cost from experienced creators was found beyond the aliteq "36 clips" framing; the snippet did not include its totals.
- No Reddit r/aivideo or r/higgsfield threads, and no Higgsfield X MAGI-2 tutorial (status 2125732778763231492), surfaced in search. Direct fetches to many hosts were blocked by DNS policy (docs.together.ai, seedance2pro.io, alibabacloud.com, gregpreece.com); allowing them would let these claims be verified.
- No source tests Wan 2.7, Intone or Kling Avatar specifically on cartoon characters singing (as opposed to speech).
