# Access and pricing of audio-driven lip-sync / talking-avatar video models (late November 2026)

Scope: where each audio-driven model (image + audio -> video that plays the audio) and lip-sync model (video + audio -> re-lipped video) can be used, its price per second / per 15 s clip, resolution tier, max length and 9:16 support. Reference clip throughout: 15 s, 9:16, cartoon character singing to the creator's untouched audio.

Method note: Higgsfield, Artlist and Runway numbers marked "[live tool, 2026-11-26]" come from read-only calls made in this session against the creator's own connected accounts (Higgsfield `models_explore` + `estimate_video_cost` quotes using media ids 493e4415... image, 6fee1ed7... 12.7 s audio, f736bdcb... 15.7 s video; Artlist `list_models`/`get_model_config`/`get_balance`; Runway `whoami` and the `generate_talking_video` tool description). No generation was submitted, no credits were spent. Web pages could not be fetched (DNS blocked for teamday.ai, litellm.ai, stork.ai), so all web prices below come from search-result snippets and should be re-checked on the live pricing page before committing. Most web prices are from Oct-Nov 2026 sources unless flagged.

## 1. Which models are available where (Higgsfield, Artlist, Runway, aggregators, vendors)?

### Takeaway
The creator's three connected accounts already expose several one-step audio-driven options: Higgsfield has Wan 2.7 (audio_references), Higgsfield Intone (a new talking-head model), MAGI-2, Seedance 2.0 and Sync Lipsync 3. Runway has a "talking video" tool that takes an audio clip at about 1 credit per 3 s. Artlist lists OmniHuman 1.5/2.0, HeyGen Avatar 4, VEED Fabric, Creatify Aurora and Sync lipsync v2-pro/v3, but the account has no AI credits. Aggregators (fal, Replicate, WaveSpeed, Kie.ai, PoYo, Segmind, Runware) carry OmniHuman, Kling Avatar 2.0, InfiniteTalk, Wan S2V, LatentSync and the Sync models.

