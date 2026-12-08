---
title: HappyWan: Alibaba's 45-second video model
description: What Alibaba's new HappyWan video model does, what a clip costs, how to try it, and what is still unproven.
date: 2026-12-08
keywords: HappyWan, Alibaba AI video model, HappyWan price, HappyWan tutorial, AI video generator
cover: /blog-images/happywan-cover.svg
---

Alibaba has released HappyWan, an AI video model that generates up to **45 seconds of video from a single request**. It appeared in Alibaba Cloud's Model Studio on 7 December 2026.

Short verdict: the length and the reference options look like a real step forward. How good the output is remains open. We have not run our own tests yet, and we found no independent benchmark.

<dl class="facts">
<div><dt>Longest clip</dt><dd>45 s</dd></div>
<div><dt>References per task</dt><dd>70</dd></div>
<div><dt>Top resolution</dt><dd>1080p</dd></div>
<div><dt>Per second, from</dt><dd>$0.05</dd></div>
</dl>

## What is new

![Bar chart: one request gives up to 30 seconds with Wan 3.0 and 45 seconds with HappyWan](/blog-images/happywan-length.svg)

- **Longer clips.** 45 seconds, compared with 30 for Wan 3.0.
- **Several ways in.** Text to video, image to video (first frame, or first and last frame) and reference to video.
- **Many references.** Up to 70 per task: 50 images, 10 videos and 10 audio files, [according to TechNode](https://technode.com/2026/12/08/alibaba-unveils-happywan-ai-video-model-with-up-to-45-seconds-of-video-generation-in-a-single-run/).
- **Sound.** Text-to-video output includes audio.
- **Two versions.** `happywan` and the faster `happywan-prime`, at 480p, 720p or 1080p.

## What it costs

![Bar chart: a 45-second clip costs 2.25 dollars at 480p, 4.50 at 720p and 9.00 at 1080p](/blog-images/happywan-cost.svg)

The standard model in the Singapore region costs $0.05, $0.10 or $0.20 per second at 480p, 720p or 1080p. Input video is billed too, so editing an existing clip costs more. Other regions are cheaper. Check [Alibaba's price list](https://www.alibabacloud.com/help/en/model-studio/model-pricing) before you budget.

**Tip:** test your idea at 480p and render at 1080p only when the shot works.

## Watch it in action

This walkthrough by Tao Prompts compares HappyWan with Seedance on Higgsfield. The verdicts in it are the creator's own.

::youtube KXhF8cRbMhw Tao Prompts: HappyWan full comparison

## How to try it

1. Use the API in [Alibaba Cloud Model Studio](https://www.alibabacloud.com/help/en/model-studio/video-generation), or a platform that offers the model.
2. Start with one subject and one action.
3. Add reference images for characters and places you want to keep consistent.
4. For scenes with several people, add a rough sketch showing who stands where.

## What to watch out for

- Alibaba says spatial consistency and character positioning between shots still need work, as TechNode reports.
- We found no statement that the weights are open. Plan on using it as a paid service.
- Whatever you upload as a reference goes to a cloud provider. Do not send faces, voices or client material without permission, and check where the data is processed.

## HappyWan questions and answers

### What is HappyWan?

HappyWan is Alibaba's AI video model. It generates up to 45 seconds of video with audio from a single request, and was listed in Alibaba Cloud Model Studio on 7 December 2026.

### How much does HappyWan cost?

In the Singapore region the standard model costs $0.05 per second at 480p, $0.10 at 720p and $0.20 at 1080p. A 45-second 1080p clip made without input video costs $9.00.

### How do I use HappyWan?

Through the Alibaba Cloud Model Studio API, or on a platform that offers the model. Start at 480p with one subject and one action.

### Is HappyWan open source?

We found no statement that its weights are open. Alibaba's documentation describes access through its API.
