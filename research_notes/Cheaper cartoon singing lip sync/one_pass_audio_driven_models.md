# One-pass audio-driven image-to-video ("talking/singing avatar") models — status as of late Nov 2026

Method note (read first): research date 2026-11-26. WebFetch was blocked by the session network policy (DNS failures on invideo.io and mindstudio.ai), so every finding below comes from **search-result snippets**, not from reading the full pages. Many sources are resellers or marketing pages, and they often disagree on limits. Where a limit is disputed, both figures are given. One extra source: Higgsfield's own model catalog, read through the Higgsfield MCP `models_explore` tool on 2026-11-26 (read-only, no credits spent). It is cited as "Higgsfield MCP catalog (queried 2026-11-26)". No media was generated.

Two classes of model matter for this use case:
- **(A) Dedicated audio-driven avatar models.** Image + audio in; the output length equals the audio length, the clip plays the uploaded audio, and lips, face and body are driven by it. Examples: OmniHuman, Kling AI Avatar, InfiniteTalk, Wan-S2V, Hedra, HeyGen Avatar IV, Fabric, Aurora, Pikaformance, LTX lipsync.
- **(B) General video models that accept an "audio reference".** Examples: Seedance 2.0, Wan 2.7, MAGI-2, Grok Video 1.5. They give better scene, prompt and camera control, but the uploaded audio is a *reference*: the model may re-synthesize it, and clip length is capped at about 15–30 s.

---

## Q1. Does each model keep the supplied audio verbatim (output plays the uploaded track)?

### Takeaway
Class-A avatar models are designed to keep the uploaded track: the video is as long as the audio and plays it back. Class-B "audio reference" models (Seedance 2.0, Wan 2.7, MAGI-2, Grok 1.5) do not guarantee this. Seedance 2.0 in particular is reported to re-sing references with changed lyrics, so the real recording should be muxed back in afterward, which is a step the creator wants to drop.