### Cited Findings
**Higgsfield (creator's account, Ultra plan, 1,348.56 credits) [live tool, 2026-11-26]**
- Searching the Higgsfield video catalog for "lipsync", "sync", "talking avatar audio", "avatar" and "omnihuman" returned these audio-capable models: `wan2_7` (Wan 2.7; roles start_image, end_image, audio_references; 2-15 s; 720p/1080p; 9:16 supported), `intone` (Higgsfield Intone, talking-head/lip-sync from 1-2 character images + 1-6 voice recordings totalling 2-30 s; output = voice length + 2.5 s, 4-30 s; 480p/720p/1080p; 9:16 supported), `magi_2` (MAGI-2; audio_references up to 5 clips, 2-30 s each; 4-30 s; 1080p only; 9:16 supported), `seedance_2_0` (audio_references 2-15 s, need an image/video ref; 4-15 s; 480p-4K; 9:16; tagged `supports_unlim`), `sync_so` (Sync Lipsync 3; input_video + input_audio; sync_mode bounce/loop/cut_off/silence/remap; segments; active-speaker detection) and `grok_video_v15` (audio_references, max 1, needs an image ref). — Higgsfield MCP `models_explore` [live tool]
- Not found in the Higgsfield catalog: OmniHuman, Kling AI Avatar, InfiniteTalk, Hedra, HeyGen, Fabric, Aurora. The "omnihuman" search returned only an unrelated 3D-body model. — Higgsfield MCP `models_explore` [live tool]
- The Higgsfield GPU-rental catalog lists only MiniMax H3, Wan 2.2 T2V A14B, LTX Video and Wan 2.1 I2V 480P. It has no InfiniteTalk, Wan-S2V or LatentSync, though the tool says users can add their own Hugging Face models. — Higgsfield MCP `gpu_list_models` [live tool]

**Artlist (creator's account) [live tool, 2026-11-26]**
- The plan "doesn't include AI credits": 1 free image generation and **0 free video generations** remain. Generating needs an AI-enabled Artlist plan. — Artlist MCP `get_balance` [live tool]
- Relevant video models listed: Omnihuman-v1.5 (image-to-video, audio_url, 720p/1080p, flagged freeGeneration), OmniHuman 2.0 (720p, aspect "auto" only, optional generate_audio), HeyGen Avatar 4 (360p/480p/540p/720p/1080p, aspect 16:9/9:16/1:1, talking_style stable/expressive, flagged freeGeneration), Fabric 1.0 (VEED; 480p/720p, premium/fast), Creatify Aurora Avatar (480p, 720p), Sync Lipsync v2 Pro (video-to-video), Lipsync v3 (video-to-video and image-to-video variants), plus Seedance 2.5 R2V with audio (480p-4K) and Seedance 2.5 Flash R2V with audio. — Artlist MCP `list_models` / `get_model_config` [live tool]
- Artlist would not quote a credit price without an uploaded image/video asset (`get_generation_cost` needs `input: {assetId}`), so no Artlist credit quotes were obtained. Getting one would mean uploading files, which this read-only pass did not do. — Artlist MCP `get_generation_cost` [live tool]

**Runway (creator's workspace: 5,672 credits = 158 plan + 5,514 purchased) [live tool, 2026-11-26]**
- Available video models include `act-two`, `seedance-2.5`, `seedance-2.5-flash`, `seedance-2`, `kling-3-motion-control`, `wan3`, `wan3-prime`, `hailuo-3`, `minimax-h3-*`, `gemini-omni-*` and others. — Runway MCP `whoami` [live tool]
- Runway's `generate_talking_video` tool animates "any portrait or character image (photo, illustration, 3D, animal)" with "lip-synced mouth, natural head motion and expressions" from an existing `audio` clip up to 300 s. The output is "as long as the speech". Its stated cost is "about 1 credit per 3 seconds of video", and "a 30-second audio clip [costs] about 10". The tool description does not name the underlying model. It also notes that `seedance-2.5` in `generate_video` accepts `referenceAudio`. — Runway MCP tool description [live tool]
- Act-Two (performance-driven: driving video -> character, not audio-driven) costs 5 credits/s and requires Standard or higher. — [eesel.ai Runway pricing 2026](https://eesel.ai/blog/runway-ai-pricing); [dupple.com](https://dupple.com/learn/runway-pricing)

**Aggregators and vendors (web)**
- fal.ai: OmniHuman 1.5, OmniHuman v2, Kling AI Avatar v2 standard/pro, Wan 2.6 I2V, LatentSync. — [fal OmniHuman v1.5](https://fal.ai/models/fal-ai/bytedance/omnihuman/v1.5); [fal Kling Avatar v2 std](https://fal.ai/models/fal-ai/kling-video/ai-avatar/v2/standard); [fal Wan 2.6 I2V](https://fal.ai/models/wan/v2.6/image-to-video)
- WaveSpeed: InfiniteTalk (image-to-video and video-to-video), Wan 2.2 Speech-to-Video. — [WaveSpeed InfiniteTalk](https://wavespeed.ai/models/wavespeed-ai/infinitetalk); [WaveSpeed Wan 2.2 S2V](https://wavespeed.ai/models/wavespeed-ai/wan-2.2/speech-to-video)
- Kie.ai: InfiniteTalk, Kling AI Avatar 2.0, OmniHuman 1.5/2.0. — [Kie InfiniteTalk](https://kie.ai/infinitalk); [Kie Kling Avatar](https://kie.ai/kling-ai-avatar); [Kie pricing](https://kie.ai/pricing)
- Replicate: OmniHuman 1.5, Kling Avatar, wan-2.2-s2v (snippet-level). — search snippet via [autohustle.me](https://autohustle.me/blog/audio-only-reel-to-talking-avatar) / [stork.ai](https://www.stork.ai/blog/talking-head-api-pricing-2026)
- Kling's official API lists Avatar std/pro. — [Kling API pricing doc](https://kling.ai/document-api/pricing/base/video.md)
- PoYo, Segmind, Runware and Picsart also resell Kling Avatar 2.0. — [PoYo](https://poyo.ai/models/kling-avatar-2-0); [Segmind](https://www.segmind.com/models/kling-v2-standard-avatar/pricing); [Runware](https://runware.ai/models/klingai-avatar-2.0-pro); [Picsart](https://picsart.com/api-platform/models/kling-avatar/pricing)
- Hedra's API hosts Character-3 plus third-party models (heygen-photo-avatar-4, VEED Fabric, Kling). — [adtestbench Hedra pricing](https://adtestbench.com/tools/hedra/pricing/); [hedra.com Kling](https://www.hedra.com/models/kling-ai)
- sync.so: lipsync-2-pro, sync-3 (the "lipsync-3" flagship), react-1. — [sync.so billing docs](https://sync.so/docs/product/billing); [sync.so React docs](https://sync.so/docs/models/react)
- Wan 2.7 I2V on Alibaba Model Studio takes a `driving_audio` parameter: "the model uses that audio to time lip movement and actions". Model ID wan2.7-i2v-2026-04-25. — [Alibaba Model Studio Wan 2.7 I2V guide](https://help.aliyun.com/en/model-studio/wan-image-to-video-guide); [ComfyUI Wan2.7 I2V workflow](https://comfy.org/zh/workflows/api_wan2_7_i2v-a4e8aec9d618/)

### Inferences
- Wan 2.7's `audio_references` role on Higgsfield almost certainly maps to Alibaba's `driving_audio`, which makes it a true one-step audio-driven model. Whether the output plays the audio unchanged, and is not re-timed or remixed, has to be checked on one test clip.
- Higgsfield Intone is purpose-built for "voice recordings -> lip-synced talking head", so it is the closest Higgsfield-native one-step equivalent of OmniHuman/Kling Avatar. It requires "one person with a readable front face", which may or may not accept a 3D cartoon.
- Runway's talking-video tool accepts illustrations and 3D characters, takes the creator's audio and is quoted at about 1 credit per 3 s. On paper it is the cheapest one-step route available on an account that already holds credits.

### Gaps
- Not checked: VEED app, Creatify app, Captions, HeyGen app plans, CapCut/Dreamina in-app avatar (OmniHuman) pricing, and MiniMax/Hailuo "avatar" products. No reliable price surfaced in search.
- Which model powers Runway `generate_talking_video`, and whether it honours 9:16 (it likely follows the input image's aspect ratio). Not verified.
- Artlist credit quotes (they need uploaded assets) and the price of an AI-enabled Artlist plan.

## 2. Per-clip price, resolution, max length and 9:16 support (15 s clip)

### Takeaway
Cheapest one-step options for a 15 s clip: Runway talking video at about 5 Runway credits (about $0.05-0.12, using credits already held), then Kie.ai InfiniteTalk 480p (about $0.23), Hedra Character-3 540p (about $0.38), and Higgsfield Wan 2.7 720p at 22.5 credits (about $0.75-1.10). That is roughly 4-6x cheaper than the current 97-136 credit clips. Kling Avatar 2.0 Standard is about $0.53-0.84 on aggregators. OmniHuman 1.5 ($2.03-2.40) and VEED Fabric ($2.25+) are the expensive end.

### Cited Findings
**Higgsfield live quotes, 9:16 [live tool, 2026-11-26]** (USD uses $0.033-0.05 per credit; see Q3)

| Model (id) | Type | Setting | Quote | Credits/s | Max length |
|---|---|---|---|---|---|
| Wan 2.7 (`wan2_7`) | image+audio -> video | 720p, 15 s | **22.5 cr** | 1.5 | 15 s |
| Wan 2.7 | same | 1080p, 15 s | **37.5 cr** | 2.5 | 15 s |
| MAGI-2 (`magi_2`) | image+audio refs | 1080p only, 15 s | **37.5 cr** | 2.5 | 30 s |
| Seedance 2.0 (`seedance_2_0`) | image+audio refs | 480p, 15 s | **45 cr** | 3.0 | 15 s (audio ref ≤15 s) |
| Higgsfield Intone (`intone`) | character image + voice recordings | 480p, 12.7 s audio (≈15.2 s out) | **48 cr** | ≈3.2/s out (3.8/s audio) | 30 s |
| Intone | same | 720p | **112 cr** | ≈7.4/s out | 30 s |
| Intone | same | 1080p | **256 cr** | ≈16.8/s out | 30 s |
| Sync Lipsync 3 (`sync_so`) | video+audio -> video (2nd step) | 15.7 s video + 12.7 s audio | **47.16 cr** | 3.0/s of video (3.7/s of audio) | n/a |

— all from Higgsfield MCP `estimate_video_cost` [live tool]. The creator's reference figures (Seedance 2.5 at 7 cr/s at 720p, so 15 s ≈ 105 cr) were not re-quoted.

**Runway [live tool + web]**
- Talking video from image + audio: "about 1 credit per 3 seconds of video", so a 15 s clip ≈ 5 credits. Max 300 s. Accepts illustration/3D characters. — Runway MCP tool description [live tool]
- Act-Two: 5 cr/s, so 15 s = 75 credits. Needs a driving performance video, so it is not audio-driven. — [eesel.ai](https://eesel.ai/blog/runway-ai-pricing)

**Web prices (USD), converted to a 15 s clip**

| Model | Platform | $/s (tier) | 15 s clip | Source / note |
|---|---|---|---|---|
| OmniHuman 1.5 | fal | $0.16 | $2.40 | [fal model page](https://fal.ai/models/fal-ai/bytedance/omnihuman/v1.5) |
| OmniHuman 1.5 | Replicate | $0.16 | $2.40 | snippet via [autohustle.me](https://autohustle.me/blog/audio-only-reel-to-talking-avatar) |
| OmniHuman 1.5 | Kie.ai | from $0.135 | $2.03 | [Kie pricing](https://kie.ai/pricing) |
| OmniHuman 2.0 | fal | $0.105 | $1.58 | aggregator snippet ([litellm fal list](https://models.litellm.ai/providers/fal_ai)); unverified on fal |
| OmniHuman 2.0 | Kie.ai | from $0.07 | $1.05 | [Kie pricing](https://kie.ai/pricing) |
| Kling AI Avatar 2.0 Std (720p) | Kling official API | $0.056 | $0.84 | [Kling API doc](https://kling.ai/document-api/pricing/base/video.md) |
| Kling AI Avatar 2.0 Pro (1080p) | Kling official API | $0.112 | $1.68 | same |
| Kling Avatar v2 Std / Pro | fal | $0.0562 / $0.115 | $0.84 / $1.73 | [fal](https://fal.ai/models/fal-ai/kling-video/ai-avatar/v2/standard); [fal pro](https://fal.ai/models/fal-ai/kling-video/ai-avatar/v2/pro) |
| Kling Avatar 2.0 Std / Pro | Kie.ai | $0.04 / $0.08 (one snippet: $0.0505 / $0.101) | $0.60 / $1.20 | [Kie Kling Avatar](https://kie.ai/kling-ai-avatar), conflicting figures; max 15 s per generation |
| Kling Avatar 2.0 Std / Pro | PoYo | $0.035 / $0.07 | $0.53 / $1.05 | [PoYo](https://poyo.ai/models/kling-avatar-2-0); billed on audio length rounded up |
| InfiniteTalk 480p / 720p | WaveSpeed | $0.15 per 5 s (480p, implied) / $0.30 per 5 s = $0.06/s (720p) | $0.45 / $0.90 | [WaveSpeed docs](https://wavespeed.ai/docs/docs-api/wavespeed-ai/infinitetalk); 3 s minimum, 600 s cap. Another snippet says "$0.015/s", which conflicts |
| InfiniteTalk 480p / 720p | Kie.ai | $0.015 / $0.06 | **$0.23** / $0.90 | [Kie InfiniteTalk](https://kie.ai/infinitalk); up to 15 s per generation |
| Wan 2.2 S2V 480p / 720p | WaveSpeed | $0.15 / $0.30 per 5 s | $0.45 / $0.90 | [WaveSpeed Wan 2.2 S2V docs](https://wavespeed.ai/docs/docs-api/wavespeed-ai/wan-2.2-speech-to-video); max 10 min |
| Wan 2.2 S2V | Replicate | $0.02 (unverified) | $0.30 | comparison snippet; model match unclear |
| Wan 2.6 I2V 720p / 1080p | fal | $0.10 / $0.15 | $1.50 / $2.25 | [fal Wan 2.6](https://fal.ai/models/wan/v2.6/image-to-video); audio-driven input not confirmed |
| Wan 2.6 Flash w/ audio 720p / 1080p | various | $0.05 / $0.075 | $0.75 / $1.13 | [gate.ai](https://gate.ai/blog/wan-2-6-i2v-flash-alibaba-specs-pricing-api-use-cases); conflicting sources |
| Wan 2.7 | one comparison | $0.10 flat | $1.50 | [developersdigest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026), Oct 2026 |
| Hedra Character-3 540p / 720p / 1080p | Hedra API | $0.025 / $0.05 / $0.0625 | **$0.38** / $0.75 / $0.94 | [adtestbench](https://adtestbench.com/tools/hedra/pricing/); [costperclip](https://costperclip.com/cheapest-ai-avatar-video-generator); third-party |
| HeyGen Avatar IV (photo avatar) | HeyGen API | $2.31/min ≈ $0.0385 | $0.58 | snippet; conflicts with Hedra resale "10¢/s" ($1.50) and Kazoomix "$0.29/s" ([kazoomix](https://kazoomix.com/blog/photo-to-talking-avatar-ai)) |
| VEED Fabric 1.0 720p | VEED | $0.15 | $2.25 | [VEED lipsync API page](https://www.veed.io/learn/best-lipsync-api); Hedra resale $0.2143 (720p) / $0.1071 (480p) |
| Creatify Aurora 720p / 480p | various | $0.14 / $0.07 | $2.10 / $1.05 | [VEED page](https://www.veed.io/learn/best-lipsync-api); [novoads](https://novoads.ai/en/blog/hedra-pricing) |
| Sync lipsync-2-pro | sync.so | $0.067-0.083 (plan-dependent) | $1.00-1.25 | [sync.so billing](https://sync.so/docs/product/billing); plus subscription (Hobbyist $5/mo, Creator $19/mo) |
| Sync sync-3 ("lipsync-3") | sync.so | $0.107-0.133 | $1.60-2.00 | [sync.so billing](https://sync.so/docs/product/billing) |
| Sync react-1 | sync.so | $0.133-0.167 | $2.00-2.50 | [sync.so React docs](https://sync.so/docs/models/react); Creator plan and above |
| (conflict) all Sync models | sync.so landing | "$0.05 per second" | $0.75 | [lp.sync.so/pricing](https://lp.sync.so/pricing); conflicts with docs |
| LatentSync (video+audio) | fal | $0.20 per clip ≤40 s, then $0.005/s | $0.20 | snippet via [nodetool](https://nodetool.ai/blog/ai-voiceover-and-lip-sync); needs a base video |
| MuseTalk | none found | n/a | n/a | real-time on GPU; self-host only |

### Inferences
- **Total cost per 15 s clip, cheapest first (one-step, plays the original audio):**
  1. Runway talking video: ≈5 credits ≈ $0.05-0.12 (from credits already held; cost is the tool's own estimate, not a quote).
  2. Kie.ai InfiniteTalk 480p: ≈$0.23.
  3. Hedra Character-3 540p: ≈$0.38 (plus a Hedra subscription).
  4. Kling Avatar 2.0 Std via PoYo/Kie: ≈$0.53-0.60; official API/fal ≈$0.84.
  5. Higgsfield Wan 2.7 720p: 22.5 cr ≈ $0.75-1.13; 1080p 37.5 cr ≈ $1.24-1.88.
  6. Higgsfield MAGI-2 1080p: 37.5 cr. Higgsfield Seedance 2.0 480p: 45 cr. Higgsfield Intone 480p: 48 cr.
- **Two-step (base video + Sync Lipsync 3 on Higgsfield):** e.g. Wan 2.7 720p silent/base (≈22.5) + Sync 3 (≈45-47) ≈ 68-70 cr. That is still cheaper than today's 97-136 cr but dearer than any one-step option. LatentSync on fal ($0.20 per clip) is the cheapest lip-sync second step if a cheap base video exists.
- Within Higgsfield alone, Wan 2.7 at 720p (22.5 cr) is about 4-6x cheaper than the current 97-136 cr workflow, provided its lip sync on a singing cartoon is acceptable.
- Higgsfield Intone at 720p/1080p (112/256 cr) is more expensive than the current workflow and only competitive at 480p.

### Gaps
- No live quote for Seedance 2.0 at 720p or Grok Video 1.5 with audio on Higgsfield. No live Runway quote for Seedance 2.5 with `referenceAudio`.
- Whether Kie/WaveSpeed/Kling Avatar accept 9:16 input natively. These models generally follow the input image's aspect ratio, but that was not verified from a primary page.
- Singing-specific lip-sync quality is not established for any model by price sources. Wan-S2V was trained on talking and singing footage ([Wan-S2V paper](https://arxiv.org/html/2508.18621v1)); for Wan 2.7, singing is plausible but not confirmed.
- MiniMax/Hailuo avatar pricing was not found.

## 3. What a Higgsfield (and Runway) credit costs in USD; free or unlimited options

### Takeaway
A Higgsfield credit costs roughly $0.033-0.05 (Ultra: $129/mo for 3,000 credits ≈ $0.043; $99/mo annual ≈ $0.033; top-ups reportedly ≈ $0.05). A Runway credit costs roughly $0.01-0.024. The creator's Higgsfield account currently has no unlimited allowance, and the Artlist account has 0 free video generations.

### Cited Findings
- Higgsfield's own Oct 2026 blog lists Plus at $49/mo (1,000 credits) and Ultra at $129/mo (3,000 credits). Krea and HeyGen list Plus at $59/mo ($47 annual, about 1,200 credits) and Ultra at $129/mo ($99 annual). Sources note "Higgsfield has changed its plans several times this year". — [Higgsfield pricing explained](https://higgsfield.ai/blog/higgsfield-pricing-explained); [Krea](https://www.krea.ai/blog/higgsfield-pricing-explained-2026-unlimited-credits-and-real-monthly-costs); [HeyGen blog](https://www.heygen.com/blog/higgsfield-pricing)
- Top-ups: one third-party guide says "approximately $5 per 100 credits" (unconfirmed by Higgsfield). Credit-pack credits expire 90 days after purchase and are non-refundable. The Higgsfield widget lists packs of 500/1,000/2,000/4,000. — [imagine.art](https://www.imagine.art/blogs/higgsfield-ai-pricing); [Higgsfield help: credit packs](https://higgsfield.ai/creator-hub/help-center/credits/how-credit-packs-work); Higgsfield MCP tool description
- Creator's account: Ultra plan, 1,348.56 credits. `unlim.available: false` on all model searches. Seedance 2.0 is the only audio-capable model tagged `supports_unlim`. — Higgsfield MCP `balance` / `models_explore` [live tool]
- Krea reports Plus currently includes 7 days of unlimited Kling 3.0, which is not an audio-driven model. — [Krea](https://www.krea.ai/blog/higgsfield-pricing-explained-2026-unlimited-credits-and-real-monthly-costs)
- Higgsfield GPU rental: L40S 71 cr/GPU-h, RTX PRO 6000 98, H100 120, H200 134, B200 176, B300 197. That is about $3.1-6 per H100-hour at the credit rates above. — Higgsfield MCP `gpu_list_gpus` [live tool]
- Runway: Standard $15/mo ($12 annual) with 625 credits; Pro $35/mo ($28 annual) with 2,250 credits. Per-credit estimates are about $0.019 (Standard annual) and $0.012 (Pro annual); the developer API is $0.01/credit. — [eesel.ai](https://eesel.ai/blog/runway-ai-pricing); [dupple.com](https://dupple.com/learn/runway-pricing)
- Artlist: the plan "doesn't include AI credits", with 0 free video generations remaining. OmniHuman 1.5 and HeyGen Avatar 4 are flagged `freeGeneration: true`, but that only applies to the one-time free allowance, which is used up for video. — Artlist MCP `get_balance` / `list_models` [live tool]
- sync.so requires a subscription (Hobbyist $5/mo, Creator $19/mo) on top of usage. — [sync.so billing](https://sync.so/docs/product/billing) (snippet)

### Inferences
- At Ultra monthly ($0.043/cr): Wan 2.7 720p ≈ $0.97 per clip; MAGI-2 1080p ≈ $1.61; Sync 3 ≈ $2.03; the current 97-136 cr clips ≈ $4.20-5.85.
- Runway talking video at ≈5 cr ≈ $0.06 (Pro) to $0.12 (Standard monthly). The workspace's 5,672 credits would cover roughly 1,100 15-second clips at the stated rate, assuming the rate holds and the output quality is acceptable.

### Gaps
- No official Higgsfield page confirmed the top-up USD price. Plan prices conflict between Higgsfield's own blog and third parties.
- The price of an Artlist plan tier that includes AI credits, and Artlist's credits per model, were not obtained.

## 4. Self-hosting (InfiniteTalk, Wan-S2V, LatentSync) on rented GPUs

### Takeaway
Self-hosting InfiniteTalk is slow, about 8 minutes per 5 s clip on an H100 (so about 24 minutes per 15 s). That works out to about $0.80-1.10 per 15 s clip on RunPod H100s, more than the hosted Kie/WaveSpeed price ($0.23-0.90), and it adds setup work. It is not the cheapest route at this volume.

### Cited Findings
- InfiniteTalk measured at 483.6 s for a 5.0 s clip on one H100 (Modal), ≈ $0.53 per 5 s clip. — third-party project, via search snippet ([GitHub talla](https://github.com/AnalystFemi/talla))
- On a 24 GB consumer card with ComfyUI at 720p: 1,135 s per 5.06 s clip (8-step). The 4-step LoRA ran slower (1,731 s) because of VRAM saturation. — [Awesome-ComfyUI-Video PR #14](https://github.com/neverbiasu/Awesome-ComfyUI-Video/pull/14)
- RunPod Community Cloud: H100 PCIe ≈ $1.99/h, H100 SXM ≈ $2.69/h, L40S ≈ $0.69-0.79/h (Secure $0.86-0.99/h). Some snapshots differ. — [RunPod pricing](https://www.runpod.io/pricing); [Spheron, Jul 2026](https://www.spheron.network/blog/runpod-h100-pricing-2026/); [RunPod L40](https://runpod.io/articles/rent/l40)
- MuseTalk runs in real time (30+ fps) on a GPU, so it is cheap to self-host, but it is a lower-fidelity mouth-region model. — search snippet ([aifreeforever](https://aifreeforever.com/blog/lip-sync-ai))
- Higgsfield's GPU rental has no InfiniteTalk/S2V template and costs more per hour (H100 = 120 cr ≈ $4-6/h). — Higgsfield MCP [live tool]

### Inferences
- A 15 s InfiniteTalk clip ≈ 3 × 484 s ≈ 24 min on an H100, about $0.80 (PCIe) to $1.08 (SXM) at RunPod rates, plus cold-start and model download time. An L40S would likely run 1.5-2.5x slower (≈$0.50-0.80) but no benchmark was found.
- LatentSync (video-to-video) is fast and cheap hosted ($0.20 per clip on fal), so self-hosting it gains little.

### Gaps
- No L40S/A100 InfiniteTalk or Wan-S2V benchmarks. No Wan-S2V 14B render time per 15 s clip. Speed-ups (lightx2v 4-step LoRAs, TeaCache) are not quantified in sources found.
