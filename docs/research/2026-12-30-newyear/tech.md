# New Year posters · technical decision

**Keep faces on the phone if privacy or exact likeness matters.** Generate artwork around the original photo. None of the five models has a [listed route](https://openrouter.ai/api/v1/endpoints/zdr) meeting [strict zero retention](https://openrouter.ai/docs/guides/features/zdr.md). For an optional adult photo edit, [Flare](https://openrouter.ai/openai/gpt-image-2.6-flare) has the shortest observed median in the table below. Offer an external browser before upload and a separate Share tap after rendering.

All links below were opened **2026-12-30, Seoul**. This date applies to every citation. Calculations use linked rates. No paid calls or device tests.

## One poster

[Image API capabilities](https://openrouter.ai/api/v1/images/models) and [supplied catalog’s public counterpart](https://openrouter.ai/api/v1/models?output_modalities=image). Model links give end-to-end median seconds and provider policies. Rate links give billing units. Medians mix workloads, not specific sizes.

|Model ID|Max photos|Seconds|[Request controls](https://openrouter.ai/docs/guides/overview/multimodal/image-generation.md) and rates|
|---|---:|---:|---|
|[google/gemini-nano-banana-3](https://openrouter.ai/google/gemini-nano-banana-3)|14|Vertex 19.37, Studio 15.85|[resolution](https://openrouter.ai/api/v1/images/models/google/gemini-nano-banana-3/endpoints)|
|[openai/gpt-image-2.6-flare](https://openrouter.ai/openai/gpt-image-2.6-flare)|16|8.40|[size, quality](https://openrouter.ai/api/v1/images/models/openai/gpt-image-2.6-flare/endpoints)|
|[openai/gpt-image-2.6-sunburst](https://openrouter.ai/openai/gpt-image-2.6-sunburst)|16|37.01|[size, quality](https://openrouter.ai/api/v1/images/models/openai/gpt-image-2.6-sunburst/endpoints)|
|[meta/muse-image-2](https://openrouter.ai/meta/muse-image-2)|10|8.51|[resolution](https://openrouter.ai/api/v1/images/models/meta/muse-image-2/endpoints)|
|[bytedance-seed/seedream-5-5](https://openrouter.ai/bytedance-seed/seedream-5-5)|10|21.64|[resolution](https://openrouter.ai/api/v1/images/models/bytedance-seed/seedream-5-5/endpoints)|

[POST](https://openrouter.ai/docs/guides/overview/multimodal/image-generation.md) `https://openrouter.ai/api/v1/images` server-side with `Authorization: Bearer <key>`, `Content-Type: application/json`. Replace placeholders. Repeat the reference object for two photos.

```json
{"model":"google/gemini-nano-banana-3","prompt":"Make a New Year poster. Preserve every face and position.","n":1,"input_references":[{"type":"image_url","image_url":{"url":"data:image/jpeg;base64,<bytes>"}}],"aspect_ratio":"4:5","resolution":"1K","response_format":"b64_json"}
```

For Google, Meta and Seed use either `4:5` or `9:16`, `1K` or `2K`. No listed quality switch. The Muse 2 endpoint lists resolution, but the general guide describes Muse as choosing pixels from the ratio. Actual Muse dimensions not confirmed. For either GPT replace both sizing fields with e.g. `"size":"896x1120","quality":"medium"`. Ratio alone targets a 1536px long edge. Resolution is ignored. Auto cost is not confirmed.

**Both GPT models** · [OpenAI output calculator](https://developers.openai.com/api/docs/guides/image-generation) estimates at chosen near-1MP/4MP sizes. Each cell gives tokens / USD before inputs.

|size|low|medium|high|xhigh|max|
|---|---:|---:|---:|---:|---:|
|896x1120|660/.01980|1132/.03396|1370/.04110|2451/.07353|5551/.16653|
|1792x2240|1315/.03945|2264/.06792|2743/.08229|4908/.14724|11115/.33345|
|720x1280|446/.01338|812/.02436|947/.02841|1683/.05049|3787/.11361|
|1440x2560|861/.02583|1578/.04734|1843/.05529|3276/.09828|7370/.22110|

Add $0.000008 × combined image input tokens for one or two photos and $0.000005 × prompt tokens using the endpoint rates above. [OpenAI directs developers to measure inputs after editing](https://developers.openai.com/api/docs/guides/image-cost-calculator). Exact 1MP totals not confirmed.

**Google** · [Dimensions and tokens](https://ai.google.dev/gemini-api/docs/image-generation), [pricing](https://ai.google.dev/gemini-api/docs/pricing). 4:5 and 9:16 respectively cost 1,120 tokens ($0.03360) at 895×1120 and 756×1344, or 1,680 ($0.05040) at 1817×2272 and 1530×2720. Add $0.0000015 × all photo and prompt tokens plus $0.0000075 × text/thinking tokens. One/two 1MP totals not confirmed.

**Per-image billing** · Use the dedicated rates above. The supplied catalog shows image token rates, but these endpoints bill by picture. Output token counts not confirmed. For either ratio, one/two input photos included, Muse lists only $0.010/$0.010 at both tiers. [Seed’s pixel bands](https://ai.byteplus.com/ark/region:ap-southeast-1/docs/model-pricing) give $0.028/$0.036 near 1MP and $0.043/$0.051 near 4MP, including $0.008 per input. Above 4,624,220 pixels output alone rises to $0.079.

**Groups** · [Google](https://ai.google.dev/gemini-api/docs/image-generation) illustrates group composition and recommends up to four character references. This gives no count for faces within one photo. [OpenAI](https://developers.openai.com/api/docs/guides/image-prompting) advises specifying unchanged features and inspecting identity. [Seed](https://seed.bytedance.com/en/blog/more-realistic-images-more-stable-editing-across-100-rounds-introducing-seedream-5-5/) targets unchanged regions. Muse group guidance and guarantees for every face across all five are not confirmed.

## Privacy and spending

Only `google-vertex/global` appears for these IDs in the [ZDR list](https://openrouter.ai/api/v1/endpoints/zdr), with `safety_retention:true`. [Google may retain flagged prompts up to 90 days](https://openrouter.ai/docs/guides/features/zdr.md). Add `"provider":{"zdr":true,"allow_fallbacks":false}` and select **ZDR only** for Google and other providers in privacy settings. The request inherits safety exceptions. Expect no eligible route under strict settings. Stop on refusal.

[Provider policies](https://openrouter.ai/docs/guides/privacy/provider-logging.md) and the five linked model pages mark training false and prompt retention true for Studio (55 days), OpenAI, Meta and Seed (durations not confirmed). Vertex safety data excludes training. Disable training routes too. Separate picture-specific assurances and actual processing countries not confirmed. [Business/Enterprise regional routing](https://openrouter.ai/docs/guides/features/in-region-routing.md) covers image generation via `us.openrouter.ai` and `eu.openrouter.ai`. Vertex global can process in any region and is excluded. Other routes’ eligibility not confirmed.

[OpenRouter](https://openrouter.ai/docs/guides/privacy/data-collection.md) keeps usage metadata including token counts and latency, samples anonymous categories and defaults content logging and product improvement off. It announces in-flight child sexual abuse screening including ZDR and possible retention for review, reporting and legal preservation. [Key](https://openrouter.ai/docs/api/api-reference/api-keys/create-keys.md) `limit` caps USD, `limit_reset:"daily"` resets at 00:00 UTC (09:00 Seoul), null never resets, `expires_at` takes UTC ISO 8601. Concurrent overspend protection not confirmed.

## People and provenance

[OpenAI](https://openai.com/policies/service-terms/) requires express consent and rights for each likeness. [Minor safeguards](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) apply when serving under-18s. Avoid processing personal data below 13 or applicable digital consent age without ZDR, including children pictured by adults. [Google Gemini API](https://ai.google.dev/gemini-api/terms) requires adult developers and bars services directed at or likely accessed by minors. Applying that clause to [Vertex](https://cloud.google.com/terms/service-terms) is not confirmed. [Google](https://policies.google.com/terms/generative-ai/use-policy?hl=en) prohibits child exploitation and privacy violations including missing legally required consent.

[Google](https://ai.google.dev/gemini-api/docs/image-generation) uses SynthID. [GPT 2.6](https://deploymentsafety.openai.com/chatgpt-images-2-6/safety-stack) uses SynthID and C2PA metadata. [Canvas](https://html.spec.whatwg.org/multipage/canvas.html) exports pixels, so assume original metadata is lost. [SynthID](https://help.openai.com/en/articles/8912793-provenance-signals-in-content-processed-by-openai-tools) may persist through edits. Canvas survival not confirmed. [Seed defaults watermark off upstream](https://openrouter.ai/docs/guides/overview/multimodal/image-generation.md). Invisible marks there remain not confirmed.

## Phones

[Independent tests](https://github.com/shalanah/inapp-debugger) describe observed downloads, not current guarantees. For **all ten combinations**, reliable photo file input, file sharing and long-press saving are not confirmed. [Kakao Android picker issues](https://devtalk.kakao.com/t/topic/144550) involved documents.

|App|iOS download / blob|Android download / blob|External browser|
|---|---|---|---|
|[KakaoTalk](https://devtalk.kakao.com/t/topic/146168)|attribute no / not confirmed|attribute yes / not confirmed|[Proposed scheme](https://devtalk.kakao.com/t/topic/153714) `kakaotalk://web/openExternal?url=<encoded>`, support not confirmed|
|Instagram|both preview|preview / failed|iOS undocumented `instagram://extbrowser/?url=<encoded>`, Android intent|
|Threads|both preview|both fail silently|iOS undocumented `barcelona://extbrowser/?url=<encoded>`, Android intent|
|X (tested as Twitter)|both preview|browser tab, saves not confirmed|copy URL|
|LINE|preview / silent failure|both fail|[append openExternalBrowser=1](https://developers.line.biz/en/docs/line-login/using-line-url-scheme/) outside LIFF|

[Kakao](https://devtalk.kakao.com/t/topic/146168) recommends HTTP attachment headers with MIME type and length on both. [Kakao Share](https://developers.kakao.com/docs/en/tutorial/js-share) needs an app, JavaScript key, SDK domain and registered destination domain.

[Safari iOS and Android Chrome](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json) support file sharing. Prepare a JPEG File on HTTPS, check [navigator.canShare({files})](https://web.dev/articles/web-share), then call `navigator.share({files})` directly on a fresh tap because [activation expires](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/User_activation). Installed targets vary. Offer Save and Copy Link. For browser handoff before generation, copy the event URL and ask the visitor to paste it into Safari or Chrome.

## Vercel

[Fluid functions](https://vercel.com/docs/functions/limitations) default to 4.5 MB request and buffered response. Stream larger results. Hobby max 300s, Pro 800s (eligible configured runtimes 1800s beta). Pro 20 MiB request beta requires Fluid, 4 GB Performance, Node/Python/Bun and redeploy with `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`.

[Pricing](https://vercel.com/pricing) and [regional fixed windows](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) give free personal noncommercial Hobby one rule and 1M allowed requests/month. Pro $20/month, 40 rules, from $0.50/M allowed. [BotID](https://vercel.com/docs/botid) Basic free both, Pro Deep Analysis $1/1,000 calls.

Only on request store the finished poster in [private Blob](https://vercel.com/docs/vercel-blob/private-storage), [sign GET for three days](https://vercel.com/docs/vercel-blob/vercel-signed-urls) and [set ttlDays to 3](https://vercel.com/changelog/vercel-blob-now-supports-ttls-for-automatic-deletion) for automatic deletion. Storage expires at midnight UTC after at least three full days. Deletion usually follows within a day. Anyone with the link can read it. [Storage](https://vercel.com/docs/vercel-blob/usage-and-pricing) includes 1GB/month Hobby, Pro example $0.023/GB-month plus operations and delivery, regional rates vary.

## What I would use and why

1. Generate backgrounds once to limit spend.
2. Composite locally to keep faces unchanged.
3. Restrict optional Flare edits to consenting adults because retention applies.
4. Use BotID Basic and regional limits before paying for generation.
5. Share files first and expire optional links to minimize storage.

## Not confirmed

Current device results and receipt by KakaoTalk, Instagram, X or Threads on either OS are not confirmed. Meta and Seed-specific likeness, child and audience terms, Muse watermarking, and permission for ordinary child photos across routes remain not confirmed.