### Cited Findings
- Kling AI Avatar: the output video length matches the audio duration automatically. Accepted audio is MP3/WAV/AAC/M4A/OGG, up to 100 MB — [klingaivideo.com Kling AI Avatar](https://www.klingaivideo.com/kling-ai-avatar)
- Creatify Aurora (official API docs): "The video is as long as the audio." — [Creatify Aurora API docs](https://docs.creatify.ai/api-documentation/aurora/aurora)
- OmniHuman 2.0: one reference image plus an audio track produce the video, with optional text direction — [morphic OmniHuman 2](https://morphic.com/resources/models/omnihuman-2); [nereo](https://www.nereo.io/omnihuman-2)
- LTX-2 19B lipsync (WaveSpeed): the video length is set by the audio duration (5–20 s) — [WaveSpeed LTX-2 19B lipsync](https://wavespeed.ai/models/wavespeed-ai/ltx-2-19b/lipsync)
- Seedance 2.0: one guide says a real voice clip can make the model lip-sync to that audio. Another says that in Omni Reference mode, uploaded audio mainly serves as a timing reference — [GitHub audio guide](https://github.com/Emily2040/seedance-2.0/blob/main/references/audio-guide.md); [seedance2pro.io](https://seedance2pro.io/blog/does-seedance-2-accept-voice-reference)
- Seedance 2.0 with singing: a bare audio reference can be re-sung with changed lyrics, and sync drops on references longer than about 10 s. The guide recommends 3–8 s clips; a common workaround is a black-screen video reference plus the lyrics pasted into the prompt — [Purpose with Presence](https://purposewithpresence.com/blog/seedance-reference-audio-not-working.html); [Seegen audio guide](https://seegen.ai/seedance-2-0-audio-guide)
- Seedance 2.0 on Higgsfield: audio_references take 2–15 s each, max 3, and need at least one image or video reference. `generate_audio` is a separate flag, "independent of audio_references". Duration is 4–15 s; 9:16 is supported — Higgsfield MCP catalog (queried 2026-11-26)
- Wan 2.7 on Higgsfield: "audio_references — Reference audio clips for audio-synced generation", duration 2–15 s, 720p/1080p, 9:16 supported — Higgsfield MCP catalog (queried 2026-11-26). An Aug 2026 invideo guide (snippet only) says Wan 2.7 accepts 2–30 s of driving audio that controls the motion — [invideo.io](https://invideo.io/blog/ai-video-models-with-audio/)
- MAGI-2 on Higgsfield: audio_references allow up to 5 clips of 2–30 s each, 30 s total. Duration is 4–30 s, 1080p only, 9:16 supported. `audio_references` cannot be combined with `start_image` (start_image "cannot be combined with reference media") — Higgsfield MCP catalog (queried 2026-11-26)
- Grok Video 1.5 (xAI) on Higgsfield: optional audio_references (max 1), which require at least one image reference; 2–15 s — Higgsfield MCP catalog (queried 2026-11-26)
- Veo 3.1: no audio-input path, so the audio is always the model's own — [8frame](https://www.8frame.co/blog/which-ai-video-models-can-use-your-own-audio); [invideo.io](https://invideo.io/blog/ai-video-models-with-audio/)
- Kling 3.0 native audio is prompt-driven, which suggests you can't feed it your own audio file. The audio-file path at Kling is the separate Avatar product — [Sunra Kling 3.0 lip sync](https://sunra.ai/kling-3.0/lip-sync); [klingaivideo.com](https://www.klingaivideo.com/kling-ai-avatar). On Higgsfield, Kling 3.0, Kling 3.0 Omni and Kling 3.0 Turbo show no audio-reference input role — Higgsfield MCP catalog (queried 2026-11-26)
- Runway Act-Two takes its lip sync from a *driving performance video*, not an audio file — [Runway help: multi-character Act-Two](https://help.runwayml.com/hc/en-us/articles/41748090660499-Creating-Multi-Character-Dialogues-with-Act-Two)

### Inferences
- For "exact lip sync to the untouched recording", class-A models are the natural fit. With class-B models the creator would still have to swap the original audio back in and hope the mouth matches, which recreates part of the current pipeline.
- MAGI-2 cannot take both a start frame and an audio reference in one job (per the catalog), so it cannot do "this exact character image + this exact audio" in its strictest form. It would rely on image_references for identity instead.

### Gaps
- No official ByteDance doc found that states whether Seedance 2.0 passes uploaded audio through untouched.
- Wan 2.7: I did not confirm whether the output audio is the uploaded track or a re-synthesis. The Higgsfield catalog only says "audio-synced generation".
- Not confirmed whether any class-A model re-encodes, normalizes or trims the audio. Assume it is muxed as-is, but verify by checking a waveform.

---

## Q2. Per-model specs: max duration, resolution/9:16, full-body vs head-and-shoulders, prompt control (gestures, props, camera)

### Takeaway
For one-pass replacement, the strongest options are **OmniHuman 1.5/2.0** and **Kling AI Avatar 2.0 (Std/Pro)**. Both take a prompt for actions, emotion and camera, accept stylized characters, and comfortably exceed 20 s. Behind them come **InfiniteTalk** (cheap, open, long, less prompt control) and **Hedra Omnia** (full-body plus camera control, but only about 8 s). Most HeyGen, VEED, Creatify, Captions, Pika and Sync products are talking-head focused with weak body or camera direction.

### Cited Findings

**ByteDance OmniHuman 1.5**
- Prompts can request camera moves: "handheld, zoom, orbit, pan, push-in, pull-back". Hedra's suggested prompt structure is [Camera movement] + [Emotion] + [Speaking state] + [Specific actions]; fal describes the prompt as guidance for character behavior and camera movement — [phygital.plus guide](https://phygital.plus/blog/omnihuman-1-5-guide-talking-avatar-video/); [Hedra OmniHuman 1.5 page](https://www.hedra.com/models/video/bytedance/omnihuman-15); [fal prompt guide](https://fal.ai/learn/devs/omnihuman-1-5-prompt-guide)
- Aspect ratio follows the input image: a vertical photo gives a vertical clip, and you crop to 9:16 before upload. No separate aspect-ratio setting was found — [phygital.plus](https://phygital.plus/blog/omnihuman-1-5-guide-talking-avatar-video/)
- Duration and resolution conflict between sources:
  - 2–30 s at 720p "no choice" — [phygital.plus](https://phygital.plus/blog/omnihuman-1-5-guide-talking-avatar-video/)
  - audio under 35 s — [RunComfy](https://runcomfy.com/playground/bytedance/omnihuman/v1.5)
  - 60 s at 720p / 30 s at 1080p — [seedance.it.com guide, Apr 2026](https://seedance.it.com/blog/omnihuman-v1-5-complete-guide)
  - BytePlus says 2.0 raised the cap "from 30 to 300 seconds" — [BytePlus OmniHuman](https://www.byteplus.com/product/OmniHuman)
- Consumer access: Dreamina (CapCut) has OmniHuman 1.5 guide pages describing prompt-driven speech and actions — [Dreamina OmniHuman 1.5 guide](https://dreamina.capcut.com/resource/dreamina-omnihuman). A third-party figure of 960 Dreamina credits (about $9.60) per video is unverified — [seedance.it.com](https://seedance.it.com/blog/omnihuman-v1-5-complete-guide)
- The paper title, "Instilling an Active Mind in Avatars via Cognitive Simulation", reflects its focus on semantically meaningful gestures rather than pure lip sync — [arXiv 2508.19209](https://arxiv.org/pdf/2508.19209)
- Pricing: BytePlus API is $0.12/s — [BytePlus](https://www.byteplus.com/product/OmniHuman). muapi lists OmniHuman 1.5 at $0.045–0.06/s — [muapi](https://muapi.ai/ai-avatar-lipsync-api)

**ByteDance OmniHuman 2.0**
- Up to 300 s in one take with no stitching; audio input 4–300 s or 5–300 s depending on the source; 720p — [eachlabs](https://www.eachlabs.ai/blog/omnihuman-2-0-five-minutes-from-one-photo); [VP Land](https://www.vp-land.com/stories/omnihuman-2-0-is-byteplus-new-avatar-model-for-five-minute-audio-driven-performances); [BytePlus](https://www.byteplus.com/en/product/OmniHuman)
- The optional text prompt steers scene, movement and camera; one third-party API caps the prompt at 300 characters — [search summary of BytePlus/kie/poyo pages](https://kie.ai/omnihuman-2-0); [poyo.ai](https://poyo.ai/models/omnihuman-2-0)
- Full-body support is unverified. The BytePlus page emphasizes camera and body movement; one third-party guide says full-body is supported but elsewhere labels 2.0 "upper body" — [cliprise guide](https://www.cliprise.app/learn/guides/model-guides/bytedance-omni-human-complete-guide)
- Reported release date is 15 Oct 2026 via BytePlus (unconfirmed by an official page). Price is about $0.07/s versus $0.12/s for 1.5 — [mindstudio summary via search](https://www.mindstudio.ai/blog/bytedance-omnihuman-2-0); [nereo](https://www.nereo.io/omnihuman-2). Other listed prices: fal $0.105/s for "the newest version" — [aliteq/search summary](https://aliteq.com/best-ai-video-generator-with-audio); TeamDay list price $6.30/min (about $0.105/s, checked 14 Nov 2026) — [TeamDay Nov 2026](https://www.teamday.ai/blog/best-ai-avatar-models-2026)
- Resellers (Artlist, Morphic, Nereo) offer it; one reseller caps clips at 4–120 s — [artlist](https://artlist.io/ai/models/omnihuman); [morphic](https://morphic.com/resources/models/omnihuman-2)

**Kling AI Avatar (v1 → 2.0 Standard/Pro)**
- Avatar 2.0 was released in Dec 2025. It allows up to 5 min for singing/musical content versus a 1-minute limit for narration (Cliprise); kie.ai says up to 5 min continuous in one run — [Cliprise guide](https://www.cliprise.app/learn/guides/model-guides/kling-ai-avatar-api-complete-guide); [kie.ai](https://kie.ai/kling-ai-avatar); [Medium launch summary](https://medium.com/@CherryZhouTech/kling-ai-launches-avatar-2-0-generate-expressive-5-minute-performances-from-a-single-image-11ba637472a6). One source claims 1080p output — [goenhance](https://www.goenhance.ai/video-models/klingai-avatar-2-0). An older guide lists 60 s max, which probably refers to v1 — [eachlabs](https://www.eachlabs.ai/blog/kling-avatar-ai-avatar-generation-guide)
- fal endpoints are `fal-ai/kling-video/ai-avatar/v2/standard` ($0.0562/s) and `/v2/pro` ($0.115/s). The prompt is optional (default "."). Resolution and fps settings are said to exist on Pro — [fal docs v2](https://fal.ai/docs/model-api-reference/video-generation-api/kling-video-ai-avatar-v2); [fal learn guide](https://fal.ai/learn/devs/kling-avatar-v2-developer-guide)
- ComfyUI's KlingAvatarNode docs say the optional prompt defines "the avatar's actions, emotions, and camera movements" — [ComfyUI KlingAvatarNode](https://docs.comfy.org/built-in-nodes/KlingAvatarNode)
- The technical report (KlingAvatar 2.0) is arXiv 2512.13313; the v1 paper (arXiv 2509.09595) describes up to 1080p/48 fps with sliding-window audio conditioning — [arXiv 2512.13313](https://arxiv.org/pdf/2512.13313); [arXiv 2509.09595](https://arxiv.org/pdf/2509.09595v1)
- No official "Kling Avatar 3" was found; Kling 3.0's own lip sync is prompt/native-audio only — [search: Sunra](https://sunra.ai/kling-3.0/lip-sync)
- On Higgsfield, "Kling Avatars 2.0" is listed inside Lipsync Studio — [Higgsfield blog](https://higgsfield.ai/blog/10-best-ai-lip-sync-tools-for-any-language-2026). It was not exposed in the Higgsfield MCP generate_video catalog (queried 2026-11-26)
- No aspect-ratio parameter was found in the v2 docs snippets; 9:16 presumably follows the input image (unconfirmed)

**InfiniteTalk (MeiGen, open source; Wan2.1-I2V-14B base)**
- Image+audio→video mode as well as video dubbing. It regenerates lips, head, posture and expression aligned to the audio. The model card claims "unlimited" length (streaming chunks); the README's `--max_frame_num` defaults to 1000 frames (about 40 s) but is configurable. 480p/720p; Apache-2.0 — [GitHub](https://github.com/MeiGen-AI/InfiniteTalk); [HF card](https://huggingface.co/MeiGen-AI/InfiniteTalk); [arXiv 2508.14033](https://arxiv.org/abs/2508.14033v1)
- WaveSpeed hosted: max 10 min per job; $0.15 per 5 s at 480p, $0.30 per 5 s at 720p — [WaveSpeed docs](https://wavespeed.ai/docs/docs-api/wavespeed-ai/infinitetalk). kie.ai lists it from $0.015/s — [kie.ai](https://kie.ai/infinitalk)
- Available inside Higgsfield Lipsync Studio ("Infinite Talk", Plus plan and above) — [Higgsfield blog](https://higgsfield.ai/blog/10-best-ai-lip-sync-tools-for-any-language-2026)
- Prompt control: no source found describing gesture or camera prompting strength (see Gaps)

**Wan family (Alibaba)**
- Wan2.2-S2V: audio-driven, "full-body and half-body", handles "dialogue, singing, and performance" (self-reported) — [Wan-S2V project page](https://humanaigc.github.io/wan-s2v-webpage/); [arXiv 2508.18621](https://arxiv.org/html/2508.18621). It is slow: 68 min per 5 s clip in the ActAvatar benchmark (third-party) — [ActAvatar arXiv 2512.19546](https://arxiv.org/html/2512.19546v2)
- Wan 2.5: audio input listed by MindStudio and ImagineArt (10 s, lip-sync supported); fal pages found showed text-to-video only — [ImagineArt Wan 2.5](https://docs.imagine.art/ai-models/video/wan-2-5); [fal blog](https://blog.fal.ai/wan-2-5-preview-is-now-available-on-fal/). On Higgsfield, "Wan 2.5 Speak" and "Wan 2.5 Speak Fast" are Lipsync Studio models on the Starter tier — [Higgsfield blog](https://higgsfield.ai/blog/10-best-ai-lip-sync-tools-for-any-language-2026)
- Wan 2.6: has an audio-to-video mode with one-pass AV sync; clips up to 15 s — [ImagineArt Wan 2.6](https://docs.imagine.art/ai-models/video/wan-2-6)
- Wan 2.7: 2–15 s on Higgsfield with audio_references, 720p/1080p, aspect ratios 16:9/9:16/1:1/4:3/3:4 — Higgsfield MCP catalog (queried 2026-11-26). invideo says 2–30 s driving audio — [invideo.io](https://invideo.io/blog/ai-video-models-with-audio/)
- Wan 3.0: no information found

**Hedra**
- Character-3 (Mar 2025) is an omnimodal model over image, text and audio — [Hedra Character-3 page](https://www.hedra.com/models/video/hedra/character-3)
- Omnia (Feb 2026) extends Character-3 to full-body motion: "Full camera control. Body motion. Scene direction. From a single image." It is short-form; Hedra's "Avatar" model handles long-form up to 5 min — [Hedra X announcement](https://x.com/hedra_labs/status/2022396150956069051?lang=en). Omnia clips are about 8 s, with audio of 8 s or less — [unofficial Omnia prompt guide](https://omnia-prompt-guide.vercel.app/); [Evolution AI Hub](https://evolutionaihub.com/hedra-omnia-release-ai-video-beyond-talking-heads/)
- Conflict on whether Omnia and Avatar still exist: a pricing tracker says Hedra retired both in favour of Character-3 between its June and July 2026 captures (unconfirmed) — [usagepricing.com](https://www.usagepricing.com/blueprint/hedra)
- Character-3 outputs 16:9, 9:16 and 1:1; length claims conflict (up to 10 min vs 720p/90 s) — [search summary of 2026 reviews](https://imperialaitools.com/tool/hedra-ai/)

**HeyGen**
- Avatar IV is the photo-based model and generates hand gestures from one image + audio. Text prompts have more influence over gestures in Avatar IV than in Avatar V — [HeyGen blog](https://www.heygen.com/en-gb/blog/photo-avatar-vs-digital-twin-vs-avatar-v-vs-instant-avatar); [Artlist HeyGen](https://artlist.io/ai/models/heygen-ai)
- Avatar V is built from a *video* of a real person and is only available for video-based Looks, so it is not suitable for a single cartoon still — [HeyGen help center](https://help.heygen.com/en/articles/14602974-avatar-v-is-now-available-on-heygen)
- Price is about $3.00/min for Avatar IV and $4.00/min for Avatar V (list, 14 Nov 2026) — [TeamDay](https://www.teamday.ai/blog/best-ai-avatar-models-2026)

**VEED Fabric 1.0**
- Max length conflicts:
  - 60 s — [Replicate](https://replicate.com/veed/fabric-1.0)
  - 5 min via the API (audio under 10 MB) — [VEED API launch](https://www.veed.io/learn/fabric-1-0-api)
  - 30 s per clip in the web editor — [VEED support](https://support.veed.io/en/articles/12302080-how-to-use-fabric-1-0)
  - 300 s audio — [ComfyUI node](https://docs.comfy.org/built-in-nodes/VeedFabricNode)
- No evidence of prompt control over gestures or camera was found

**Creatify Aurora**
- Aurora 2.0: up to 59.7 s audio, 480p/720p/1080p/2K. Aurora 1.0: up to 5 min at 720p. The video is as long as the audio — [Creatify API docs](https://docs.creatify.ai/api-documentation/aurora/aurora); [Aurora 2.0](https://labs.creatify.ai/models/aurora-2)

**MiniMax / Hailuo**
- Sources conflict. One says Hailuo lacks native lip sync — [Atlas Cloud](https://www.atlascloud.ai/blog/tips/hailuo-ai-lip-sync-feature-guide). Another lists "Hailuo H3 Max Lip Sync", which lip-syncs a still to an uploaded track — [8frame](https://www.8frame.co/blog/which-ai-video-models-can-use-your-own-audio). TeamDay lists "MiniMax H3 Max lip sync" at $5.76/min (768p) — [TeamDay](https://www.teamday.ai/blog/best-ai-avatar-models-2026)

**Vidu**
- Vidu Q3 (released 30 Jan 2026) generates 16 s audio+video natively. No source describes uploading your own audio for lip sync. Lip-sync quality reviews conflict — [Cutout.pro](https://www.cutout.pro/learn/?p=2337); [Atlas Cloud](https://www.atlascloud.ai/blog/guides/no-more-silent-films-mastering-native-audio-and-lip-sync-in-vidu-q3); [Gaga](https://gaga.art/blog/vidu-q3/)

**Runway**
- Act-Two needs a driving performance video plus a character image or video. Gesture control works only with character images. 5 credits/s, 3 s minimum, 24 fps — [Runway help](https://help.runwayml.com/hc/en-us/articles/42311337895827); [multi-character tutorial](https://help.runwayml.com/hc/en-us/articles/41748090660499-Creating-Multi-Character-Dialogues-with-Act-Two)
- Runway Characters (launched about Mar 2026) is mainly a real-time conversational avatar API ("audio in, avatar video out", 24 fps HD) built from a single image. One listing mentions talking-character videos from a script or audio file — [Runway Characters](https://runway.com/product/characters); [eyerys](https://www.eyerys.com/articles/news/edit-news-how-runway-characters-transforms-photo-talking-agent-people-can-talk-real). (The Runway MCP exposes a `generate_talking_video` tool, but its specs were not examined.)

**Pika — Pikaformance**
- Still + audio → short HD video. Inputs include "speech, singing, rapping, barks, screams, sound effects". 720p, audio up to 30 s, about 3 credits per second. Not for multi-character or complex scenes. All of this comes from third-party Pika fan sites, not pika.art — [pika-labs.org](https://pika-labs.org/lip-sync/); [pikaais.com](https://pikaais.com/pikaformance/); [simplifyaitools](https://simplifyaitools.com/pika-ai/)

**Captions Mirage (Mirage Studio)**
- Upload MP3/WAV (or MP4/MOV, from which the audio is extracted), then create a person from an image or prompt. The Mirage Video API is "single image + audio → talking-head video". Singing ("laugh, flinch, sing, rap") appears only in Product Hunt marketing — [Captions help: upload audio](https://captions.ai/help/mirage/step-1-script-and-audio/upload-audio); [Product Hunt](https://www.producthunt.com/posts/mirage-studio-by-captions-ai)

**Sync react-1 (sync.so)**
- This is video-to-video, not image-to-video: it re-performs an existing video. Modes are lips, face (default) and head. Emotion presets: happy, angry, sad, neutral, disgusted, surprised. **Inputs are capped at 15 s.** It is a research preview and commercial use may need an agreement — [sync.so docs](https://sync.so/docs/models/react); [fal llms.txt](https://fal.ai/models/fal-ai/sync-lipsync/react-1/llms.txt); [RunComfy](https://www.runcomfy.com/models/sync/react-1)

**Higgsfield-native tools**
- Lipsync Studio models: Sync Lipsync 3, Kling Lipsync, Kling 2.6 Lipsync, Kling Avatars 2.0, Wan 2.5 Speak, Wan 2.5 Speak Fast, Higgsfield Speak 2.0, Infinite Talk. Speak 2.0, Infinite Talk, Kling Lipsync and Sync Lipsync 3 need the Plus plan — [Higgsfield blog](https://higgsfield.ai/blog/10-best-ai-lip-sync-tools-for-any-language-2026); [tryatria review](https://www.tryatria.com/blog/higgsfield-review)
- Speak 2.0 (Aug 2025): the generated video has a static camera; it costs 49 credits — [X post @towya_aillust](https://x.com/towya_aillust/status/1961564078713045058)
- Intone: character + location + speech, up to 6 audio clips / 30 s of speech total, 480p/720p/1080p — [tryclout guide](https://www.tryclout.ai/blog/higgsfield-lip-sync-guide)
- None of these dedicated avatar models appeared in the Higgsfield MCP `generate_video` catalog. Only class-B models with audio_references did (Seedance 2.0, Wan 2.7, MAGI-2, Grok Video 1.5) — Higgsfield MCP catalog (queried 2026-11-26)

**Other open models**
- LTX-2 / LTX-2.3 lipsync (image + audio): 5–20 s on WaveSpeed (some hosts 2–20 or up to 30 s); a community test held sync for more than 20 s at 512×896. A ComfyUI workflow, "LTX2.3 Lip Sync for Anime", exists — [WaveSpeed LTX 2.3 lipsync](https://wavespeed.ai/models/wavespeed-ai/ltx-2.3/lipsync); [Draw Things PR #184](https://github.com/drawthingsai/draw-things-community/pull/184); [Floyo anime workflow](https://www.floyo.ai/workflows/ltx2-3-lip-sync-image-audio-to-video-lp5hzudmmnhk)
- HunyuanVideo-Avatar, StableAvatar and EchoMimic v3 (ActAvatar benchmark, third-party): generation time per 5 s is about 7 min for EchoMimic v3, 12 min for StableAvatar and 74 min for HunyuanVideo-Avatar, versus 68 min for Wan-S2V. The two lightweight models showed weaker quality and lip sync, and Hunyuan produced artifacts such as a third hand — [ActAvatar](https://arxiv.org/html/2512.19546v2)
- HunyuanVideo's license excludes the EU, UK and South Korea — [metavert](https://metavert.io/compare/wan-vs-hunyuanvideo)

### Inferences
- For 10–20 s vertical clips, duration is not a constraint for OmniHuman 1.5/2.0, Kling Avatar 2.0, InfiniteTalk, Fabric, Aurora or Hedra Character-3. It is tight or binding for Hedra Omnia (about 8 s), Seedance 2.0 audio refs (15 s, quality drops beyond about 10 s), react-1 (15 s) and Wan 2.7 on Higgsfield (15 s).
- Only OmniHuman, Kling Avatar 2.0 and Hedra Omnia are documented as taking prompt instructions for camera moves; for OmniHuman specifically, push-in and zoom are named. "Crash zoom" is not specifically documented anywhere.
- Prop business (a joint hanging off the lip) was not documented for any model. It is most plausible if the prop is already in the still image, since avatar models animate what's in the frame.

### Gaps
- No primary-source confirmation of OmniHuman 2.0's full-body behavior, release date or aspect-ratio handling.
- No reliable spec of Kling Avatar 2.0's aspect-ratio options or the actual strength of its gesture prompting.
- InfiniteTalk and Fabric: prompt control over body and camera is undocumented in the findings.
- Wan 3.0, Seedance "avatar mode", MultiTalk, OmniAvatar, FantasyTalking and Sonic: no current (2026) specs found within the search budget. They are older open-source research models (mostly 2025) built on Wan 2.1 or SVD bases; treat them as outdated relative to InfiniteTalk and Wan-S2V (inference, not sourced).
- Veo: no audio-driven mode found; the Higgsfield catalog shows Veo 3.1 with start_image only.

---

## Q3. Which handle SINGING (held notes, vibrato) and non-voice sounds (coughs, inhales, burps)?

### Takeaway
Singing is an explicit, documented use case for **Kling Avatar 2.0** (5 min for musical content, training on singing corpora), **OmniHuman 1.5/2.0** (prompt "singing performance"), **Creatify Aurora** ("excellent with musical inputs and singing"), **Pikaformance** (lists singing, screams and SFX as inputs), **Wan-S2V** and **InfiniteTalk** (singing-avatar use advertised). Seedance 2.0 scores well on singing in its own report, but its audio-reference path is unreliable for singing. No source specifically tests held notes, vibrato, coughs or burps on any model.

### Cited Findings
- Kling Avatar 2.0: the 5-minute limit is for singing/musical content. Training data includes speech, dialogue and singing corpora, and rap segments trigger beat-precise sync — [Cliprise](https://www.cliprise.app/learn/guides/model-guides/kling-ai-avatar-api-complete-guide); [Medium](https://medium.com/@CherryZhouTech/kling-ai-launches-avatar-2-0-generate-expressive-5-minute-performances-from-a-single-image-11ba637472a6)
- OmniHuman 1.5: an example prompt reads "Singing performance; open-mouth vowels emphasized; hands at chest level". fal advises mentioning singing explicitly in the prompt when the audio is sung — [search summary of OmniHuman guides](https://vidmuse.ai/blog/omnihuman); [fal prompt guide](https://fal.ai/learn/devs/omnihuman-1-5-prompt-guide)
- OmniHuman 2.0 is marketed as "Make Photos Talk, Sing & Move" (reseller) — [omnihuman-15.com](https://www.omnihuman-15.com/omnihuman-2-0)
- Creatify Aurora: "Excellent with musical inputs and singing" — [Artlist help: Creatify Aurora](https://help.artlist.io/hc/en-us/articles/36161298499229-Creatify-Aurora)
- Pikaformance: inputs can include "speech, singing, rapping, barks, screams, sound effects" (third-party fan sites) — [pikaais.com](https://pikaais.com/pikaformance/)
- Wan-S2V handles "dialogue, singing, and performance" (self-reported) — [Wan-S2V](https://humanaigc.github.io/wan-s2v-webpage/)
- InfiniteTalk: WaveSpeed's blog describes a "lifelike singing AI avatar" from portrait + audio — [WaveSpeed blog](https://wavespeed.ai/blog/posts/introducing-wavespeed-ai-infinitetalk-on-wavespeedai); infinitetalk.co runs an "AI Singing Photo Generator" — [infinitetalk.co](https://www.infinitetalk.co/ai-singing-photo-generator)
- Hedra: a Japanese creator reports Hedra "has become much better at singing AI avatars" and that Omnia sings with whole-body performance, though their music-video attempt did not go well — [note.com/noriduke](https://note.com/noriduke/n/na351c90c6765?hl=en). Music-video roundups name Hedra and HeyGen as the single-portrait singing specialists — [freebeat comparison](https://freebeat.ai/articles/ai-music-video-generators-compared-feature-by-feature-2026-lip-sync-character-consistency-storyboards-and-beat-sync)
- Seedance 2.0 technical report: singing/rap AV-sync score 4.14, ranked first among compared models (native generation, not audio-reference driven) — [arXiv 2604.14148](https://arxiv.org/pdf/2604.14148). In practice, audio references get re-sung with changed lyrics — [Purpose with Presence](https://purposewithpresence.com/blog/seedance-reference-audio-not-working.html)
- Aliteq (Nov 2026) recommends Kling 3.0 (sound off) + Sync Lipsync 3 for sung shots, at about 270 Higgsfield credits per 3-min song. This is a two-step pipeline like the creator's current one — [aliteq](https://aliteq.com/best-ai-video-generator-with-audio)
- Higgsfield Intone is known (per the task brief) to fail on audio with coughs and similar sounds. Intone is a 30 s speech-oriented workflow — [tryclout](https://www.tryclout.ai/blog/higgsfield-lip-sync-guide). Speak 2.0's script cues ([whispers], [sighs], [laughs]) are for TTS generation, not uploaded audio — [Higgsfield Speak 2.0 guide](https://higgsfield.ai/blog/Speak-2.0-Your-Guide-to-Voice-Creation)
- TeamDay (Nov 2026) cautions that "nobody publishes an independent blind ranking" for avatar/lipsync models; "best" lists are largely vendor-written — [TeamDay](https://www.teamday.ai/blog/best-ai-avatar-models-2026)

### Inferences
- The best-supported candidates for singing via one-pass audio-driven generation are Kling Avatar 2.0 and OmniHuman 1.5/2.0, then InfiniteTalk as the cheap open option. Pikaformance is the only one whose (unofficial) docs explicitly list non-speech sounds (screams, SFX), which matters for coughs, inhales and burps, but it is face-focused.
- Audio-driven models generally map audio energy to mouth opening. Held notes should give a sustained open mouth, but non-vocal sounds (burps, inhales) may produce generic mouth motion or none. This needs testing and is not documented.

### Gaps
- No found test of held notes, vibrato, coughs, inhales or burps on OmniHuman, Kling Avatar, InfiniteTalk or Hedra.
- No independent singing benchmark across class-A models.

---

## Q4. Which support non-human / cartoon / stylized 3D (Pixar-like) characters?

### Takeaway
Stylized and cartoon support is documented for OmniHuman 1.5/2.0 (BytePlus examples include 3D-style, non-humanoid, cartoon, anime and pixel characters), Kling AI Avatar (v1 page: "humans, animals, cartoons, or stylized characters"), VEED Fabric ("illustrations, anime, 3D renders, stylized mascots") and Pikaformance. A chubby Pixar-style human cartoon is well within the claimed range of OmniHuman, Kling Avatar and Fabric.

### Cited Findings
- OmniHuman 2.0: BytePlus examples include cats/dogs, 3D-style and non-humanoid characters, cartoon/anime characters and pixel-style visuals — [BytePlus OmniHuman](https://www.byteplus.com/en/product/OmniHuman)
- OmniHuman 1.5 "can even animate stylized non-human characters like anime figures or pets" and supports "humans, animals, and stylized or animated characters" — [search summary of guides](https://phygital.plus/blog/omnihuman-1-5-guide-talking-avatar-video/); [Replicate](https://replicate.com/bytedance/omni-human-1.5)
- Kling AI Avatar v1 Standard (fal): "realistic humans, animals, cartoons, or stylized characters". The v2 prompt guide covers "cartoon-style characters" — [fal Kling AI Avatar llms.txt](https://fal.ai/models/fal-ai/kling-video/v1/standard/ai-avatar/llms.txt); [fal Kling avatar v2 prompt guide](https://fal.ai/learn/devs/kling-avatar-v2-prompt-guide)
- VEED Fabric accepts "realistic photos, illustrations, anime, 3D renders, and stylized mascots" — [Morphic](https://morphic.com/resources/models/veed-fabric); [VEED support](https://support.veed.io/en/articles/12302080-how-to-use-fabric-1-0)
- Pikaformance: match the image style to the output; "big simple shapes (eyes/mouth) work best for cartoons" — [pikartai](https://pikartai.com/pikaformance/)
- LTX-2.3 has a community "Image + Audio to Video For Anime" lip-sync workflow — [Floyo](https://www.floyo.ai/workflows/ltx2-3-lip-sync-image-audio-to-video-lp5hzudmmnhk)
- HeyGen Avatar IV is the option for a standalone photo or non-human character; Avatar V needs real-person video — [HeyGen help](https://help.heygen.com/en/articles/14602974-avatar-v-is-now-available-on-heygen)
- Atlas Cloud (on Vidu) notes that lip-sync engines need a clear, unobstructed lower face — [Atlas Cloud](https://www.atlascloud.ai/blog/guides/no-more-silent-films-mastering-native-audio-and-lip-sync-in-vidu-q3)

### Inferences
- A prop hanging off the lip (a joint) partially occludes the mouth and may degrade lip sync or get erased or warped on any model. It should be tested.
- Of the listed models, the ones aimed at realistic people (Mirage, HeyGen Avatar V, Aurora "realistic") are the least likely to suit a Pixar-style cowboy.

### Gaps
- No documentation on cartoon support for InfiniteTalk, Hedra Omnia, Wan-S2V or Aurora specifically.
- No side-by-side cartoon singing comparison found.

---

## Q5. Which could realistically replace the multi-step pipeline (MAGI-2/Seedance → re-time → Sync Lipsync 3)?

### Takeaway
On paper, **OmniHuman 1.5/2.0** and **Kling AI Avatar 2.0 Pro** are the best single-pass candidates. Both keep the uploaded audio, take 15–20 s easily, follow prompt text for actions, emotion and camera, support cartoon/3D characters, and handle singing. Their trade-off is weaker scene choreography than a general video model (MAGI-2/Seedance). **InfiniteTalk** is the cheapest one-pass option but is less directable. **Hedra Omnia** offers the most explicit body and camera direction but is limited to about 8 s. Class-B models with audio references (Seedance 2.0, Wan 2.7, MAGI-2) keep strong prompt and camera control but don't guarantee verbatim audio, so they would still need the Sync Lipsync 3 fix-up.

### Cited Findings
Indicative cost per 20 s clip (my arithmetic from the cited per-second rates, not quoted figures):
- Kling Avatar v2 Standard: about $1.12 at $0.0562/s; Pro: about $2.30 at $0.115/s — [fal docs](https://fal.ai/docs/model-api-reference/video-generation-api/kling-video-ai-avatar-v2)
- OmniHuman 1.5 via the BytePlus API: about $2.40 at $0.12/s — [BytePlus](https://www.byteplus.com/product/OmniHuman)
- OmniHuman 2.0: about $1.40–2.10 at $0.07–0.105/s — [nereo](https://www.nereo.io/omnihuman-2); [TeamDay](https://www.teamday.ai/blog/best-ai-avatar-models-2026)
- InfiniteTalk on WaveSpeed: about $1.20 at 720p ($0.30 per 5 s) — [WaveSpeed docs](https://wavespeed.ai/docs/docs-api/wavespeed-ai/infinitetalk)
- HeyGen Avatar IV: about $1.00 at $3/min — [TeamDay](https://www.teamday.ai/blog/best-ai-avatar-models-2026)

Higgsfield-specific facts:
- Higgsfield Lipsync Studio includes Kling Avatars 2.0, Infinite Talk, Wan 2.5 Speak and Speak 2.0 as image+audio options — [Higgsfield blog](https://higgsfield.ai/blog/10-best-ai-lip-sync-tools-for-any-language-2026)
- Speak 2.0 generates a static camera — [X @towya_aillust](https://x.com/towya_aillust/status/1961564078713045058)
- Sync react-1 is video-to-video with a 15 s cap, so it is an enhancement step, not a one-pass generator — [sync.so docs](https://sync.so/docs/models/react)

Comparable two-step benchmark: Aliteq's Nov 2026 recommendation for sung shots is still Kling 3.0 (silent) + Sync Lipsync 3, about 270 Higgsfield credits per 3-min song — [aliteq](https://aliteq.com/best-ai-video-generator-with-audio)

### Inferences
- **Most promising test order** for this creator:
  1. OmniHuman 1.5 or 2.0 with a prompt naming the singing, gestures and camera push-in, and a 9:16 still with the prop already drawn in.
  2. Kling Avatar 2.0 Pro (inside Higgsfield Lipsync Studio if the creator stays on Higgsfield, or via fal).
  3. InfiniteTalk as the budget fallback.
  4. Hedra Omnia for very short punchline shots that need big body or camera moves.
- Expect a trade-off between control and fidelity. Avatar models nail verbatim audio and mouth shapes but produce less wild physical comedy and fewer crash zooms than MAGI-2/Seedance. A hybrid may survive: one avatar pass, with only the occasional cutaway or B-roll from a general model.
- If the creator wants to stay inside the Higgsfield MCP/API, note that the dedicated avatar models were not exposed in the `generate_video` catalog on 2026-11-26. Only class-B audio-reference models were, so the avatar route may require the Higgsfield web Lipsync Studio or another host (fal, BytePlus, Dreamina, WaveSpeed).

### Gaps
- No credit pricing found for Kling Avatars 2.0, Infinite Talk or Wan 2.5 Speak inside Higgsfield Lipsync Studio, so no direct comparison against the creator's 100–136 credits per clip.
- No found creator review testing any one-pass model on a cartoon singing clip with gestures and camera moves.
- Whether OmniHuman 2.0 is available in Dreamina/CapCut consumer apps (versus only BytePlus API and resellers) was not confirmed.
