# Singing and Cartoon Lip Sync Quality Across Avatar and Lip-Sync Models (as of late Nov 2026)

Method note: research done 2026-11-26 using WebSearch (extended). Every WebFetch attempt failed at DNS (openart.ai, help.scenario.com, arxiv.org, ohsem.me were all unreachable from this session), so **all findings below rest on search-engine snippets, not full-page reads**. Table values from papers could not be checked against the PDFs. Most "best of 2026" lists are vendor-authored or affiliate content; this is flagged inline.

## Q1. Benchmarks and leaderboards: which models lead, and what do they say about singing?

### Takeaway
No public leaderboard ranks models on **singing lip sync alone**, and none ranks them on cartoon faces. The only arena with a dedicated lip-sync board is OpenArt Arena. It puts the ByteDance Seedance family on top (Seedance 2.5 first), but singing is just one of four equally weighted parts of that score, and in a hands-on test Seedance re-voices your audio instead of syncing to it. Academic Sync-C numbers come from talking-head datasets such as HDTF, CelebV-HQ and EMTD, not singing sets. The numbers disagree across papers, and Sync-C is known to reward exaggerated mouth motion.

### Cited Findings
**Arena and leaderboard data**
- OpenArt Arena Lip Sync board, current snapshot: Seedance 2.5 scores 1,123, Seedance 2.0 1,060, Seedance 2.0 Mini 1,054, MiniMax H3 1,000 and Wan 3.0 923. OmniHuman, Kling Avatar, Sync and Hedra do not appear in the top five. — [OpenArt Arena](https://openart.ai/arena); [OpenArt blog: Lip Sync Ranking](https://openart.ai/blog/openart-arena-lip-sync-ranking/)
- The scores have moved over time. Launch coverage had Seedance 2.5 at 1,063 and Seedance 2.0 at 1,000, while the later snapshot shows 1,123. — [VentureBeat on OpenArt Arena](https://venturebeat.com/orchestration/whats-the-best-ai-model-for-graphic-design-video-ads-lip-sync-and-more-openarts-new-arena-offers-leaderboards-for-different-media-jobs)
- The OpenArt lip-sync composite weights talking, multi-character, multilingual and singing equally (17.5% each). The composite alone does not show which model leads on singing. A third-party mirror lists a per-criterion singing score for Seedance 2.0 of 1,012, with a wide confidence interval. No per-criterion singing score was found for Seedance 2.5. — [OpenArt blog](https://openart.ai/blog/openart-arena-lip-sync-ranking/); [Oakgen arena mirror, labeled as a Sept 2026 snapshot](https://oakgen.ai/arena/video?category=lip-sync-video)
- Artificial Analysis does not appear to run a separate lip-sync board. Its Video Arena has text-to-video, image-to-video and video-editing pools, with splits for models that generate audio natively. — search summary of [videogen.io](https://videogen.io/best-ai-video-models) and [tryinfer leaderboards](https://tryinfer.com/leaderboards). This is secondary; I could not open artificialanalysis.ai itself.
- No Higgsfield arena or ranking for lip sync was found. Higgsfield's Lipsync Studio lists Wan 2.5 Speak and Speak Fast, Kling 2.6 Lipsync, Kling Avatars 2.0, Higgsfield Speak 2.0, Infinite Talk and Sync Lipsync 3, but it publishes no head-to-head results. — [Higgsfield help center](https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-lipsync-voiceover-and-aspect-ratios); [adtestbench Higgsfield guide](https://adtestbench.com/guides/higgsfield-lipsync/)

**Vendor technical reports**
- KlingAvatar 2.0 technical report (arXiv 2512.13313, Dec 2025): a 300-case benchmark split across Chinese speech, English speech and **singing**, scored by human GSB preference against HeyGen, Kling-Avatar v1 and OmniHuman-1.5. The authors claim it leads on lip-audio sync. In the extracted table, HeyGen is 1.26 overall / 1.39 face-lip sync and OmniHuman-1.5 is 1.94 overall / 1.08 face-lip sync, but the column alignment was garbled in extraction. The report gives no singing-only breakdown. This is a vendor self-evaluation. — [KlingAvatar 2.0 Technical Report](https://arxiv.org/html/2512.13313v1)
- Wan-S2V paper (arXiv 2508.18621, Aug 2025): its training and evaluation data cover solo speech, **singing**, and film/TV performances, and it uses Sync-C. Project-page Sync-C values are FantasyTalking 3.00, Hunyuan-Avatar 4.71 and Wan2.2-S2V-14B 4.51; the page has no OmniHuman row. The paper says Hunyuan-Avatar shows facial distortion and identity shift during large movements. — [Wan-S2V paper](https://arxiv.org/html/2508.18621); [Wan-S2V project page](https://humanaigc.github.io/wan-s2v-webpage/)

**Third-party academic comparisons**
- A third-party paper running the official Wan-S2V-14B checkpoint got Sync-C 6.41 on EMTD, against 4.71 for Hunyuan-Avatar. The setup differs from Wan's own, so the numbers are not comparable to the project page. — [TalkVerse paper, arXiv 2512.14938](https://arxiv.org/pdf/2512.14938)
- Kandinsky S2V 1.0 paper (arXiv 2610.19290, Oct 2026) reports HunyuanVideo-Avatar Sync-C 7.52 vs StableAvatar 3.12 on EMTD. It also has rows for InfiniteTalk (6.30 | 0.64 | 6.55 | 8.21 | 0.77 | 3.91 | 2.92) and Wan-S2V (7.30 | 0.66 | 6.55 | 8.60 | 0.65 | 4.18 | 3.09), but the column headers were missing from the snippet, so which value is Sync-C is unconfirmed. — [Kandinsky S2V 1.0](https://arxiv.org/pdf/2610.19290)
- On the OmniHuman dataset/benchmark (OHBench, arXiv 2604.18326), "InfiniteTalk achieves the best performance across most metrics." The snippet did not show the per-metric values. — [OmniHuman benchmark paper](https://arxiv.org/html/2604.18326v2)
- AnyTalker (arXiv 2511.23475) compares OmniHuman-1.5 in "Master Mode", accessed through the JiMeng platform, with InfiniteTalk. The values were not visible in the snippet. — [AnyTalker](https://arxiv.org/pdf/2511.23475)
- SkyReels-Audio used an internal benchmark that includes **anime/stylized portraits and singing audio**. It reported Sync-C for Hallo3 but not for the major current models. — [SkyReels-Audio](https://arxiv.org/pdf/2506.00830)

**Limits of the Sync-C metric**
- Sync-C can be gamed by exaggerating lip motion and often diverges from human judgment (cited in the Live Avatar paper). — [Live Avatar, arXiv 2512.04677](https://arxiv.org/pdf/2512.04677)
- Vendor accuracy percentages, such as Evolink's "96% lip-sync accuracy" for OmniHuman 1.5 and Freebeat's "~90%", have no published methodology. — [Z.Tools OmniHuman-1.5](https://z.tools/blog/omnihuman-1-5-avatar-video); [freebeat.ai](https://freebeat.ai/articles/7-best-ai-tools-for-making-pets-cartoons-and-characters-sing-in-2026)

### Inferences
- OpenArt's lip-sync board measures joint audio+video generation from prompts, where the model can also write the voice. It is not the creator's case of "sync to MY recording", so its winner (Seedance 2.5) is weak evidence for this pipeline (see Q2 on Seedance re-voicing).
- Among audio-driven models with academic numbers, InfiniteTalk, Wan-S2V and HunyuanVideo-Avatar cluster at the top on talking-head Sync-C, and StableAvatar trails. None of these numbers is singing-specific or cartoon-specific.
- The only vendor benchmark that explicitly includes singing (KlingAvatar 2.0) claims a lead over OmniHuman-1.5 and HeyGen, but it is self-reported.

### Gaps
- No public singing-only leaderboard, and no cartoon/stylized-face leaderboard, was found.
- Per-criterion OpenArt singing scores for Seedance 2.5, MiniMax H3 and Wan 3.0 were not retrievable (page fetch blocked).
- Exact Sync-C/Sync-D/FID/FVD tables, and any singing subsets in the Wan-S2V, OmniHuman-1.5 and InfiniteTalk papers, could not be verified because arxiv.org was blocked.
- No benchmark data was found for Sync lipsync-3, lipsync-2-pro, react-1, VEED Fabric, Creatify Aurora, MAGI-2, Veo or OmniHuman 2.0 on singing.

## Q2. Creator reviews and tests (2025-2026): best tools for singing, and failure modes

### Takeaway
There are no rigorous independent tests of singing lip sync on cartoon characters. What exists is vendor or affiliate content plus a few hands-on reports. They agree on four points:
- **Singing, and especially held notes and sustained vowels, is the hardest case for every engine.**
- Background music degrades sync.
- Long clips drift.
- Generative models that take an "audio reference" (Seedance) may re-sing your vocal instead of syncing to it.

No reviewer has convincingly shown that any model beats Sync for redrawing lips on existing video, and Sync's own docs are ambivalent about singing.

### Cited Findings
**Seedance 2.5 and audio references**
- In a hands-on test, Seedance 2.5 with a reference audio "re-voices" the line instead of using the supplied recording: "a new performance, not our file". It rejected the first request and cost many times more than dedicated lip-sync tools. — [Fuser: Best AI Lip Sync Tools (2026)](https://fuser.studio/articles/best-ai-lip-sync-tools)
- A guide for Seedance 2.0 says audio-only references are unreliable for singing and the model can re-sing with different lyrics. Its suggested workaround is a black-video reference with the exact vocal embedded, followed by a dedicated lip-sync pass. One guide says sync quality drops past about 10 s of reference audio. — search summary of [seedancetips.com](https://seedancetips.com/guides/seedance-lip-sync/) and [purposewithpresence.com](https://purposewithpresence.com/blog/seedance-reference-audio-not-working.html)

**Held notes and other failure modes**
- Singing is "the hardest case". Failures cluster on angled faces, fast speech and singing. — [pixverse blog](https://pixverse.ai/en/blog/best-ai-lip-sync-video-generators-2026) / [percify](https://percify.io/blog/ai-lip-sync-software-compared-what-holds-sync) (vendor content)
- Percify claims sustained vowels and held notes "are not what these models were trained on" and that results are "consistently poor across every engine we have run". This is a vendor claim with no methodology. — [Percify: AI Lip Sync Software Compared](https://percify.io/blog/ai-lip-sync-software-compared-what-holds-sync)
- Long held notes look unnatural if the mouth closes too early, so production checklists check held notes, breaths between lines and final syllables. — [clipbeat guide](https://clipbeat.app/blog/how-to-make-a-lip-sync-music-video-with-ai); [kaptured.ai](https://www.kaptured.ai/ai-music-videos/)
- Some video models miss bilabial closures (M/P/B) and F/V shapes entirely. — [aitoolsguidebook: lip sync mismatch](https://aitoolsguidebook.com/en/articles/ai-lip-sync-mismatch/)
- Drift on longer takes: one FAQ claims alignment holds only about 6-7 s per generation window (unverified). Another test found Kling 3.0 matched sync-3 on lip sync but "drifts at second 8". — [invideo FAQ](https://invideo.io/faq/why-does-ai-lip-sync-fail-or-drift-on-longer-video-clips/); [maxfusion test](https://maxfusion.ai/blog/ai-video-models-lip-sync-2026)

**Model-specific reports**
- Kling AI Avatar 2.0: in a hands-on tutorial, mouth movements "looked unnatural" in a musical clip, which the tester blamed on noisy music. A Japanese reviewer found the lips did not distort and sync held up. Another review says songs still need manual review. — [pikalabsai tutorial](https://pikalabsai.org/how-to-use-kling-avatar/); [note.com review](https://note.com/akiyoshisanbass/n/nc3f0ad54a1f7?hl=en); [media.io review](https://www.media.io/comparison/kling-ai-avatar.html)
- OmniHuman (earlier version): singing judged believable, with hair artifacts when the subject moves. Facial expressiveness "can sometimes fall flat on softer verses", and guitar finger motion did not match. — [DataCamp OmniHuman guide](https://www.datacamp.com/blog/omnihuman)
- OmniHuman-1.5 shows only modest lip-sync metric gains over 1.0, per a Z.Tools review. — [Z.Tools](https://z.tools/blog/omnihuman-1-5-avatar-video)
- InfiniteTalk: one dev.to author found the 480P model better than 720P, and **on a non-human test character the mouth did not move at all with the 720P build**. — [dev.to InfiniteTalk native ComfyUI](https://dev.to/ai-ksk/infinitetalk-native-in-comfyui-looping-a-talking-head-to-unlimited-length-2eh0)

**Detail preservation (teeth, beards)**
- Sync's own docs say lipsync-2-pro has "enhanced detail preservation for beards, teeth, and fine facial features". — [sync.so lipsync models docs](https://sync.so/docs/models/lipsync)
- The LatentSync paper (ByteDance) reports that MuseTalk thins beards ("the man's beard becomes sparse"). LatentSync is generally positioned as trading raw sync accuracy for visual fidelity. — [LatentSync paper](https://arxiv.org/pdf/2412.09262); [pixazo open-source roundup](https://www.pixazo.ai/blog/best-open-source-ai-lip-sync-models)

**Non-speech sounds**
- Non-speech vocalizations (laughs, sighs) are "often overlooked", and "state-of-the-art models trained only on speech typically perform poorly on NSVs". — [KeyFace paper, arXiv 2503.01715](https://arxiv.org/pdf/2503.01715)
- Commercial game-animation tools added explicit breath and laughter handling, which suggests generic lip-sync models do not handle these by default. — [Speech Graphics breath/laughter](https://www.speech-graphics.com/news/speech-graphics-now-animates-breath-and-laughter); [Oculus Lipsync laughter detection](https://developer.oculus.com/blog/tech-note-ovrlipsync-updates-laughter-detection-and-new-integration)

**Rankings in roundups**
- Roundups (mostly affiliate or vendor) generally rank sync-3 best for re-voicing existing footage. They prefer OmniHuman (premium) or Kling Avatar 2.0 (cheaper, "good with characters") for animating a still image. — [eachlabs best lip sync models 2026](https://www.eachlabs.ai/blog/best-ai-lip-sync-models-2026); [teamday Nov 2026](https://www.teamday.ai/blog/best-ai-avatar-models-2026); [morphic list](https://morphic.com/resources/list/best-ai-lip-sync-tools)
- Freebeat and Zoice top many "cartoon singing generator" lists, but those lists are self-published or affiliate content. — [freebeat.ai](https://freebeat.ai/articles/7-best-ai-tools-for-making-pets-cartoons-and-characters-sing-in-2026); [zoice.com](https://zoice.com/blog/best-ai-singing-cartoon-generator)

### Inferences
- The creator's audio is a hard case on three counts:
  - long held notes with vibrato are the hardest case for every engine;
  - coughs, inhales and burps are untrained non-speech sounds;
  - a stylized face adds risk on top.
- Expect any model to need either manual cleanup or segment-level regeneration on those moments.
- For "sync to MY exact vocal", audio-driven avatar models (OmniHuman, Kling Avatar, InfiniteTalk, Wan-S2V) or video-to-video lip-sync (Sync) are the right category. Joint audio-video generators such as Seedance 2.5 risk re-singing the vocal.
- The thick beard is a known artifact risk. Within Sync's line, lipsync-2-pro is the one explicitly tuned for beards and teeth, which may matter more here than sync-3's whole-shot architecture. This is untested on this character.

### Gaps
- No Reddit or YouTube creator writeups surfaced in search with concrete singing-cartoon tool comparisons.
- No test was found that specifically measures vibrato, cough, burp or inhale handling in any of these models.
- No found test compares sync-3 against lipsync-2-pro on singing.

## Q3. Which models explicitly claim singing support or show singing demos?

### Takeaway
Explicit singing claims exist for OmniHuman (v1 paper; v2.0 product pages), KlingAvatar 2.0 (singing in its benchmark), Wan-S2V (singing in its training and evaluation data), InfiniteTalk (vendor pages), Creatify Aurora, HeyGen Avatar IV (song audio upload) and Hedra (singing showcases). Two notable negatives come from Scenario's docs: **Sync-3 is "designed for speech, not singing"**, and **OmniHuman 1.5 "is not designed for singing", with OmniHuman 2 recommended for songs**. Sync's own docs, by contrast, still recommend its models for song jobs.

### Cited Findings
**Sync (sync.so)**
- Scenario's help article says "Sync-3 is designed for speech, not singing. Musical content will result in generic rather than phoneme-accurate movements." — [Scenario: Sync-3 Lipsync essentials](https://help.scenario.com/en/articles/sync-3-lipsync-the-essentials/)
- Sync's own docs conflict with that: "For the best quality, start with sync-3; for most standard song-lip-sync jobs, lipsync-2 is a good default." They also advise isolating vocals because instrumentals can interfere. — [sync.so lipsync models](https://sync.so/docs/models/lipsync); [sync.so improving quality](https://sync.so/docs/compatibility-and-tips/improving-lip-sync-quality)
- Sync react-1 is a speech and performance-editing model with six emotion presets and lips/face/head modes. Input audio is capped at **15 s** and pricing is about $10/min. No music-video use cases were found. — [docs.sync.so react](https://docs.sync.so/models/react); [vp-land](https://newsletter.vp-land.com/p/sync-launches-react-1-for-performance-editing)

**OmniHuman (ByteDance)**
- OmniHuman 1.5 "can handle a wide range of speech, but it is not designed for singing or other non-verbal sounds"; OmniHuman 2 "does sing". — [Scenario: OmniHuman essentials](https://help.scenario.com/articles/5697745955-omnihuman-lip-sync-the-essentials). This contradicts the OmniHuman-1 paper, which "supports both talking and singing" ([arXiv 2502.01061](https://arxiv.org/pdf/2502.01061)), and the KADR review of 1.5 ([kadr-ai.ru](https://kadr-ai.ru/en/blog/omnihuman-review)).
- OmniHuman 2.0 reportedly launched through BytePlus on **Oct 15, 2026**. It takes one image plus audio, produces talking or singing video at 720p up to about 5 min, and handles multiple people. These are aggregator sources; no official ByteDance announcement was found. — [morphic OmniHuman 2](https://morphic.com/resources/models/omnihuman-2); [Artlist OmniHuman](https://artlist.io/ai/models/omnihuman); [Atlas Cloud](https://www.atlascloud.ai/models/avatar-omni-human-2.0)

**Other models**
- KlingAvatar 2.0's evaluation set includes 100 singing samples. The fal guide claims "precise sync in singing" but gives no data. — [KlingAvatar 2.0 report](https://arxiv.org/html/2512.13313v1); [fal Kling Avatar v2 vs v1](https://fal.ai/learn/devs/kling-avatar-v2-vs-v1-evolution-ai-powered-avatar-generation)
- Wan-S2V says prior methods do well "primarily involving speech and singing", and its own data includes singing. — [Wan-S2V](https://arxiv.org/html/2508.18621)
- InfiniteTalk: vendor pages advertise singing, and one hobbyist ran a cartoon singing test reporting lips "fully rewritten" to the new audio, with no quantitative assessment. — [infinitetalk.org talking/singing](https://infinitetalk.org/talking-singing)
- Creatify Aurora is described as a "speaking or singing" avatar model, priced at $0.07/s (480p) and $0.14/s (720p). Its benchmarks are all Creatify's own. — [fal best avatar models](https://fal.ai/explore/best-avatar-models); [teamday](https://www.teamday.ai/blog/best-ai-avatar-models-2026)
- VEED Fabric 1.0 is positioned as a talking model ($0.08/s at 480p, $0.15/s at 720p). No explicit singing claim was found. — [fal best avatar models](https://fal.ai/explore/best-avatar-models); [teamday](https://www.teamday.ai/blog/best-ai-avatar-models-2026)
- HeyGen Avatar IV reportedly accepts uploaded song audio. Hedra "showcases singing characters" with no test data. — [elser.ai anime music videos](https://www.elser.ai/blog/best-ai-video-generators-lip-sync-anime-music-videos-2026); [plisio Hedra](https://plisio.net/ai/hedra)
- Seedance 2.5: vendors claim you can upload a song as an audio reference, but the hands-on test showed re-voicing (see Q2). — [soundverse](https://www.soundverse.ai/blog/article/ai-lip-sync-reels-and-character-replacement-with-seedance-2-5); [Fuser](https://fuser.studio/articles/best-ai-lip-sync-tools)

### Inferences
- If Scenario's characterization of Sync-3 is accurate, the creator's current tool is not optimized for singing. That makes OmniHuman 2.0, which claims singing, or Kling Avatar 2.0, which has singing in its evaluation, plausible "even better" candidates for the singing passages. This is unverified on a stylized 3D face.
- The OmniHuman 1.5 vs 2.0 singing distinction matters. If routing through an aggregator, make sure it is serving 2.0.

### Gaps
- There is no official Sync statement on singing for sync-3 beyond the docs' song recommendation.
- No official OmniHuman 2.0 technical report or benchmark was found.
- No singing claims or demos were found for MiniMax, MAGI-2 or Veo in this search.

## Q4. Which models handle non-photoreal 3D cartoon faces without breaking style?

### Takeaway
Stylized and cartoon support is claimed by Sync (sync-3, "zero-shot" stylized 3D), OmniHuman (paper: stylized humanoid and 2D cartoon, anthropomorphic), Kling Avatar 2.0 (humans, animals, cartoons), Hedra Character-3, HeyGen Avatar IV (2D, 3D and non-human), and VEED Fabric (illustrated and non-human). Evidence is vendor or anecdotal only. The one concrete negative report is InfiniteTalk 720P failing to move the mouth on a non-human character.

### Cited Findings
- Sync-3 works with stylized characters and 3D avatars and accepts anime and illustration input; Sync markets "zero-shot lip sync for stylized 3D AI characters". — [Scenario Sync-3](https://help.scenario.com/en/articles/sync-3-lipsync-the-essentials/); [ai.sync.so stylized 3D](https://ai.sync.so/platform-zero-shot-lip-sync-stylized-3d-characters)
- OmniHuman-1 paper: "compatible with stylized humanoid and 2D cartoon characters, and can even animate non-human images in an anthropomorphic manner." — [OmniHuman-1, arXiv 2502.01061](https://arxiv.org/pdf/2502.01061)
- An older anime test (likely OmniHuman 1.0) reported the character "lip-synced perfectly" with natural gestures, though "may not have perfectly matched every word". — [bizrescuepro review](https://bizrescuepro.com/unlocking-the-power-of-bytedance-omnihuman/)
- Kling Avatar v2 works across humans, animals and cartoons; v1 was limited mostly to realistic faces. — [fal Kling Avatar v2 vs v1](https://fal.ai/learn/devs/kling-avatar-v2-vs-v1-evolution-ai-powered-avatar-generation)
- Hedra Character-3 works on illustrations, cartoons and non-human faces, and reviewers credit it with the best raw lip-sync precision. HeyGen Avatar IV is positioned for "stylized characters, 2D art, 3D characters, and non-human faces" and credited with better expressiveness. These are affiliate-style roundups. — [morphed Hedra alternatives](https://morphed.app/blog/hedra-alternatives); [guptadeepak](https://guptadeepak.com/tools/top-5-ai-avatar-generators-2026/); [plisio Hedra](https://plisio.net/ai/hedra)
- HeyGen: one source says Avatar V is best for real people while Avatar IV is better for virtual, 2D, 3D and non-human characters. — search summary of [guptadeepak](https://guptadeepak.com/tools/top-5-ai-avatar-generators-2026/)
- VEED Fabric reportedly handles non-human subjects (animals, illustrated characters) "better than most platforms". — [teamday](https://www.teamday.ai/blog/best-ai-avatar-models-2026)
- InfiniteTalk 720P: the mouth did not move at all on a non-human character, while 480P worked better. — [dev.to](https://dev.to/ai-ksk/infinitetalk-native-in-comfyui-looping-a-talking-head-to-unlimited-length-2eh0)
- Seedance 2.0 and 2.5 on Dreamina do not accept reference images or videos with real human faces. This is irrelevant for a cartoon, but it shows the platform's moderation can reject inputs; Fuser's first request was rejected. — [Fuser](https://fuser.studio/articles/best-ai-lip-sync-tools)

### Inferences
- A Pixar-like 3D humanoid with a human mouth structure is the easiest kind of "cartoon" for these models. It is closer to "stylized humanoid" than to non-human, so the claimed stylized support likely applies.
- The main style risks are:
  - image-to-video avatar models re-rendering the whole frame, which can make texture or identity drift away from the source render;
  - beard and teeth artifacts in mouth-inpainting models.
- Video-to-video lip-sync such as Sync preserves the rest of the frame by design.

### Gaps
- No side-by-side test of stylized 3D characters across models was found.
- No published metric for style preservation on cartoon inputs was found.

## Q5. Tips that measurably improve singing lip sync

### Takeaway
The most consistently recommended fix, from Sync's own docs and several vendors, is to drive lip sync with an **isolated, dry lead-vocal stem** and lay the full mix back in during the edit. Other recommended practices:
- frontal or near-frontal faces at adequate resolution;
- short segments, around 10 s or less, to limit drift;
- the lower-resolution build for InfiniteTalk on non-human characters.

None of these has a published quantitative effect size.

### Cited Findings
**Audio input**
- Sync docs: isolate and upload only the vocals track, because instrumentals can interfere. Background music, crowd noise and overlapping voices degrade accuracy. — [sync.so improving quality](https://sync.so/docs/compatibility-and-tips/improving-lip-sync-quality); [sync.so models](https://sync.so/docs/models/lipsync)
- Print the lead vocal dry, with no reverb or delay tails, doubles or harmonies. Split stems from a WAV master rather than an MP3. Drive the animation with the stem, then replace it with the mastered mix in the editor. — search summary of [flyu.ai](https://flyu.ai/blog/ai-singer-music-video), [clipbeat](https://clipbeat.app/blog/how-to-make-a-lip-sync-music-video-with-ai) and [soundverse stems](https://www.soundverse.ai/blog/article/ai-video-tools-sync-visuals-audio-stems)
- "A clean vocal stem syncs far better than a full mix" (Soundverse, vendor; 15 s limit). — [soundverse](https://www.soundverse.ai/blog/article/ai-video-tools-sync-visuals-audio-stems)
- Kling Avatar 2.0 musical clips looked unnatural because of noisy music; keeping musical content simple helps. Clean audio with no music under the vocals is also recommended for OmniHuman. — [pikalabsai](https://pikalabsai.org/how-to-use-kling-avatar/); [Scenario OmniHuman](https://help.scenario.com/articles/5697745955-omnihuman-lip-sync-the-essentials)

**Video input and framing**
- Frontal or near-frontal angles work best for lipsync-2 and 2-pro. 1080p is recommended, up to 4K. sync-3 handles face regions up to 350×350 px without degradation and supports profiles. Static frames cannot produce good lip movement, so the source video needs mouth motion. — [sync.so improving quality](https://sync.so/docs/compatibility-and-tips/improving-lip-sync-quality)

**Segment length and drift**
- Keep performance shots short and use close-ups. One source recommends Seedance audio references of about 10 s or less. One FAQ claims a 6-7 s alignment window (unverified). — [clipbeat](https://clipbeat.app/blog/how-to-make-a-lip-sync-music-video-with-ai); [seedancetips](https://seedancetips.com/guides/seedance-lip-sync/); [invideo FAQ](https://invideo.io/faq/why-does-ai-lip-sync-fail-or-drift-on-longer-video-clips/)
- Some drift is attributed to frame-rate mismatches and audio processing rather than the model. — [aitoolsguidebook drift fix](https://aitoolsguidebook.com/en/articles/ai-video-talking-head-lip-sync-off/)

**Model-specific settings**
- InfiniteTalk: the 480P model outperformed 720P in one author's tests, including on a non-human character. — [dev.to](https://dev.to/ai-ksk/infinitetalk-native-in-comfyui-looping-a-talking-head-to-unlimited-length-2eh0)
- lipsync-2-pro is recommended for long-form content because its diffusion super-resolution handles chunk transitions more gracefully. It is also the choice for beards and teeth. — [sync.so models](https://sync.so/docs/models/lipsync)

### Inferences
- For this creator, the highest-value, zero-cost change is to feed the separated, dry vocal stem to whichever model is used, rather than a mix with backing music, and to re-attach the full mix in the edit.
- Non-speech sounds are likely to be animated as generic mouth movement or ignored. Consider leaving coughs, burps and inhales in the stem; they are audible mouth events, and the models will at least open or move the mouth. If a cough comes out mangled, hand-patch or re-generate just that segment. This is an untested inference.
- 10-20 s clips sit right at the drift threshold reported for several models. Generating in two segments split at a breath may reduce drift on held notes.

### Gaps
- No source quantifies the Sync-C or human-preference gain from stem separation.
- No source tests 25 fps against other frame rates for singing lip sync. The 25 fps convention is common in academic talking-head models (HDTF-style datasets), but I found no citation tying it to singing quality in these products.
- No guidance was found on optimal face size for cartoon heads, beyond sync-3's 350×350 px figure.
